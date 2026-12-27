// Hidden page: downloads a Reel's sound and turns the speech into text with Whisper.
import { env, pipeline, Tensor } from './vendor/transformers.min.js';
import { Mp3Encoder } from './vendor/lamejs.js';

env.backends.onnx.wasm.wasmPaths = {
  mjs: chrome.runtime.getURL('vendor/ort-wasm-simd-threaded.asyncify.mjs'),
  wasm: chrome.runtime.getURL('vendor/ort-wasm-simd-threaded.asyncify.wasm'),
};
env.useWasmCache = false; // the file is already inside the extension
env.backends.onnx.wasm.numThreads = self.crossOriginIsolated
  ? Math.min(8, navigator.hardwareConcurrency || 4) : 1;

const MODELS = {
  best: 'onnx-community/whisper-large-v3-turbo',
  fast: 'onnx-community/whisper-small',
};
const RATE = 16000;

let loaded = null; // { quality, asr, device }
let gpuBroken = false;

async function loadModel(quality, cpuOnly, say) {
  if (loaded?.quality === quality && !(cpuOnly && loaded.device === 'webgpu') && !(!cpuOnly && loaded.cpuOnly)) return loaded;
  await loaded?.asr.dispose();
  loaded = null;
  const files = {};
  const progress_callback = (p) => {
    if (p.status !== 'progress' || !p.total) return;
    files[p.file] = [p.loaded, p.total];
    const sum = (i) => Object.values(files).reduce((n, f) => n + f[i], 0);
    if (sum(1) < 5e6) return; // only the small settings files so far
    say(`Preparing speech model… ${Math.floor((sum(0) / sum(1)) * 100)}% of ${Math.round(sum(1) / 1e6)} MB`);
  };
  say('Preparing speech model…');
  const adapter = gpuBroken || cpuOnly ? null : await navigator.gpu?.requestAdapter().catch(() => null);
  if (adapter?.features.has('shader-f16') && !adapter.info?.isFallbackAdapter) {
    try {
      const dtype = quality === 'best' ? 'q4f16' : { encoder_model: 'fp16', decoder_model_merged: 'q4' };
      loaded = { quality, device: 'webgpu', asr: await pipeline('automatic-speech-recognition', MODELS[quality], { device: 'webgpu', dtype, progress_callback }) };
      return loaded;
    } catch (e) {
      console.warn('Graphics card could not be used, using the processor.', e);
      gpuBroken = true;
    }
  }
  loaded = { quality, cpuOnly, device: 'wasm', asr: await pipeline('automatic-speech-recognition', MODELS[quality], { device: 'wasm', dtype: 'q8', progress_callback }) };
  hearOnce(loaded.asr.model.sessions.model);
  return loaded;
}

// On the processor, analysing the sound is the slow part. listen() and the transcription
// both start with the same first 30 seconds, so keep that result instead of redoing it.
function hearOnce(session) {
  const run = session.run.bind(session);
  let last = null;
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  session.run = async (feeds, ...rest) => {
    const sound = feeds.input_features.data;
    if (!last || !same(last.sound, sound)) {
      const out = await run(feeds, ...rest);
      last = { sound: sound.slice(), out: Object.entries(out).map(([k, t]) => [k, t.constructor, t.type, t.data.slice(), t.dims]) };
      return out;
    }
    return Object.fromEntries(last.out.map(([k, T, type, data, dims]) => [k, new T(type, data.slice(), dims)]));
  };
}

async function fetchAudio(urls, rate) {
  let problem;
  for (const url of urls) {
    let data;
    try {
      const res = await fetch(url, { credentials: 'omit' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = await res.arrayBuffer();
    } catch (e) {
      problem = Object.assign(new Error(`The Reel could not be downloaded (${e.message}).`), { code: 'download' });
      continue;
    }
    try {
      return await new OfflineAudioContext(1, 1, rate).decodeAudioData(data); // also resamples
    } catch {
      problem = Object.assign(new Error('This Reel has no readable sound.'), { code: 'sound' });
    }
  }
  throw problem;
}

async function fetchSound(urls) {
  const sound = await fetchAudio(urls, RATE);
  const mono = new Float32Array(sound.length);
  for (let c = 0; c < sound.numberOfChannels; c++) {
    const channel = sound.getChannelData(c);
    for (let i = 0; i < mono.length; i++) mono[i] += channel[i] / sound.numberOfChannels;
  }
  return mono;
}

async function makeMp3(urls) {
  const sound = await fetchAudio(urls, 44100);
  const channels = Math.min(2, sound.numberOfChannels);
  const encoder = new Mp3Encoder(channels, 44100, 192);
  const pcm = Array.from({ length: channels }, (_, c) =>
    Int16Array.from(sound.getChannelData(c), (v) => Math.max(-1, Math.min(1, v)) * 32767));
  const parts = [];
  for (let i = 0; i < sound.length; i += 1152) {
    const piece = encoder.encodeBuffer(...pcm.map((p) => p.subarray(i, i + 1152)));
    if (piece.length) parts.push(new Uint8Array(piece));
  }
  parts.push(new Uint8Array(encoder.flush()));
  const blob = URL.createObjectURL(new Blob(parts, { type: 'audio/mpeg' }));
  setTimeout(() => URL.revokeObjectURL(blob), 300000);
  return { blob };
}

// One quick look at the first 30 seconds: which language, and is anybody speaking at all?
async function listen(asr, sound) {
  const { input_features } = await asr.processor(sound.subarray(0, 30 * RATE));
  const config = asr.model.generation_config;
  const start = new Tensor('int64', [BigInt(config.decoder_start_token_id)], [1, 1]);
  const { logits } = await asr.model({ input_features, decoder_input_ids: start });
  const scores = logits.to('float32').data;
  const max = scores.reduce((a, b) => Math.max(a, b), -Infinity);
  const total = scores.reduce((sum, s) => sum + Math.exp(s - max), 0);
  const chance = (id) => Math.exp(scores[id] - max) / total;
  const [language] = Object.entries(config.lang_to_id).sort((a, b) => scores[b[1]] - scores[a[1]])[0];
  const silent = config.no_timestamps_token_id - 1; // <|nospeech|> sits right before <|notimestamps|>
  const of = (name) => chance(config.lang_to_id[name]);
  const allLanguages = Object.values(config.lang_to_id).reduce((sum, id) => sum + chance(id), 0);
  const sure = (/^<\|(hi|ur)\|>$/.test(language) ? of('<|hi|>') + of('<|ur|>') : of(language)) / allLanguages;
  return { language: language.replace(/[<|>]/g, ''), noSpeech: chance(silent), sure };
}

async function transcribe({ urls, language, quality, device: wanted }, say) {
  const sound = await fetchSound(urls);
  if (!sound.some((v) => Math.abs(v) > 0.003)) return { cues: [], language: '' };
  const run = async () => {
    const { asr, device } = await loadModel(quality, wanted === 'cpu', say);
    say('Listening…');
    const heard = await listen(asr, sound);
    if (heard.noSpeech > 0.6) return { cues: [], language: '', device };
    // Spoken Hindi and Urdu sound alike and the model mixes them up: write Hindi unless Urdu was chosen.
    const detected = heard.language === 'ur' ? 'hi' : heard.language;
    const spoken = language === 'auto' ? detected : language;
    const out = await asr(sound, { language: spoken, task: 'transcribe', return_timestamps: true, chunk_length_s: 30, stride_length_s: 5 });
    const cues = out.chunks.map((c) => {
      const from = c.timestamp[0] ?? 0;
      return { start: from * 1000, end: (c.timestamp[1] ?? sound.length / RATE) * 1000, text: c.text.trim() };
    }).filter((c) => c.text);
    // On music the model can invent a word or two ("you", "thank you"): unsure language + hardly any words.
    const words = cues.map((c) => c.text).join(' ').split(/\s+/).length;
    if (heard.sure < 0.5 && words <= Math.max(3, (sound.length / RATE) * 0.3)) return { cues: [], language: '', device };
    return { cues, language: spoken, device };
  };
  try {
    return await run();
  } catch (e) {
    if (loaded?.device !== 'webgpu') throw e;
    console.warn('Graphics card failed, trying the processor.', e);
    gpuBroken = true;
    loaded = null;
    return run();
  }
}

// Reels are handled one at a time, whichever tab asked.
let queue = Promise.resolve();
chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'engine') return;
  let open = true;
  port.onDisconnect.addListener(() => { open = false; });
  const send = (m) => { if (open) port.postMessage(m); };
  port.onMessage.addListener((job) => {
    if (job.kind === 'text') { // no need to wait for a Reel that is still being transcribed
      const blob = URL.createObjectURL(new Blob(['\ufeff', job.text], { type: 'text/plain;charset=utf-8' }));
      setTimeout(() => URL.revokeObjectURL(blob), 300000);
      send({ id: job.id, result: { blob } });
      return;
    }
    queue = queue.then(async () => {
      if (!open) return;
      try {
        send({ id: job.id, result: job.kind === 'mp3' ? await makeMp3(job.urls) : await transcribe(job, (text) => send({ id: job.id, say: text })) });
      } catch (e) {
        console.error(e);
        send({ id: job.id, error: e.message || String(e), code: e.code });
      }
    });
  });
});
