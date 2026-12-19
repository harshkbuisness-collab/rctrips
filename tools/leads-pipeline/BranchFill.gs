/***********************************************************************
 * BRANCH FILL  (Marketing project — add as a new file, LAST)
 *
 * Fills an empty Branch (column H) in "All Leads" when you click menu 📍 Branch → "Sab leads ki branch bharo".
 *   1. Leisure, APPP EXPO 2027 → Delhi (fixed rule)
 *      CAC Agrochem 2027 → by number: Gujarat → Ahmedabad, Mumbai/Maharashtra or Delhi → Delhi
 *   2. Numbers you checked yourself: when you type/change a Branch in column H by hand,
 *      that number is remembered and always gets that branch
 *   3. City / state the customer wrote in Notes (column E), e.g. "from Bengaluru", "Departure from Mumbai"
 *   4. Mobile number series (first 4 digits) → state → branch
 * Colours:
 *   none   = sure (rule, your check, or both number lists agree)
 *   light blue   = likely (only one list knows the series)  → check on Truecaller if you want
 *   light purple = series unknown, Delhi put as default      → check on Truecaller
 * The cell note always says where the branch came from.
 * A Branch typed by a person is never changed. A Branch this script put (📍 note) is re-checked
 * every run, so when you fix Type / Destination / Notes the Branch follows.
 *
 * Setup (once): run  setupBranchFill  → allow access.  Backfill old rows: run  branchFillAll.
 ***********************************************************************/

const BF = {
  SHEET: 'All Leads', COL_CONTACT: 3, COL_NOTES: 5, COL_TYPE: 6, COL_DEST: 7, COL_BRANCH: 8,
  DAYS: 60,                                   // the 5-minute run looks at rows of the last 60 days
  PROP_VERIFIED: 'BRANCH_VERIFIED',
  YELLOW: '#cfe2f3', RED: '#d9d2e9',          // light blue = andaza, light purple = series nahi mili
  DELHI_FAIRS: /^appp expo 2027$/i,
  CAC: /^cac agrochem/i,
  STATE_BRANCH: { DL:'Delhi', HR:'Delhi', PB:'Delhi', RJ:'Delhi', UP:'Delhi', UE:'Delhi', UW:'Delhi', HP:'Delhi', JK:'Delhi',
                  BR:'Delhi', WB:'Delhi', OR:'Delhi', AS:'Delhi', NE:'Delhi', MP:'Delhi',
                  MH:'Mumbai', GA:'Mumbai', GJ:'Ahmedabad', TN:'Chennai', KL:'Chennai', KA:'Chennai', AP:'Chennai' },
  STATE_NAME: { DL:'Delhi', HR:'Haryana', PB:'Punjab', RJ:'Rajasthan', UP:'UP', UE:'UP East', UW:'UP West', HP:'Himachal', JK:'J&K',
                BR:'Bihar/Jharkhand', WB:'West Bengal', OR:'Odisha', AS:'Assam', NE:'North-East', MP:'MP/Chhattisgarh',
                MH:'Maharashtra/Mumbai', GA:'Goa', GJ:'Gujarat', TN:'Tamil Nadu', KL:'Kerala', KA:'Karnataka', AP:'Andhra/Telangana' },
  // City / state words in Notes → state code (Indian places only; foreign destinations are ignored)
  CITY: [
    ['MH', 'mumbai|bombay|navi mumbai|thane|pune|nagpur|nashik|nasik|aurangabad|kolhapur|solapur|sangli|satara|amravati|akola|jalgaon|ahmednagar|latur|nanded|vasai|virar|kalyan|bhiwandi|panvel|palghar|maharashtra'],
    ['GA', 'goa|panaji|margao|vasco'],
    ['GJ', 'ahmedabad|amdavad|surat|vadodara|baroda|rajkot|gandhinagar|bhavnagar|jamnagar|junagadh|anand|morbi|vapi|valsad|navsari|bharuch|ankleshwar|mehsana|kutch|bhuj|gandhidham|gujarat'],
    ['KA', 'bengaluru|bangalore|mysore|mysuru|mangalore|mangaluru|hubli|dharwad|belgaum|belagavi|karnataka'],
    ['TN', 'chennai|madras|coimbatore|madurai|trichy|tiruchirappalli|salem|tiruppur|erode|vellore|tirunelveli|hosur|tamil nadu'],
    ['KL', 'kochi|cochin|ernakulam|trivandrum|thiruvananthapuram|kozhikode|calicut|thrissur|kerala'],
    ['AP', 'hyderabad|secunderabad|telangana|warangal|vijayawada|visakhapatnam|vizag|guntur|nellore|tirupati|andhra'],
    ['DL', 'delhi|new delhi|ncr|noida|gurgaon|gurugram|faridabad|ghaziabad|greater noida'],
    ['PB', 'punjab|ludhiana|amritsar|jalandhar|mohali|chandigarh|patiala'],
    ['RJ', 'rajasthan|jaipur|jodhpur|udaipur|kota|ajmer|bikaner'],
    ['UP', 'uttar pradesh|lucknow|kanpur|agra|varanasi|meerut|prayagraj|allahabad|bareilly|aligarh|moradabad'],
    ['UW', 'uttarakhand|dehradun|haridwar|rishikesh|haldwani'],
    ['HR', 'haryana|panipat|karnal|ambala|hisar|rohtak|sonipat'],
    ['MP', 'madhya pradesh|indore|bhopal|gwalior|jabalpur|raipur|chhattisgarh'],
    ['WB', 'kolkata|calcutta|west bengal|siliguri|howrah'],
    ['BR', 'bihar|patna|jharkhand|ranchi|jamshedpur'],
    ['OR', 'odisha|orissa|bhubaneswar|cuttack'],
    ['AS', 'assam|guwahati'],
    ['JK', 'jammu|srinagar|kashmir'],
    ['HP', 'himachal|shimla']
  ],
  // Series list 1: public dataset (github.com/hstsethi/in-mob-prefix, CC-BY-4.0)
  LIST_A: '6202BR,6203BR,6204BR,6205BR,6206BR,6207BR,6209BR,6230DL,6232MP,6235KL,6238KL,6260MP,6261MP,6262MP,6263MP,6264MP,6265MP,6266MP,6267MP,6268MP,6269MP,6280PB,6282KL,6283PB,6284PB,6287BR,6290WB,6291WB,6303AP,6304AP,6305AP,6306AP,6308UE,6309UE,6353GJ,6354GJ,6356GJ,6357GJ,6361GJ,6362KA,6363KA,6364KA,6365KA,6366KA,6368KA,6369RJ,6372OR,6373OR,6374OR,6376TN,6377RJ,6378RJ,6379RJ,6380RJ,6382TN,6383TN,6384TN,6385TN,6387TN,6388UE,6389UE,6390UE,6391UE,6393UE,7000MP,7001WB,7002AS,7003WB,7004BR,7005NE,7006JK,7007UE,7008OR,7009PB,7010TN,7011DL,7012KL,7013AP,7014RJ,7015HR,7016GJ,7017UW,7018HP,7019KA,7020MH,7021MH,7022KA,7023RJ,7024MP,7025KL,7026KA,7027HR,7028MH,7029WB,7030MH,7032AP,7033BR,7034KL,7036AP,7038MH,7039MH,7042DL,7043GJ,7044WB,7045MH,7046GJ,7047WB,7048DL,7049MP,7050BR,7051JK,7052UE,7054UE,7055UW,7056HR,7057MH,7060UW,7061BR,7062RJ,7063WB,7064OR,7065DL,7066MH,7067MP,7068UE,7069GJ,7070BR,7071UE,7072GJ,7073RJ,7074WB,7076WB,7077OR,7078UW,7079BR,7080UE,7081UE,7082HR,7083MH,7084UE,7085NE,7086AS,7087PB,7088UW,7089MP,7090KA,7091BR,7092TN,7093AP,7094TN,7095AP,7096GJ,7097AP,7099AS,7102KL,7103MH,7138TN,7207HR,7209MH,7218DL,7220MH,7230RJ,7238UE,7250UW,7251BR,7252UW,7253UW,7254UW,7255BR,7256BR,7257BR,7258BR,7259BR,7260KA,7261BR,7262BR,7263MH,7264MH,7265MH,7281BR,7282BR,7283BR,7284BR,7290DL,7291DL,7292DL,7293DL,7300UW,7302UW,7303DL,7305TN,7306KL,7307UE,7309UE,7310UW,7311UE,7319BR,7322BR,7323BR,7324BR,7325OR,7337KA,7338KA,7347PB,7348KA,7349KA,7350MH,7351UW,7352BR,7353KA,7354MP,7355UE,7356KL,7357RJ,7358TN,7359GJ,7360BR,7361BR,7362BR,7370BR,7374RJ,7376UE,7377OR,7379UE,7380PB,7381OR,7382AP,7383GJ,7385MH,7387MH,7388UE,7389MP,7396AP,7400MH,7406KA,7407WB,7408UE,7409UW,7419HR,7427WB,7449WB,7450WB,7463BR,7474GJ,7483KA,7488BR,7490GJ,7491BR,7493BR,7494BR,7500UW,7506MH,7507MH,7508PB,7510KL,7517MH,7518UE,7520BR,7534UP,7540TN,7543BR,7544BR,7545BR,7546BR,7547BR,7549BR,7557BR,7559KL,7562BR,7563BR,7564BR,7566MP,7567GJ,7568RJ,7570UE,7575GJ,7577AS,7579UW,7585WB,7587MP,7588MH,7589PB,7592KL,7594KL,7597RJ,7598TN,7599UW,7600GJ,7602WB,7604TN,7607UE,7609UW,7617MP,7619KA,7624KA,7625KA,7631BR,7636AS,7639TN,7654BR,7658AP,7659AP,7665RJ,7666MH,7667BR,7668UE,7669DL,7671AP,7675AP,7676KA,7678DL,7690RJ,7696PB,7697MP,7698GJ,7699WB,7700BR,7701DL,7702AP,7703DL,7707BR,7708TN,7709MH,7710MH,7717BR,7718MH,7719MH,7720MH,7721MH,7727RJ,7731AP,7736KL,7737RJ,7738MH,7739BR,7741MH,7742RJ,7745MH,7754UE,7755UE,7756MH,7757MH,7760KA,7762BR,7763BR,7764BR,7767MH,7768MH,7770MH,7774MH,7775MH,7780BR,7788AP,7797WB,7798MH,7799AP,7800UE,7807HP,7808BR,7827DL,7829KA,7830UW,7833HP,7834DL,7835DL,7836DL,7837PB,7838DL,7839UE,7840DL,7860UE,7869MP,7870BR,7871TN,7872WB,7873OR,7874GJ,7875MH,7876HP,7877RJ,7878RJ,7879WB,7880UE,7887MH,7888PB,7889JK,7890WB,7891RJ,7892KA,7893AP,7894OR,7895UW,7896AS,7897UE,7898MP,7899KA,7903AP,7904KL,7905BR,7906TN,7907UE,7908UW,7909KL,7910WB,7974MH,7975PB,7976MP,7977KA,7978RJ,7979MH,7980OR,7981BR,7982WB,7983AP,7984DL,7985UW,7986GJ,7987UE,7988PB,7989MP,7990HR,7991AP,7992GJ,7993BR,7994BR,7995AP,7996KL,7997AP,7998KA,7999AP,8001WB,8002BR,8003RJ,8004UE,8005UE,8006UW,8007MH,8008AP,8009UE,8010MH,8011AS,8016WB,8017WB,8018OR,8051BR,8052UE,8053HR,8054PB,8056TN,8057UW,8058RJ,8059HR,8072TN,8073KA,8074AP,8075KL,8076DL,8077UW,8078KL,8081UE,8084BR,8085MP,8086KL,8089KL,8094RJ,8095KA,8096AP,8098TN,8102BR,8104MH,8105KA,8106AP,8107RJ,8108MH,8111KL,8112RJ,8113KL,8114OR,8115UE,8116WB,8118RJ,8119NE,8120MP,8121DL,8122TN,8124TN,8126UW,8127UE,8128GJ,8129KL,8130DL,8136KL,8137KL,8138KL,8140GJ,8141GJ,8142AP,8144OR,8145WB,8146PB,8150KA,8151KA,8152KA,8157KL,8158WB,8159WB,8167WB,8168HR,8169MH,8171UW,8177MH,8178DL,8179AP,8180MH,8184AP,8185AP,8186AP,8187AP,8191UW,8194PB,8195PB,8196PB,8197KA,8198PB,8199HR,8200GJ,8207BR,8208MH,8210BR,8217KA,8218UW,8219HP,8220TN,8221HR,8222HR,8223MP,8224MP,8225MP,8226MP,8227BR,8228BR,8229BR,8238GJ,8239RJ,8240WB,8247AP,8248TN,8249OR,8250WB,8252BR,8270OR,8271BR,8273UW,8275MH,8277KA,8278HR,8279UW,8280OR,8281KL,8283PB,8284PB,8288PB,8289PB,8290RJ,8291MH,8292BR,8294BR,8295HR,8297AP,8298BR,8299UE,8304KL,8308MH,8309AP,8310KA,8317UW,8318UE,8319MP,8320DL,8328AP,8329MH,8330KL,8334WB,8335WB,8336WB,8337WB,8338OR,8339OR,8340BR,8341AP,8346WB,8347GJ,8348WB,8349MP,8357MP,8358MP,8359MP,8360PB,8367AP,8368DL,8369MH,8370WB,8373DL,8374AP,8375DL,8376DL,8377DL,8378MH,8379MH,8380MH,8383DL,8384DL,8390MH,8392UW,8393UW,8394UW,8395UW,8396HR,8397HR,8398HR,8400UE,8402AS,8403AS,8404BR,8405BR,8406BR,8407BR,8408MH,8409BR,8411MH,8412MH,8414NE,8418UE,8420WB,8421MH,8423UE,8425MH,8426RJ,8427PB,8428TN,8434BR,8435MP,8436WB,8445UW,8446MH,8447DL,8448DL,8449UW,8451MH,8454MH,8457KL,8465AP,8469GJ,8473UW,8476UW,8477UW,8480OR,8483MH,8484MH,8485MH,8486AS,8489TN,8492JK,8494KA,8495KA,8496KA,8497KA,8499MH,8500AP,8501AP,8502RJ,8503RJ,8504RJ,8505DL,8506DL,8509WB,8510DL,8511GJ,8512DL,8513WB,8514WB,8515WB,8516MP,8517MP,8518MP,8521BR,8522AP,8527DL,8528UE,8529HR,8530MH,8532UW,8536WB,8538BR,8539BR,8540BR,8543UE,8544BR,8546KA,8547KL,8548RJ,8549KA,8550KA,8551MH,8552MH,8555AP,8557PB,8558PB,8570HR,8571HR,8572HR,8574UE,8577UW,8578BR,8579BR,8582WB,8583WB,8584WB,8585DL,8586DL,8587DL,8588DL,8590KL,8592KL,8595DL,8599OR,8600MP,8601UE,8605MH,8606KL,8607HR,8608TN,8609WB,8610TN,8617WB,8618KA,8630UW,8639AP,8640DL,8647UE,8648HR,8649BR,8651BR,8652MH,8653WB,8657MH,8658OR,8660KA,8667TN,8668MH,8669MH,8670WB,8674BR,8676BR,8677BR,8678BR,8680TN,8681TN,8682TN,8683HR,8684HR,8685HR,8689MH,8690RJ,8691MH,8696RJ,8697WB,8698MH,8699PB,8703JK,8704KL,8705JK,8706JK,8712KA,8714AS,8716UE,8718PB,8731RJ,8732DL,8733DL,8734DL,8735DL,8736KA,8737KA,8738KA,8739KA,8750DL,8752AP,8754TN,8755UW,8756UE,8757BR,8758GJ,8762KA,8763OR,8764RJ,8765UE,8766DL,8768WB,8769RJ,8770MP,8777WB,8778TN,8779MH,8780GJ,8787MH,8788MH,8789BR,8790AP,8794NE,8795UE,8800DL,8805MH,8806MH,8807TN,8808UE,8809BR,8810DL,8811AS,8813HR,8814HR,8815MP,8816HR,8823MP,8824RJ,8825JK,8826DL,8827MP,8828MH,8838TN,8839MP,8840UE,8848KL,8849GJ,8851DL,8900WB,8901HR,8902WB,8903TN,8905RJ,8910WB,8917OR,8918WB,8919AP,8920DL,8921KL,8923UW,8929DL,8930HR,8933UE,8934UE,8935UE,8938UW,8939TN,8940TN,8943KL,8948UE,8949RJ,8965MP,8967WB,8968PB,8969BR,8970KA,8971KA,8972WB,8974NE,8975MH,8978AP,8979UW,8980GJ,8985AP,8986BR,8987BR,8988HP,8989MP,8990PB,8991MH,8992PB,8993RJ,8994TN,8995UW,8997RJ,8999MH,9000AP,9001RJ,9002WB,9003TN,9004MH,9005UE,9006BR,9007WB,9008KA,9009MP,9010AP,9011MH,9012UW,9013DL,9014AP,9015HP,9016GJ,9019KA,9021MH,9022MH,9023GJ,9024RJ,9025TN,9026UE,9027UW,9028MH,9029MH,9030AP,9031BR,9032AP,9033GJ,9034HR,9035KA,9036KA,9037KL,9038WB,9039MP,9040OR,9041PB,9042TN,9043TN,9044UE,9045UW,9046WB,9047TN,9048KL,9049MH,9050HR,9051WB,9052AP,9053HR,9054HP,9055JK,9056PB,9057RJ,9058UW,9059AP,9060BR,9061KL,9062WB,9063AP,9064AS,9068UW,9070JK,9071KA,9072KL,9073WB,9074KL,9075MH,9079RJ,9080TN,9084UW,9085AS,9086JK,9087TN,9088WB,9089NE,9090OR,9091WB,9092TN,9093WB,9094TN,9096MH,9099GJ,9100AP,9101AS,9102BR,9103AP,9104GJ,9108KA,9109MP,9110KA,9111MP,9112MH,9113KA,9117BR,9121AP,9122BR,9123WB,9124OR,9125UE,9126WB,9128BR,9129UE,9130MH,9131MP,9135BR,9136MH,9137MH,9138HR,9140UE,9141KA,9142BR,9146MH,9147WB,9148KA,9149JK,9150TN,9151UE,9152MH,9154AP,9155BR,9156MH,9157GJ,9158MH,9159TN,9160AP,9161UE,9162BR,9163WB,9164KA,9165MP,9166RJ,9167MH,9168MH,9170UE,9171TN,9172MH,9173GJ,9174MP,9175MH,9176TN,9177AP,9178OR,9179MP,9180AP,9181AS,9182AP,9183TN,9184GJ,9185HP,9186JK,9187KA,9188KL,9189WB,9190MP,9191NE,9192OR,9193PB,9194RJ,9195TN,9196UE,9197WB,9198UE,9199BR,9200MP,9201MP,9202MP,9203MP,9204BR,9205DL,9207KL,9214UE,9215GJ,9216RJ,9218DL,9219UE,9224MH,9226MH,9227GJ,9229BR,9230WB,9233NE,9234BR,9235UE,9236UE,9237OR,9238MP,9239WB,9240TN,9241BR,9242WB,9244MP,9245NE,9249KL,9250UE,9251RJ,9252RJ,9254HR,9255MH,9256RJ,9257RJ,9259UW,9261RJ,9262BR,9263BR,9265GJ,9266DL,9267UP,9269RJ,9270MH,9272MH,9273MH,9274GJ,9276GJ,9277UE,9278UE,9279BR,9280TN,9281AP,9284MH,9287AS,9296BR,9298NE,9301MP,9302MP,9304BR,9305UE,9306HR,9308OR,9309MH,9310DL,9311DL,9313GJ,9315DL,9316GJ,9317HP,9318DL,9319DL,9321MH,9322MH,9324MH,9325MH,9326MH,9327GJ,9328GJ,9330WB,9334BR,9335UE,9336UE,9337OR,9340MP,9341BR,9342TN,9343MP,9344TN,9345TN,9346AP,9347AP,9348OR,9349KL,9350HR,9353KA,9354DL,9355DL,9356MH,9358RJ,9359MH,9360TN,9368UW,9369UE,9370MH,9371MH,9372MH,9373MH,9374RJ,9375RJ,9376RJ,9378NE,9380KA,9381AP,9382WB,9383KL,9384TN,9385TN,9389UW,9390AP,9391AP,9392AP,9398AP,9400KL,9401AS,9402NE,9403MH,9404MH,9405MH,9406MP,9407MP,9408GJ,9409GJ,9410UW,9411UW,9412UW,9413RJ,9414RJ,9415UE,9416HR,9417PB,9418HP,9419JK,9420MH,9421MH,9422MH,9423MH,9424MP,9425MP,9426GJ,9427GJ,9428GJ,9429GJ,9430BR,9431BR,9432WB,9433WB,9434WB,9435AS,9436NE,9437OR,9438OR,9439OR,9440AP,9441AP,9442TN,9443TN,9444TN,9445TN,9446KL,9447KL,9448KA,9449KA,9450UE,9451UE,9452UE,9453UE,9454UE,9455UE,9456UW,9457UW,9458UW,9459HP,9460RJ,9461RJ,9462RJ,9463PB,9464PB,9465PB,9466HR,9467HR,9468HR,9469JK,9470BR,9471BR,9472BR,9473UE,9474WB,9475WB,9476WB,9477WB,9478PB,9479MP,9480KA,9481KA,9482KA,9483KA,9484JK,9485NE,9486TN,9487TN,9488TN,9489TN,9490AP,9491AP,9492AP,9493AP,9494AP,9495KL,9496KL,9497KL,9498TN,9499TN,9500TN,9501PB,9502AP,9503MH,9505AP,9506UE,9507BR,9508BR,9509RJ,9510GJ,9511MH,9512GJ,9513KA,9515AP,9518MH,9525BR,9526KL,9527MH,9528UW,9529MH,9530RJ,9531WB,9532UE,9534BR,9535KA,9536UW,9537GJ,9538KA,9539KL,9540DL,9541JK,9542AP,9544KL,9545MH,9546BR,9547WB,9548UW,9549RJ,9550AP,9552MH,9553AP,9554UE,9555UE,9556OR,9557UW,9558GJ,9559UE,9560DL,9561MH,9562KL,9564WB,9565UE,9566TN,9567KL,9568UW,9569UE,9570BR,9571RJ,9572BR,9573AP,9574GJ,9575MP,9576BR,9579MH,9580UE,9581AP,9582DL,9583OR,9584MP,9585TN,9586GJ,9587RJ,9588HR,9589MP,9591KA,9592PB,9593WB,9594MH,9596JK,9597TN,9598UE,9599DL,9600TN,9601GJ,9602RJ,9603AP,9604MH,9605KL,9606KA,9608BR,9609WB,9610RJ,9611KA,9612NE,9616UE,9617MP,9618AP,9619MH,9620KA,9621UE,9622JK,9623MH,9624GJ,9625DL,9626TN,9627UW,9628UE,9629TN,9630MP,9631BR,9632KA,9633KL,9634UW,9635WB,9636RJ,9637MH,9638GJ,9639UW,9640AP,9641WB,9642AP,9643DL,9644MP,9645KL,9646PB,9647WB,9648UE,9649RJ,9650DL,9651UE,9652AP,9653UE,9654DL,9655TN,9656KL,9657MH,9660RJ,9661BR,9662GJ,9663KA,9664GJ,9665MH,9666AP,9667DL,9668OR,9669MP,9670UE,9671HR,9672RJ,9673MH,9674WB,9675UW,9676AP,9677TN,9678AS,9679WB,9680RJ,9682JK,9683HR,9684MH,9685MP,9686KA,9687GJ,9689MH,9690UW,9691MP,9692OR,9693BR,9694RJ,9695UE,9696UE,9700AP,9701MH,9702AP,9703AP,9704AP,9705AS,9706AS,9707BR,9708BR,9710DL,9711GJ,9712MP,9713GJ,9716DL,9717DL,9718UW,9719UW,9720UE,9722GJ,9723GJ,9724GJ,9725GJ,9726GJ,9727HR,9728HR,9729MH,9730KA,9731WB,9732WB,9733WB,9734WB,9735HP,9736GJ,9738KA,9739KA,9740KA,9741KA,9742KA,9743KL,9744KL,9745KL,9746KL,9747WB,9748WB,9750TN,9751MP,9752MP,9753MP,9754MP,9755UW,9757UW,9758UW,9759UW,9760UW,9762MH,9763MH,9764MH,9765MH,9766MH,9768MH,9769MP,9770BR,9771RJ,9772DL,9773NE,9774WB,9775OR,9776OR,9777KL,9778PB,9779PB,9780PB,9782RJ,9783TN,9784RJ,9785TN,9786TN,9788TN,9789TN,9790TN,9791UE,9792UE,9793UE,9794UE,9795JK,9796JK,9797BR,9798RJ,9800WB,9801BR,9805HP,9810DL,9811DL,9812HR,9813HR,9814PB,9815PB,9816HP,9817HR,9818DL,9819MH,9820MH,9821DL,9822MH,9823MH,9824GJ,9825GJ,9826MP,9827OR,9828RJ,9829RJ,9830WB,9831WB,9832WB,9833MH,9834MH,9835BR,9836WB,9837UW,9838UE,9839UE,9840TN,9842AS,9843TN,9844KA,9845KA,9846KL,9847KL,9848AP,9849AP,9850MH,9855PB,9860MH,9861OR,9862NE,9863NE,9864AS,9865KA,9866AP,9867MH,9870DL,9871DL,9872PB,9873DL,9874WB,9875WB,9876PB,9877PB,9878PB,9879GJ,9880KA,9881MH,9882HP,9883WB,9884TN,9885AP,9886KA,9887RJ,9888PB,9889UE,9890MH,9891DL,9892MH,9893MP,9894TN,9895KL,9896HR,9897UW,9898GJ,9899DL,9900KA,9901KA,9902KA,9903WB,9904GJ,9905BR,9906JK,9907WB,9908AP,9909GJ,9910DL,9911DL,9912AP,9913GJ,9914PB,9915PB,9916KA,9917UW,9918UE,9919UE,9920MH,9921MH,9922MH,9923MH,9924GJ,9925GJ,9926MP,9927UW,9928RJ,9929RJ,9930MH,9931BR,9932WB,9933WB,9934BR,9935UE,9936UE,9937OR,9938OR,9939BR,9940TN,9941TN,9942BR,9943TN,9944TN,9945KA,9946KL,9947KL,9948AP,9949AP,9950RJ,9952TN,9953DL,9954AS,9955BR,9956UE,9957AS,9958DL,9959AP,9960MH,9961KL,9962TN,9963AP,9964KA,9966AP,9967MH,9970MH,9971DL,9972KA,9973BR,9974GJ,9975MH,9977MP,9978GJ,9979GJ,9980KA,9981MP,9982RJ,9983RJ,9984UE,9985AP,9986KA,9987MH,9988PB,9989AP,9990DL,9991HR,9992HR,9993MP,9994TN,9995KL,9996HR,9997UW,9998GJ,9999DL',
  // Series list 2: checked series (wins when the two lists disagree)
  LIST_B: '7600GJ,8287DL,8527DL,8657MH,8700DL,8888MH,9167MH,9212DL,9313DL,9321MH,9324MH,9326MH,9327GJ,9417PB,9426GJ,9435AS,9480KA,9551TN,9555DL,9560DL,9582DL,9595MH,9655TN,9664MH,9665MH,9711DL,9717DL,9727GJ,9730MH,9737GJ,9810DL,9811DL,9814PB,9815PB,9818DL,9819MH,9820MH,9822MH,9824GJ,9825GJ,9830WB,9833MH,9839UE,9845KA,9860MH,9871DL,9873DL,9879GJ,9884TN,9891DL,9909GJ,9910DL,9925GJ,9933WB,9953DL,9962TN,9967MH,9969MH,9971DL,9986KA,9987MH,9990DL,9999DL'
};

let BF_MAPS = null;
function bfMaps_() {
  if (BF_MAPS) return BF_MAPS;
  const parse = s => { const m = {}; s.split(',').forEach(x => { if (x.length >= 6) m[x.slice(0, 4)] = x.slice(4); }); return m; };
  BF_MAPS = { a: parse(BF.LIST_A), b: parse(BF.LIST_B) };
  return BF_MAPS;
}

function bfVerified_() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty(BF.PROP_VERIFIED) || '{}'); } catch (e) { return {}; }
}

// → { branch, how, colour }
// The customer's own city from Notes. Prefers "from X" / "departure from X" / "based in X"; null when unclear.
function bfNotesState_(notes) {
  const t = ' ' + String(notes || '').toLowerCase().replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
  const hits = [];
  BF.CITY.forEach(([code, words]) => {
    const m = t.match(new RegExp(' (' + words + ') '));
    if (m) hits.push({ code, word: m[1], pos: m.index, from: new RegExp('(from|departure|depart|based in|located in|staying in|resident of|city) (' + words + ') ').test(t) });
  });
  if (!hits.length) return null;
  const from = hits.filter(h => h.from);
  const pick = from.length ? from : hits;
  const branches = new Set(pick.map(h => BF.STATE_BRANCH[h.code]));
  if (branches.size !== 1) return null;                         // two different branches written → do not guess
  return pick.sort((a, b) => a.pos - b.pos)[0];
}

function bfBranchFor_(phone, type, dest, verified, notes) {
  const p = String(phone || '').replace(/\D/g, '').slice(-10);
  if (/^leisure$/i.test(String(type).trim())) return { branch: 'Delhi', how: 'Rule: leisure → Delhi', colour: null };
  if (BF.DELHI_FAIRS.test(String(dest).trim())) return { branch: 'Delhi', how: 'Rule: ' + String(dest).trim() + ' → Delhi', colour: null };
  if (p.length !== 10) return null;
  if (BF.CAC.test(String(dest).trim())) {                       // CAC: Gujarat → Ahmedabad, Mumbai/Delhi → Delhi
    const r = bfSeries_(p, verified, notes);
    if (r.branch === 'Mumbai') { r.branch = 'Delhi'; r.how = 'Rule: CAC Mumbai → Delhi · ' + r.how; }
    return r;
  }
  return bfSeries_(p, verified, notes);
}

function bfSeries_(p, verified, notes) {
  if (verified[p]) return { branch: verified[p], how: 'Aapne check kiya (Truecaller)', colour: null };
  const ns = bfNotesState_(notes);
  if (ns) {
    const sr = bfSeriesOnly_(p), nb = BF.STATE_BRANCH[ns.code];
    const extra = sr.branch !== nb && sr.colour !== BF.RED ? ' (number series: ' + sr.how.replace(/^Series \d+: /, '').replace(/ \(.*$| —.*$/, '') + ')' : '';
    // Notes and number agree → sure. They differ → Notes wins (customer wrote it), light blue to check.
    return { branch: nb, how: 'Notes mein likha: "' + ns.word + '"' + extra, colour: extra ? BF.YELLOW : null };
  }
  return bfSeriesOnly_(p);
}

function bfSeriesOnly_(p) {
  const m = bfMaps_(), s = p.slice(0, 4), a = m.a[s], b = m.b[s];
  const name = c => BF.STATE_NAME[c] || c;
  if (a && b) {
    const ba = BF.STATE_BRANCH[a], bb = BF.STATE_BRANCH[b];
    if (ba === bb) return { branch: bb, how: 'Series ' + s + ': ' + name(b), colour: null };
    return { branch: bb, how: 'Series ' + s + ': ' + name(b) + ' (doosri list: ' + name(a) + ' → ' + ba + ') — Truecaller se check karo', colour: BF.YELLOW };
  }
  const c = b || a;
  if (c && BF.STATE_BRANCH[c]) return { branch: BF.STATE_BRANCH[c], how: 'Series ' + s + ': ' + name(c) + ' (andaza) — Truecaller se check kar sakte ho', colour: BF.YELLOW };
  return { branch: 'Delhi', how: 'Series ' + s + ' kisi list mein nahi — Delhi default rakha, Truecaller se check karo', colour: BF.RED };
}

// waitMs: menu calls wait up to 30 s for the pipeline's lock; returns -1 if the sheet stays busy.
function branchFill_(allRows, waitMs) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(waitMs || 1000)) return -1;
  try {
    const sh = SpreadsheetApp.getActive().getSheetByName(BF.SHEET);
    const last = sh.getLastRow();
    if (last < 2) return 0;
    const vals = sh.getRange(2, 1, last - 1, BF.COL_BRANCH).getValues();
    const notes = sh.getRange(2, BF.COL_BRANCH, last - 1, 1).getNotes();
    const cutoff = Date.now() - BF.DAYS * 86400000, verified = bfVerified_();
    let n = 0;
    for (let i = 0; i < vals.length; i++) {
      const v = vals[i];
      const cur = String(v[BF.COL_BRANCH - 1]).trim(), note = notes[i][0] || '';
      // Filled by a person (no 📍 note) → never touched. Filled by this script → re-checked, so a fixed Type / Notes updates it.
      if ((cur && !/^📍/.test(note)) || !String(v[BF.COL_CONTACT - 1]).trim()) continue;
      if (!allRows) { const d = v[0] instanceof Date ? v[0].getTime() : Date.parse(v[0]); if (d && d < cutoff) continue; }
      const r = bfBranchFor_(v[BF.COL_CONTACT - 1], v[BF.COL_TYPE - 1], v[BF.COL_DEST - 1], verified, v[BF.COL_NOTES - 1]);
      if (!r) continue;
      if (cur && cur === r.branch && note === '📍 ' + r.how) continue;           // nothing changed
      const row = i + 2, cell = sh.getRange(row, BF.COL_BRANCH);
      cell.setValue(r.branch).setNote('📍 ' + r.how).setBackground(r.colour);
      if (typeof updateAgentDropdownForRow_ === 'function') { try { updateAgentDropdownForRow_(sh, row, false); } catch (e) {} }
      n++;
    }
    return n;
  } finally { lock.releaseLock(); }
}

function branchFillAuto() { branchFill_(false); }   // not scheduled any more (kept so old triggers don't error)

// Menu "📍 Branch" → "Sab leads ki branch bharo": fills every empty Branch now and shows how many.
function branchFillNow() {
  const n = branchFill_(true, 30000);
  if (n < 0) { SpreadsheetApp.getActive().toast('Sheet busy hai (pipeline chal raha hai), 1 min baad dobara try karo', '⏳ Branch', 8); return; }
  SpreadsheetApp.getActive().toast(n ? n + ' leads ki branch bhar di ✅' : 'Sab leads ki branch pehle se bhari hai ✅', '📍 Branch', 6);
}

function branchMenu() {
  SpreadsheetApp.getUi().createMenu('📍 Branch')
    .addItem('Branch + Sales Agent bharo (nayi leads)', 'branchAndAgentFillNow')
    .addItem('Sirf branch bharo', 'branchFillNow')
    .addItem('Sirf Sales Agent bharo', 'agentFillNow')
    .addItem('Old leads ki location branch nikalo', 'branchOldLeads')
    .addItem('⬇️ Last lead par jao', 'goToLastLead')
    .addToUi();
  try { goToLastLead(); } catch (e) {}                    // sheet khulte hi last lead par
}

// All Leads → last row that has a Contact number (column C); selects that row's Name cell.
function goToLastLead() {
  const ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('All Leads');
  if (!sh) return;
  const last = sh.getLastRow();
  if (last < 2) return;
  const from = Math.max(2, last - 500);
  const c = sh.getRange(from, BF.COL_CONTACT, last - from + 1, 1).getDisplayValues();
  let row = last;
  for (let i = c.length - 1; i >= 0; i--) if (String(c[i][0]).trim()) { row = from + i; break; }
  ss.setActiveSheet(sh);
  sh.setActiveRange(sh.getRange(row, 2));
}

// "Old All Leads" tab: the existing Branch column is NOT touched. Two new columns at the end:
//   "📍 Location Branch" (Delhi / Mumbai / Ahmedabad / Chennai) and "📍 Kaise pata" (rule / notes / number series).
// Same logic and colours as the Branch fill. Run again any time — it simply recalculates.
function branchOldLeads() {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheets().find(x => /^old all leads$/i.test(x.getName().trim()));
  if (!sh) { ss.toast('"Old All Leads" tab nahi mili', '📍 Branch', 6); return; }
  const last = sh.getLastRow();
  if (last < 2) return;
  const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
  let cB = head.indexOf('📍 Location Branch') + 1, cH = head.indexOf('📍 Kaise pata') + 1;
  if (!cB) {
    let end = head.length; while (end > 0 && !String(head[end - 1]).trim()) end--;   // after the last real header
    cB = end + 1; cH = end + 2;
    if (sh.getMaxColumns() < cH) sh.insertColumnsAfter(sh.getMaxColumns(), cH - sh.getMaxColumns());
    sh.getRange(1, cB, 1, 2).setValues([['📍 Location Branch', '📍 Kaise pata']]).setFontWeight('bold');
  }
  const vals = sh.getRange(2, 1, last - 1, BF.COL_BRANCH).getValues(), verified = bfVerified_();
  const out = [], bg = [], count = {};
  vals.forEach(v => {
    const r = String(v[BF.COL_CONTACT - 1]).trim() ? bfBranchFor_(v[BF.COL_CONTACT - 1], v[BF.COL_TYPE - 1], v[BF.COL_DEST - 1], verified, v[BF.COL_NOTES - 1]) : null;
    out.push(r ? [r.branch, r.how] : ['', '']);
    bg.push(r ? [r.colour, r.colour] : [null, null]);
    if (r) count[r.branch] = (count[r.branch] || 0) + 1;
  });
  sh.getRange(2, cB, out.length, 2).setValues(out).setBackgrounds(bg);
  const msg = Object.keys(count).map(k => k + ' ' + count[k]).join(' · ');
  ss.toast('Old leads: ' + msg, '📍 Location Branch', 10);
  Logger.log('Old leads: ' + msg);
}                                   // trigger, every 5 min
function branchFillAll() { const n = branchFill_(true, 30000); Logger.log(n < 0 ? 'Sheet busy, dobara chalao' : 'Branch bhari: ' + n + ' rows'); }   // run once for old rows

// You change a Branch by hand (after Truecaller) → that number is remembered (installable onEdit).
function branchOnEdit(e) {
  try {
    if (!e || !e.range || e.range.getSheet().getName() !== BF.SHEET) return;
    if (BF.COL_BRANCH < e.range.getColumn() || BF.COL_BRANCH > e.range.getLastColumn()) return;
    branchRemember_(e.range.getSheet(), e.range.getRow(), e.range.getLastRow());
  } catch (err) {}
}

function branchRemember_(sh, from, to) {
  const p = PropertiesService.getScriptProperties(), ver = bfVerified_();
  let n = 0;
  for (let r = Math.max(2, from); r <= to; r++) {
    const ph = String(sh.getRange(r, BF.COL_CONTACT).getValue()).replace(/\D/g, '').slice(-10);
    const b = String(sh.getRange(r, BF.COL_BRANCH).getValue()).trim();
    if (ph.length === 10 && /^(Delhi|Mumbai|Ahmedabad|Chennai)$/.test(b)) {
      ver[ph] = b; n++;
      sh.getRange(r, BF.COL_BRANCH).setBackground(null).setNote('📍 Aapne check kiya (Truecaller)');
    }
  }
  p.setProperty(BF.PROP_VERIFIED, JSON.stringify(ver));
  return n;
}

function setupBranchFill() {
  // No timer: branch is filled only when you click 📍 Branch → "Sab leads ki branch bharo". Old 5-min timer removed.
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'branchFillAuto').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'branchOnEdit').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('branchOnEdit').forSpreadsheet(SpreadsheetApp.getActive()).onEdit().create();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'branchMenu').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('branchMenu').forSpreadsheet(SpreadsheetApp.getActive()).onOpen().create();   // menu on every open
  try { branchMenu(); } catch (e) {}
  const ver = bfVerified_();
  Object.assign(ver, { '9821111340': 'Delhi', '9730619798': 'Mumbai' });   // already checked by you
  PropertiesService.getScriptProperties().setProperty(BF.PROP_VERIFIED, JSON.stringify(ver));
  Logger.log('Branch Fill ready — menu 📍 Branch → Sab leads ki branch bharo (sheet refresh karo).');
}
