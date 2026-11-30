// node svg2png.js in.svg out.png  -> 300x100 transparent PNG logo
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:300,height:100}});
const svg=fs.readFileSync(process.argv[2],'utf8');
await p.setContent(`<html><body style="margin:0;background:transparent;display:flex;align-items:center;justify-content:center;width:300px;height:100px"><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" style="max-width:290px;max-height:90px"></body></html>`);
await p.waitForTimeout(500);await p.screenshot({path:process.argv[3],omitBackground:true});await b.close();})();
