/* VoltFix Electric — electrician service booking for Dhaka (original fictional brand).
   All data lives in the visitor's browser (localStorage, vf_ prefix).
   Passwords are stored only as salted, iterated hashes — never plain text, never sent anywhere. */
"use strict";
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const store={
  get(k,d){try{const v=localStorage.getItem("vf_"+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem("vf_"+k,JSON.stringify(v))}catch(e){}},
  del(k){try{localStorage.removeItem("vf_"+k)}catch(e){}}
};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const tk=n=>"৳"+Number(n).toLocaleString("en-IN");
const qs=new URLSearchParams(location.search);
function hashPw(pw,salt){
  let h1=0xdeadbeef^salt.length,h2=0x41c6ce57^salt.length;
  const s=salt+"::"+pw;
  for(let round=0;round<4000;round++){
    for(let i=0;i<s.length;i++){
      const ch=s.charCodeAt(i)+round;
      h1=Math.imul(h1^ch,2654435761); h2=Math.imul(h2^ch,1597334677);
    }
    h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
    h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  }
  return (h2>>>0).toString(16).padStart(8,"0")+(h1>>>0).toString(16).padStart(8,"0");
}
const randSalt=()=>Array.from(crypto.getRandomValues(new Uint8Array(12))).map(b=>b.toString(16).padStart(2,"0")).join("");
const uid=p=>p+"-"+Date.now().toString(36).toUpperCase()+Math.floor(Math.random()*1296).toString(36).toUpperCase().padStart(2,"0");
function toast(msg,kind){
  let box=$("#toasts"); if(!box){box=document.createElement("div");box.id="toasts";document.body.appendChild(box)}
  const t=document.createElement("div"); t.className="toast "+(kind||""); t.textContent=msg; box.appendChild(t);
  setTimeout(()=>{t.style.opacity="0";t.style.transition="opacity .3s";setTimeout(()=>t.remove(),320)},3600);
}
function fieldErr(id,bad){const f=$("#f-"+id);if(f)f.classList.toggle("invalid",!!bad);return !bad}
const validEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e||"");
const validPhone=p=>/^(\+?880|0)1[3-9]\d{8}$/.test(String(p||"").replace(/[\s-]/g,""));
const stars=r=>{let s="";for(let i=1;i<=5;i++)s+='<span class="'+(i<=Math.round(r)?"":"off")+'">★</span>';return '<span class="stars">'+s+"</span>"};
const todayStr=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const fmtDate=s=>{if(!s)return"—";const d=new Date(s+"T00:00:00");return d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"})};
function slotFull(date,slot){let h=0;const s=date+slot;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h%6===0}
const SLOTS=["08:00 AM","09:30 AM","11:00 AM","12:30 PM","02:00 PM","03:30 PM","05:00 PM","06:30 PM","08:00 PM"];

/* ---------------- catalogue data (all fictional) ---------------- */
const CATS=["Emergency","Wiring & Boards","Lighting & Fans","Power Backup","Safety & Smart","Commercial"];
const SERVICES=[
 {id:"emergency-fault",name:"Emergency Power Fault Repair",cat:"Emergency",price:1499,old:1999,rating:4.9,jobs:4210,dur:"60–90 min",img:"images/svc-emergency.jpg",tag:"24/7 · 90-min arrival",desc:"Total blackout, burning smell or a breaker that will not stay on? A senior electrician reaches you within 90 minutes anywhere in Dhaka, traces the fault with insulated testers and restores safe power on the spot.",inc:["90-minute emergency arrival, day or night","Full fault tracing with insulated testers","Temporary safe isolation of the faulty line","Minor parts included up to ৳300","180-day workmanship warranty"]},
 {id:"short-circuit",name:"Short Circuit Repair",cat:"Emergency",price:1299,old:1699,rating:4.8,jobs:2875,dur:"60–120 min",img:"images/svc-short-circuit.jpg",tag:"Same-day",desc:"Sparks, tripping breakers or a dead room circuit usually mean damaged insulation or a loose joint. We locate the exact point, re-joint or replace the damaged run and load-test the circuit before leaving.",inc:["Circuit-by-circuit insulation testing","Damaged joint repair or cable section replacement","Breaker trip test under real load","Heat check of DB board terminals","180-day workmanship warranty"]},
 {id:"mcb-replacement",name:"MCB / Breaker Replacement",cat:"Wiring & Boards",price:799,old:1099,rating:4.9,jobs:3540,dur:"30–45 min",img:"images/svc-mcb.jpg",tag:"Genuine parts",desc:"A weak or oversized breaker is a fire risk. We fit correctly rated, genuine MCBs and RCCBs matched to your cable size and load, then label every circuit in your DB board.",inc:["Load calculation for correct breaker rating","Genuine MCB/RCCB with purchase receipt","Circuit labelling in English and Bangla","Trip test on every replaced breaker","1-year parts warranty"]},
 {id:"db-board",name:"DB Board Installation & Upgrade",cat:"Wiring & Boards",price:6499,old:8499,rating:4.9,jobs:1180,dur:"3–5 hours",img:"images/svc-db-board.jpg",tag:"Most booked upgrade",desc:"Replace a tangled fuse box with a modern distribution board: separate circuits for AC, geyser, kitchen and lighting, RCCB shock protection and room to grow. Neat, labelled and inspected.",inc:["8–16 way metal DB enclosure","RCCB + surge protection device","Separate heavy-load circuits","Full circuit directory card","Load balancing across phases"]},
 {id:"rewiring",name:"House Rewiring (Per Room)",cat:"Wiring & Boards",price:11999,old:14999,rating:4.8,jobs:640,dur:"1–2 days",img:"images/svc-rewiring.jpg",tag:"Free survey first",desc:"Old aluminium or brittle wiring replaced room by room with fire-retardant copper cable in concealed conduit. We survey first, give a written per-point estimate and finish with a full insulation test report.",inc:["Free on-site survey and written estimate","Fire-retardant copper cable, concealed conduit","New switch, socket and light points as agreed","Insulation resistance test report","5-year wiring warranty"]},
 {id:"ceiling-fan",name:"Ceiling Fan Installation & Repair",cat:"Lighting & Fans",price:699,old:899,rating:4.9,jobs:5120,dur:"30–60 min",img:"images/svc-fan.jpg",tag:"Same-day",desc:"Wobbling, humming or dead ceiling fan? We install new BLDC and standard fans with a proper ceiling hook and balanced blades, or repair capacitors, regulators and bearings on your existing fan.",inc:["Secure ceiling hook and down-rod fitting","Blade balancing and wobble removal","Capacitor and regulator replacement if needed","Remote pairing for BLDC models","180-day workmanship warranty"]},
 {id:"light-fitting",name:"Light Fitting & Fixture Installation",cat:"Lighting & Fans",price:599,old:799,rating:4.8,jobs:3980,dur:"30–60 min",img:"images/svc-light.jpg",tag:"From ৳599",desc:"Tube lights, panel lights, spotlights, wall sconces and pendant fittings installed level and wired safely — including drilling, anchors and disposal of the old fitting.",inc:["Drilling and wall/ceiling anchors included","Level alignment with laser guide","Old fitting removal and disposal","Switch and dimmer compatibility check","180-day workmanship warranty"]},
 {id:"switch-socket",name:"Switch & Socket Replacement",cat:"Wiring & Boards",price:599,old:799,rating:4.8,jobs:4415,dur:"20–40 min",img:"images/svc-switch.jpg",tag:"Per point",desc:"Loose, sparking or yellowed switches and sockets replaced with branded gang switches and universal sockets. Price covers up to 4 points in one visit; extra points at ৳150 each.",inc:["Up to 4 points included in one visit","Branded switches with warranty card","Earth continuity check on sockets","Loose terminal tightening throughout","180-day workmanship warranty"]},
 {id:"ips-install",name:"IPS / Inverter Installation",cat:"Power Backup",price:4499,old:5999,rating:4.9,jobs:1730,dur:"2–3 hours",img:"images/svc-ips.jpg",tag:"Load-shedding ready",desc:"Beat load-shedding properly: IPS sizing for your real load, battery placement and ventilation, changeover wiring that never back-feeds the grid, and a runtime test with your fans and lights on.",inc:["Load calculation and IPS sizing advice","Safe changeover wiring, no grid back-feed","Battery terminal protection and ventilation","Runtime test under your actual load","1-year installation warranty"]},
 {id:"generator-service",name:"Generator Service & Repair",cat:"Power Backup",price:3999,old:4999,rating:4.7,jobs:890,dur:"2–4 hours",img:"images/svc-generator.jpg",tag:"Home & commercial",desc:"Petrol, diesel and gas generator servicing: oil and filter change, spark plug or injector check, AVR voltage test, battery health and a full-load run so it starts first pull during the next outage.",inc:["Engine oil and filter replacement","AVR output voltage calibration","Battery and starter motor check","Full-load test run for 20 minutes","Service report with next due date"]},
 {id:"ac-power-line",name:"AC Dedicated Power Line",cat:"Wiring & Boards",price:2499,old:3299,rating:4.8,jobs:2210,dur:"1–2 hours",img:"images/svc-ac-line.jpg",tag:"Pre-summer essential",desc:"ACs tripping the breaker every evening? We run a dedicated heavy-gauge line from your DB board with its own MCB and stabilizer-ready socket, sized for 1–2.5 ton units.",inc:["Dedicated circuit from DB board","Own MCB rated for your AC tonnage","Heavy-gauge fire-retardant cable","Stabilizer-ready 15A socket point","Voltage drop test at full load"]},
 {id:"geyser-wiring",name:"Water Heater / Geyser Wiring",cat:"Wiring & Boards",price:1799,old:2299,rating:4.8,jobs:1560,dur:"60–90 min",img:"images/svc-geyser.jpg",tag:"Shock-safe",desc:"Geysers draw heavy current in the wettest room of the house. We wire a dedicated circuit with RCCB shock protection, proper earthing and a splash-proof switch outside the shower zone.",inc:["Dedicated circuit with RCCB protection","Verified earth connection","Splash-proof switch placement","Thermostat and element continuity check","180-day workmanship warranty"]},
 {id:"earthing",name:"Earthing & Grounding Installation",cat:"Safety & Smart",price:5499,old:6999,rating:4.9,jobs:720,dur:"3–4 hours",img:"images/svc-earthing.jpg",tag:"Safety first",desc:"A proper earth pit with copper-bonded rod, inspection chamber and measured earth resistance below 5 ohms — the single most important protection for your family and appliances.",inc:["Copper-bonded earth rod and pit","Earth resistance measurement certificate","Main earth bar connection to DB","Lightning arrester advice included","5-year earthing warranty"]},
 {id:"stabilizer",name:"Voltage Stabilizer Installation",cat:"Power Backup",price:1499,old:1999,rating:4.7,jobs:1340,dur:"45–60 min",img:"images/svc-stabilizer.jpg",tag:"Protect your AC & fridge",desc:"Dhaka voltage swings kill compressor motors. We size and install stabilizers for AC, fridge and whole-home use, set the cut-off window and verify output under load.",inc:["Correct VA sizing for your appliance","High/low voltage cut-off setting","Bypass switch wiring","Output verification under load","1-year installation warranty"]},
 {id:"cctv-power",name:"CCTV Power & Camera Wiring",cat:"Safety & Smart",price:2999,old:3999,rating:4.7,jobs:980,dur:"2–3 hours",img:"images/svc-cctv.jpg",tag:"Up to 4 cameras",desc:"Clean, concealed power and video wiring for up to 4 CCTV cameras with a central SMPS supply, surge protection and neat cable trunking — no dangling adapters at every camera.",inc:["Centralised SMPS power supply","Surge protection on power line","Concealed trunking, no loose cables","Camera angle and night-vision check","180-day workmanship warranty"]},
 {id:"commercial-fitout",name:"Commercial Electrical Fit-Out",cat:"Commercial",price:19999,old:24999,rating:4.8,jobs:310,dur:"2–5 days",img:"images/svc-commercial.jpg",tag:"Shops & offices",desc:"Complete electrical fit-out for shops, offices and restaurants: lighting design, power points, signage circuits, POS and UPS lines, and a compliance-ready test report for your landlord.",inc:["Lighting layout and load schedule","Signage, POS and UPS dedicated lines","Three-phase balancing where applicable","As-built circuit drawings","Compliance test report"]},
 {id:"safety-inspection",name:"Home Electrical Safety Inspection",cat:"Safety & Smart",price:1999,old:2699,rating:4.9,jobs:1290,dur:"60–90 min",img:"images/svc-inspection.jpg",tag:"Written report",desc:"A 42-point inspection of your DB board, earthing, sockets, heavy appliances and visible wiring, ending with a plain-language written report ranked by risk — fix only what truly needs fixing.",inc:["42-point checklist inspection","Earth and insulation measurements","Thermal check of DB terminals","Risk-ranked written report","No-obligation repair estimate"]},
 {id:"smart-switch",name:"Smart Switch & Home Automation",cat:"Safety & Smart",price:3499,old:4499,rating:4.8,jobs:760,dur:"1–2 hours",img:"images/svc-smart-switch.jpg",tag:"App + voice control",desc:"Wi-Fi smart switches, app and voice control for lights and fans, schedules for geyser and AC, and scenes for movie night — installed without rewiring in most homes.",inc:["Up to 4 smart switch points","App setup and family sharing","Voice assistant pairing","Schedules and scenes configured","180-day workmanship warranty"]},
 {id:"meter-shifting",name:"Meter Shifting Assistance",cat:"Commercial",price:8999,old:10999,rating:4.6,jobs:420,dur:"Half day",img:"images/svc-meter.jpg",tag:"DPDC / DESCO process",desc:"Renovating or moving your meter board? We prepare the load documents, rewire the service entry to standard and coordinate the DPDC/DESCO process so your supply is restored the same day.",inc:["Load document preparation","Service entry rewiring to standard","New meter board and main switch","Coordination with DPDC/DESCO process","Same-day supply restoration target"]},
 {id:"chandelier",name:"Chandelier & Decorative Light Install",cat:"Lighting & Fans",price:1999,old:2599,rating:4.9,jobs:860,dur:"60–120 min",img:"images/svc-chandelier.jpg",tag:"Heavy fittings OK",desc:"Heavy chandeliers, crystal fittings and statement pendants hung from a rated ceiling anchor with a safety chain, balanced, dimmer-matched and cleaned before we leave.",inc:["Rated ceiling anchor and safety chain","Height and balance adjustment","Dimmer compatibility setup","Bulb fitting and cleaning","180-day workmanship warranty"]}
];
const ELECTRICIANS=[
 {id:"e1",name:"Md. Rakibul Islam",spec:"Emergency & Fault Finding",rating:4.97,jobs:1890,years:11,area:"Mirpur",img:"images/elec-1.jpg",langs:"Bangla · English",bio:"Former DPDC contractor who can trace a fault in a 30-year-old building faster than most people find the DB board. Rakib leads our night emergency team.",certs:["Licensed Electrician (ABC)","Working at Height"]},
 {id:"e2",name:"Sumon Chandra Das",spec:"DB Boards & Rewiring",rating:4.95,jobs:1640,years:13,area:"Uttara",img:"images/elec-2.jpg",langs:"Bangla · Hindi",bio:"Sumon has rebuilt distribution boards in over 400 Dhaka apartments. His labelled, colour-coded boards are the ones other electricians photograph.",certs:["Licensed Electrician (ABC)","Three-Phase Systems"]},
 {id:"e3",name:"Fatema Begum",spec:"Safety Inspection & Earthing",rating:4.98,jobs:1215,years:9,area:"Dhanmondi",img:"images/elec-3.jpg",langs:"Bangla · English",bio:"Fatema runs our safety inspection programme and trains every new VoltFix hire on shock protection. Families ask for her by name for earthing work.",certs:["Licensed Electrician (ABC)","Electrical Safety Auditor"]},
 {id:"e4",name:"Ariful Haque",spec:"IPS, Generator & Backup",rating:4.92,jobs:1430,years:10,area:"Mohammadpur",img:"images/elec-4.jpg",langs:"Bangla",bio:"Load-shedding season is Arif's season. He sizes IPS systems honestly — no overselling — and services generators from 1 kVA portables to 30 kVA diesels.",certs:["Licensed Electrician (ABC)","Generator Maintenance"]},
 {id:"e5",name:"Tanvir Ahmed",spec:"Smart Home & Lighting",rating:4.94,jobs:980,years:7,area:"Banani",img:"images/elec-5.jpg",langs:"Bangla · English",bio:"Tanvir installs smart switches, scene lighting and CCTV power for Gulshan and Banani homes, and leaves every app configured and labelled.",certs:["Licensed Electrician (B)","Smart Home Installer"]},
 {id:"e6",name:"Md. Shafiqul Rahman",spec:"Commercial Fit-Out",rating:4.90,jobs:860,years:15,area:"Motijheel",img:"images/elec-6.jpg",langs:"Bangla · English",bio:"Fifteen years wiring shops, restaurants and offices across Motijheel and Gulistan. Shafiq plans load schedules that pass landlord inspection first time.",certs:["Licensed Electrician (ABC)","Commercial Wiring"]},
 {id:"e7",name:"Nasrin Akter",spec:"Fans, Lights & Fittings",rating:4.96,jobs:1320,years:8,area:"Badda",img:"images/elec-7.jpg",langs:"Bangla",bio:"Nasrin is our fittings specialist — ceiling fans balanced to silence, chandeliers hung perfectly level, and not a speck of drilling dust left behind.",certs:["Licensed Electrician (B)","Working at Height"]},
 {id:"e8",name:"Kamrul Hasan",spec:"AC Lines & Heavy Loads",rating:4.91,jobs:1510,years:12,area:"Jatrabari",img:"images/elec-8.jpg",langs:"Bangla · Hindi",bio:"Kamrul runs dedicated AC and geyser circuits all summer and knows exactly why your breaker trips at 9 PM — and how to stop it for good.",certs:["Licensed Electrician (ABC)","Heavy Load Systems"]},
 {id:"e9",name:"Rasel Mia",spec:"Emergency & Fault Finding",rating:4.89,jobs:1105,years:8,area:"Keraniganj",img:"images/elec-9.jpg",langs:"Bangla",bio:"Rasel covers Old Dhaka and Keraniganj, where wiring can be older than the buildings' records. Patient, careful and brilliant with legacy fuse boards.",certs:["Licensed Electrician (B)","Fault Diagnostics"]},
 {id:"e10",name:"Sharmin Sultana",spec:"Meter & Service Entry",rating:4.93,jobs:745,years:9,area:"Pallabi",img:"images/elec-10.jpg",langs:"Bangla · English",bio:"Sharmin handles meter shifting and service-entry upgrades, preparing DPDC/DESCO paperwork so precisely that approvals rarely need a second visit.",certs:["Licensed Electrician (ABC)","Service Entry Specialist"]}
];
const AREAS=[
 ["Mirpur",35],["Uttara",45],["Dhanmondi",40],["Mohammadpur",40],["Banani",40],["Gulshan",45],["Badda",45],["Bashundhara R/A",50],
 ["Motijheel",40],["Jatrabari",50],["Keraniganj",60],["Pallabi",40],["Shyamoli",40],["Farmgate",35],["Tejgaon",35],["Rampura",45],
 ["Khilgaon",45],["Wari",45],["Lalbagh",50],["Aftabnagar",50]
].map(a=>({name:a[0],eta:a[1]}));
const ADDONS=[
 {id:"extra-point",name:"Extra switch/socket point",desc:"Each additional point in the same visit",price:150},
 {id:"surge",name:"Surge protection device",desc:"Protects the whole flat from voltage spikes",price:1850},
 {id:"rccb",name:"RCCB shock-protection upgrade",desc:"30mA residual current protection for wet areas",price:1650},
 {id:"deep-check",name:"Full DB thermal check",desc:"Heat scan of every terminal in your board",price:499},
 {id:"priority",name:"Priority same-day slot",desc:"Jump the queue — next available electrician",price:399},
 {id:"cleanup",name:"Wall patching & paint touch-up",desc:"Fill drill holes and match paint after work",price:649}
];
const PROMOS={
 "VOLTFIX20":{pct:20,label:"20% off your booking"},
 "FIRSTFIX":{pct:15,label:"15% off your first booking"},
 "EIDLIGHT":{flat:500,label:"৳500 off orders over ৳2,999",min:2999}
};
const PLANS=[
 {id:"essential",name:"Essential Care",monthly:799,tag:"For 1–2 room flats",features:["2 safety inspections a year","Priority booking, 4-hour response","10% off all repair labour","Free switch/socket tightening","WhatsApp support 8 AM – 10 PM"]},
 {id:"family",name:"Family Shield",monthly:1499,tag:"For 3–4 room family homes",pop:true,features:["4 safety inspections a year","Priority booking, 2-hour response","20% off all repair labour","Free emergency call-out (2/year)","IPS battery health check quarterly","Annual earthing resistance test"]},
 {id:"business",name:"Business Current",monthly:3999,tag:"Shops, offices & restaurants",features:["Monthly inspection and load report","1-hour emergency response, 24/7","25% off all repair labour","Generator service included quarterly","Dedicated account electrician","Compliance documentation support"]}
];
const FAQS=[
 ["How fast can an electrician reach me in an emergency?","Our emergency teams are stationed in Mirpur, Dhanmondi, Uttara and Motijheel. Average arrival across our 20 covered neighbourhoods is 90 minutes, day or night. Your booking confirmation shows the live ETA for your area."],
 ["Is the price I see the final price?","Yes — every service has a flat price that includes the visit, labour and minor parts up to ৳300. If a job needs major parts (a new DB board, cable runs), the electrician quotes in writing before starting, and you approve it in the app or on paper first."],
 ["Are your electricians licensed and verified?","Every VoltFix electrician holds a government ABC or B licence, passes a practical fault-finding test, and is NID-verified with a police clearance. Their licence category is shown on their profile."],
 ["What warranty do I get?","All workmanship carries a 180-day warranty: if the same fault returns, we fix it free. Rewiring and earthing carry 5 years, and genuine parts carry the manufacturer's warranty with a receipt."],
 ["Do you supply parts, or should I buy them?","Either works. We carry genuine MCBs, RCCBs, switches and cable at market price with receipts, or we happily install parts you have bought — the labour price stays the same."],
 ["Which IPS size do I need for load-shedding?","As a guide: 800VA runs 3 fans and 5 lights; 1200VA adds a TV and router; 2000VA can carry a fridge. During installation we measure your real load and size honestly rather than overselling."],
 ["Can I request a specific electrician?","Yes. Browse the electricians page, tap 'Request by name' and that electrician is assigned to your booking. If they are off duty, we offer their next slot or an equally rated colleague."],
 ["How do I pay?","bKash, Nagad, card or cash after the job — your choice at checkout. You only pay the final amount once the work is done and tested in front of you."],
 ["Do you work outside Dhaka?","Our own teams cover 20 Dhaka neighbourhoods. For Gazipur, Narayanganj and Savar we run scheduled weekend routes for larger jobs like rewiring and commercial fit-outs — contact us to arrange."],
 ["What if the fault comes back?","Book a warranty revisit from your dashboard or call us. Same-fault repairs within the warranty period are free, including the visit."]
];
const ARTICLES=[
 {id:"breaker-keeps-tripping",title:"Why Your Breaker Keeps Tripping at 9 PM",cat:"Electrical Safety",mins:5,date:"2026-12-18",img:"images/blog-safety.jpg",excerpt:"The evening peak — AC, geyser, rice cooker and IPS charging at once — exposes weak breakers and shared circuits. Here is how to tell a nuisance trip from a fire warning.",body:[
  ["p","It is 9 PM. The AC is on, the geyser is heating, someone starts the rice cooker and the IPS is recharging after load-shedding. Click — darkness. This exact pattern is the most common call we get, and it is rarely the breaker's fault."],
  ["h","The evening load stack"],
  ["p","A typical Dhaka flat was wired for fans and lights. Today's evening load is different: a 1.5-ton AC draws about 7 amps, a geyser 9 amps, a rice cooker 3 amps. If they share one 16-amp circuit through old cable, the breaker is doing exactly its job when it trips."],
  ["h","Nuisance trip or danger sign?"],
  ["ul",["Trips only when several heavy appliances run together: usually overload — needs circuit separation.","Trips instantly with nothing heavy on: likely a short circuit — switch off and call an electrician.","Breaker feels warm or smells of hot plastic: stop using that circuit immediately.","One room dead but breaker looks on: a loose neutral joint, common in older buildings."]],
  ["h","The fixes that actually work"],
  ["p","A dedicated line for the AC and another for the geyser solves most evening trips permanently. Where the DB board itself is undersized, upgrading to a modern board with an RCCB and labelled circuits costs less than most people expect — and ends the guessing game of which switch controls what."],
  ["p","Never solve tripping by fitting a bigger breaker on the same cable. The breaker protects the cable; oversizing it moves the fire risk inside your wall."]]
 },
 {id:"cut-electricity-bill",title:"Cut Your Electricity Bill Without Sitting in the Dark",cat:"Saving Money",mins:6,date:"2026-12-10",img:"images/blog-bill.jpg",excerpt:"BLDC fans, the right AC temperature and a ৳600 timer can cut a Dhaka family's bill by a quarter. The maths, appliance by appliance.",body:[
  ["p","Electricity in Dhaka is billed in slabs: the more units you use, the more each unit costs. That means small savings at the top of your usage are worth more than they look. These are the changes our customers see on their next DPDC or DESCO bill."],
  ["h","The fan swap that pays for itself"],
  ["p","A standard ceiling fan draws about 75 watts; a BLDC fan draws 28 watts for the same air. Run 10 hours a day, one fan saves roughly 14 units a month. Three fans can save over ৳400 monthly at higher slabs — the fan pays for itself within a year."],
  ["h","AC habits that matter"],
  ["ul",["Set 25–26°C with the ceiling fan on: feels like 23°C, uses far less.","Clean the filter monthly; a clogged filter can raise consumption 10–15%.","A stabilizer with correct cut-off prevents compressor damage during low voltage.","Service the outdoor unit before summer, not during the first heatwave."]],
  ["h","The silent loads"],
  ["p","IPS charging after every load-shedding, an old fridge with a tired compressor, and a geyser left on all day quietly add units. A timer on the geyser and a fridge health check are the cheapest wins we know."],
  ["p","Want your exact numbers? A safety inspection includes a load audit: we measure what each circuit actually draws and show you where the units go."]]
 },
 {id:"ips-sizing-guide",title:"IPS Sizing Guide: Survive Load-Shedding in Comfort",cat:"Power Backup",mins:7,date:"2026-12-02",img:"images/blog-ips.jpg",excerpt:"800VA or 2000VA? Battery hours versus battery cost? A plain-language guide to sizing backup power for a Dhaka home.",body:[
  ["p","Load-shedding is a fact of life, but sweating through it is optional. The mistake most families make is buying the biggest IPS in the shop — or the cheapest — without counting their real load."],
  ["h","Count your load first"],
  ["ul",["Ceiling fan (BLDC): ~30W each; standard fan: ~75W","LED light: 9–15W each","TV + router: ~90W together","Fridge: 150–250W running, more at start-up","Laptop: ~65W"]],
  ["h","Match VA to load, battery to hours"],
  ["p","The IPS VA rating must exceed your total watts with headroom: 800VA suits 3 fans and 5 lights, 1200VA adds TV and router, 2000VA can carry a fridge. Runtime, though, comes from the battery: a 200Ah battery roughly doubles the hours of a 100Ah at the same load."],
  ["h","Wiring mistakes to avoid"],
  ["p","The changeover must never feed power back into the grid — that endangers line workers and your equipment. Batteries need ventilation and protected terminals. And the IPS circuit should feed only the points you actually need, not the whole flat including the geyser."],
  ["p","Our installation includes a runtime test with your real load running, so the hours we promise are the hours you get."]]
 },
 {id:"lighting-small-flat",title:"Lighting a Small Dhaka Flat Like a Big One",cat:"Home Lighting",mins:5,date:"2026-11-24",img:"images/blog-lighting.jpg",excerpt:"Layered light, warm colour temperatures and where to place fittings so a 900 sq ft flat feels twice its size.",body:[
  ["p","Most small flats are lit by one harsh tube light per room — bright, flat and tiring. Interior designers use layers instead: ambient light for the room, task light where you work, and accent light for warmth. You can do the same without renovation."],
  ["h","Three layers, simple rules"],
  ["ul",["Ambient: a ceiling panel or cove strip, 3000–4000K warm white.","Task: under-cabinet strips in the kitchen, a reading light by the bed.","Accent: one pendant or wall washer to give the room a focal point."]],
  ["h","Colour temperature in plain words"],
  ["p","2700K is candle-warm and best for bedrooms. 4000K is neutral daylight, good for kitchens and study corners. 6500K bluish-white makes food and faces look grey — keep it for garages and stairwells."],
  ["h","Dimmers and smart switches"],
  ["p","A dimmer on the living-room circuit changes the mood more than any single fitting. Smart switches add schedules — porch light at maghrib, geyser off before you leave — without rewiring in most homes."],
  ["p","Our lighting team can fit a full layered scheme in one visit, usually in under two hours for a two-room flat."]]
 }
];
const REVIEW_POOL=[
 ["Rahim Uddin","Mirpur",5,"Arrived in 70 minutes at 11 PM, found the fault in the DB board and had power back before midnight. Price was exactly what the app showed."],
 ["Sharmin Chowdhury","Dhanmondi",5,"The electrician labelled every circuit and explained what each breaker does. First time in 12 years I know which switch is which."],
 ["Tanvir Hasan","Uttara",5,"IPS installation was neat, no loose wires anywhere, and they tested runtime with all our fans running. Very professional."],
 ["Farhana Islam","Banani",4,"Booked a chandelier install. They brought a proper anchor and safety chain, balanced it perfectly. Took a little longer than quoted but worth it."],
 ["Md. Kamal Hossain","Jatrabari",5,"Our breaker tripped every evening for a year. Dedicated AC line fixed it in one visit. Should have called long ago."],
 ["Nusrat Jahan","Mohammadpur",5,"Female electrician for the safety inspection — thorough, polite, and the written report was easy to understand. Highly recommended."],
 ["Arif Chowdhury","Bashundhara R/A",5,"Smart switches in four rooms, app set up for the whole family, voice control working. Clean work, zero mess left behind."],
 ["Sadia Afrin","Badda",5,"Ceiling fan used to wobble and hum. Balanced and repaired in 40 minutes, silent now. Fair price, no upselling."],
 ["Imran Kabir","Tejgaon",4,"Generator serviced before summer, starts first pull now. Report showed exactly what was changed and when the next service is due."],
 ["Ruma Akter","Rampura",5,"Geyser wiring with proper shock protection. They showed me the earth test reading and explained everything in simple Bangla."]
];
function reviewsFor(svc){
  let h=0; for(const c of svc.id)h=(h*31+c.charCodeAt(0))>>>0;
  const out=[]; for(let i=0;i<3;i++)out.push(REVIEW_POOL[(h+i*3)%REVIEW_POOL.length]);
  return out;
}
/* ---------------- account helpers ---------------- */
const users=()=>store.get("users",[]);
const session=()=>store.get("session",null);
const currentUser=()=>{const s=session();if(!s)return null;return users().find(u=>u.email===s.email)||null};
const favs=()=>store.get("favs",[]);
const favElec=()=>store.get("fav_elec",[]);
const bookings=()=>store.get("bookings",[]);
function saveBooking(b){const all=bookings();const i=all.findIndex(x=>x.ref===b.ref);if(i>=0)all[i]=b;else all.unshift(b);store.set("bookings",all)}

/* ---------------- layout ---------------- */
const NAV=[["index.html","Home"],["services.html","Services"],["electricians.html","Electricians"],["plans.html","Care Plans"],["areas.html","Areas"],["blog.html","Journal"],["about.html","About"],["contact.html","Contact"]];
function layout(active,main){
  const u=currentUser();
  const theme=store.get("theme","light");
  return `
  <div class="topbar"><div class="wrap">
    <span>⚡ Emergency line open 24/7 — <a href="tel:+8801700000000"><b>+880 1700-000000</b></a></span>
    <span>Use code <b>VOLTFIX20</b> for 20% off your first booking</span>
  </div></div>
  <header class="site"><div class="wrap nav">
    <a class="logo" href="index.html"><span class="bolt"><svg viewBox="0 0 100 100"><path d="M56 4 L20 56 H43 L37 96 L80 38 H55 Z" fill="#FFD400"/></svg></span>Volt<em>Fix</em>&nbsp;Electric</a>
    <nav id="mainNav">${NAV.map(n=>`<a href="${n[0]}" class="${active===n[0]?"active":""}">${n[1]}</a>`).join("")}</nav>
    <div class="nav-actions">
      <button class="icon-btn" id="themeBtn" title="Toggle dark / light theme" aria-label="Toggle theme">${theme==="dark"?"☀️":"🌙"}</button>
      ${u?`<a class="btn small ghost" href="dashboard.html">👤 ${esc(u.name.split(" ")[0])}</a>`:`<a class="btn small ghost" href="login.html">Log in</a>`}
      <a class="btn small" href="booking.html">Book now</a>
      <button class="icon-btn burger" id="burger" aria-label="Menu">☰</button>
    </div>
  </div></header>
  ${main}
  <footer class="site"><div class="wrap">
    <div class="cols">
      <div>
        <a class="logo" href="index.html" style="color:#fff"><span class="bolt"><svg viewBox="0 0 100 100"><path d="M56 4 L20 56 H43 L37 96 L80 38 H55 Z" fill="#FFD400"/></svg></span>Volt<em>Fix</em>&nbsp;Electric</a>
        <p style="margin-top:14px">Verified, licensed electricians across Dhaka — flat pricing, 90-minute emergency arrival and a 180-day workmanship warranty on every job.</p>
        <form class="news-form" id="newsForm"><input type="email" id="newsEmail" placeholder="Email for safety tips" aria-label="Email for newsletter"><button class="btn small" type="submit">Join</button></form>
      </div>
      <div><h4>Popular services</h4><ul>
        ${SERVICES.slice(0,6).map(s=>`<li><a href="service.html?id=${s.id}">${esc(s.name)}</a></li>`).join("")}
      </ul></div>
      <div><h4>Company</h4><ul>
        <li><a href="about.html">About us</a></li><li><a href="electricians.html">Our electricians</a></li>
        <li><a href="plans.html">Care plans</a></li><li><a href="areas.html">Service areas</a></li>
        <li><a href="blog.html">The Circuit Journal</a></li><li><a href="faq.html">FAQ</a></li>
      </ul></div>
      <div><h4>Contact</h4><ul>
        <li>📍 House 12, Road 5, Mirpur 10, Dhaka 1216</li>
        <li>📞 <a href="tel:+8801700000000">+880 1700-000000</a> (24/7)</li>
        <li>💬 <a href="https://wa.me/8801700000000" target="_blank" rel="noopener">WhatsApp us</a></li>
        <li>✉️ <a href="mailto:hello@voltfix.example.com">hello@voltfix.example.com</a></li>
        <li>🕐 Office: Sat–Thu, 8 AM – 10 PM</li>
      </ul></div>
    </div>
    <div class="bottom"><span>© ${new Date().getFullYear()} VoltFix Electric, Dhaka. All rights reserved.</span><span>Licensed electricians · 180-day warranty · Flat ৳ pricing</span></div>
  </div></footer>`;
}
function mount(active,main,after){
  document.getElementById("app").innerHTML=layout(active,main);
  $("#themeBtn").onclick=()=>{
    const next=store.get("theme","light")==="dark"?"light":"dark";
    store.set("theme",next);document.documentElement.dataset.theme=next;
    $("#themeBtn").textContent=next==="dark"?"☀️":"🌙";
    toast(next==="dark"?"Dark theme on — easy on the eyes during load-shedding.":"Light theme on.");
  };
  $("#burger").onclick=()=>$("#mainNav").classList.toggle("open");
  $("#newsForm").onsubmit=e=>{
    e.preventDefault();
    const em=$("#newsEmail").value.trim();
    if(!validEmail(em)){toast("Please enter a valid email address.","err");return}
    const list=store.get("newsletter",[]);
    if(list.includes(em)){toast("You are already subscribed — thank you!");return}
    list.push(em);store.set("newsletter",list);
    $("#newsEmail").value="";
    toast("Subscribed! One practical safety tip every month, no spam.","ok");
  };
  if(after)after();
  window.scrollTo(0,0);
}
function pageHero(crumb,title,sub){
  return `<section class="page-hero"><div class="wrap">
    <div class="crumbs"><a href="index.html">Home</a> ${crumb}</div>
    <h1>${title}</h1><p>${sub}</p></div></section>`;
}
function toggleFav(id,btn){
  let f=favs();
  if(f.includes(id)){f=f.filter(x=>x!==id);toast("Removed from favourites.")}
  else{f.push(id);toast("Saved to favourites ❤️","ok")}
  store.set("favs",f);
  if(btn){btn.classList.toggle("on",f.includes(id));btn.textContent=f.includes(id)?"❤️":"🤍"}
}
function svcCard(s){
  const on=favs().includes(s.id);
  return `<article class="card">
    <div class="thumb"><a href="service.html?id=${s.id}"><img src="${s.img}" alt="${esc(s.name)}" loading="lazy"></a>
    <button class="fav-btn ${on?"on":""}" data-fav="${s.id}" title="Save to favourites" aria-label="Save ${esc(s.name)} to favourites">${on?"❤️":"🤍"}</button></div>
    <div class="body">
      <div><span class="badge">${esc(s.cat)}</span> <span class="badge light">${esc(s.tag)}</span></div>
      <h3><a href="service.html?id=${s.id}">${esc(s.name)}</a></h3>
      <div>${stars(s.rating)} <b>${s.rating}</b> <span class="muted">(${s.jobs.toLocaleString("en-IN")} jobs)</span></div>
      <p class="muted small">${esc(s.desc.slice(0,110))}…</p>
      <div class="foot"><div class="price"><span class="from">From</span> ${tk(s.price)} <span class="old">${tk(s.old)}</span></div>
      <a class="btn small" href="booking.html?service=${s.id}">Book</a></div>
    </div></article>`;
}
function bindFavs(scope){
  $$("[data-fav]",scope).forEach(b=>b.onclick=e=>{e.preventDefault();toggleFav(b.dataset.fav,b)});
}
function elecCard(p){
  const on=favElec().includes(p.id);
  return `<article class="card">
    <div class="thumb"><img src="${p.img}" alt="${esc(p.name)}, VoltFix electrician" loading="lazy">
    <button class="fav-btn ${on?"on":""}" data-favp="${p.id}" title="Save electrician" aria-label="Save ${esc(p.name)}">${on?"❤️":"🤍"}</button></div>
    <div class="body">
      <div><span class="badge">${esc(p.spec)}</span></div>
      <h3>${esc(p.name)}</h3>
      <div>${stars(p.rating)} <b>${p.rating}</b> <span class="muted">(${p.jobs.toLocaleString("en-IN")} jobs)</span></div>
      <div class="meta-row"><span>📍 ${esc(p.area)}</span><span>🧰 ${p.years} yrs experience</span><span>🗣️ ${esc(p.langs)}</span></div>
      <p class="muted small">${esc(p.bio)}</p>
      <div class="chips">${p.certs.map(c=>`<span class="badge light">${esc(c)}</span>`).join("")}</div>
      <div class="foot"><span class="muted small">Request by name</span>
      <a class="btn small" href="booking.html?electrician=${p.id}">Book ${esc(p.name.split(" ").slice(-1)[0])}</a></div>
    </div></article>`;
}
function bindFavElec(scope){
  $$("[data-favp]",scope).forEach(b=>b.onclick=()=>{
    let f=favElec();
    if(f.includes(b.dataset.favp)){f=f.filter(x=>x!==b.dataset.favp);toast("Removed from saved electricians.")}
    else{f.push(b.dataset.favp);toast("Electrician saved ❤️","ok")}
    store.set("fav_elec",f);
    b.classList.toggle("on",f.includes(b.dataset.favp));
    b.textContent=f.includes(b.dataset.favp)?"❤️":"🤍";
  });
}
function reviewCard(r){
  const initials=r[0].split(" ").map(w=>w[0]).slice(0,2).join("");
  return `<article class="review">${stars(r[2])}<p>“${esc(r[3])}”</p>
  <div class="who"><span class="avatar">${esc(initials)}</span><span><b>${esc(r[0])}</b><br><span class="muted small">${esc(r[1])} · Verified booking</span></span></div></article>`;
}
function ctaBand(){
  return `<section class="sec" style="padding-top:0"><div class="wrap"><div class="cta-band">
    <div><h2>Power problem right now?</h2><p>Emergency electricians reach most of Dhaka within 90 minutes — flat price agreed before we start.</p></div>
    <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn dark" href="booking.html?service=emergency-fault">⚡ Book emergency</a>
    <a class="btn ghost" href="tel:+8801700000000" style="border-color:#141518;color:#141518">📞 +880 1700-000000</a></div>
  </div></div></section>`;
}

/* ---------------- home ---------------- */
function pageHome(){
  const featured=[SERVICES[0],SERVICES[3],SERVICES[8],SERVICES[5],SERVICES[16],SERVICES[2]];
  mount("index.html",`
  <section class="hero"><div class="wrap">
    <div>
      <span class="eyebrow">⚡ Dhaka's electricians, on call 24/7</span>
      <h1>Power out?<br>We bring the <span class="hl">light back.</span></h1>
      <p class="lead">Licensed electricians with flat ৳ pricing, 90-minute emergency arrival and a 180-day workmanship warranty — across 20 Dhaka neighbourhoods.</p>
      <form class="hero-search" id="heroSearch">
        <input id="heroQ" type="search" placeholder="Try “MCB”, “ceiling fan”, “IPS”…" aria-label="Search services">
        <button class="btn" type="submit">Search</button>
      </form>
      <div class="hero-tags"><span>Popular:</span>
        <a href="service.html?id=emergency-fault">Emergency fault</a>
        <a href="service.html?id=ceiling-fan">Ceiling fan</a>
        <a href="service.html?id=ips-install">IPS install</a>
        <a href="service.html?id=db-board">DB board</a>
      </div>
    </div>
    <div class="hero-media">
      <img src="images/hero.jpg" alt="VoltFix electrician working on an electrical panel">
      <div class="hero-card"><span class="live-dot"></span>
        <span><span class="big">38</span><br><span class="lbl">Electricians on duty now</span></span>
        <span style="border-left:1px solid #e2e2da;padding-left:14px"><span class="big">90<span style="font-size:1rem"> min</span></span><br><span class="lbl">Emergency arrival</span></span>
      </div>
    </div>
  </div></section>
  <section class="stats-band"><div class="wrap">
    <div><div class="num">42,000+</div><div class="lbl">Jobs completed</div></div>
    <div><div class="num">4.9 ★</div><div class="lbl">Average rating</div></div>
    <div><div class="num">20</div><div class="lbl">Neighbourhoods covered</div></div>
    <div><div class="num">180 days</div><div class="lbl">Workmanship warranty</div></div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-head"><span class="eyebrow">Most booked</span><h2>Services Dhaka calls us for</h2>
    <p>Flat prices, genuine parts and a warranty in writing. Every service below can be booked in under two minutes.</p></div>
    <div class="grid c3" id="featGrid">${featured.map(svcCard).join("")}</div>
    <p class="center" style="margin-top:30px"><a class="btn dark" href="services.html">See all 20 services →</a></p>
  </div></section>

  <section class="sec" style="padding-top:0"><div class="wrap">
    <div class="sec-head center"><span class="eyebrow">How it works</span><h2>Fixed in four steps</h2></div>
    <div class="steps">
      <div class="step"><div class="n">01</div><h3>Book in 2 minutes</h3><p>Pick a service, choose a time slot and tell us the address. The flat price is shown before you confirm.</p></div>
      <div class="step"><div class="n">02</div><h3>Meet your electrician</h3><p>We assign a licensed, NID-verified electrician near you — or request a favourite by name.</p></div>
      <div class="step"><div class="n">03</div><h3>Work tested live</h3><p>Repairs are load-tested in front of you, circuits labelled, and the area left clean.</p></div>
      <div class="step"><div class="n">04</div><h3>Pay after, warranty on</h3><p>Pay by bKash, Nagad, card or cash only when you are satisfied. 180-day warranty starts immediately.</p></div>
    </div>
  </div></section>

  <section class="sec" style="padding-top:0"><div class="wrap">
    <div class="sec-head"><span class="eyebrow">The team</span><h2>Electricians you can request by name</h2>
    <p>Licensed, background-checked and rated after every job. Tap a profile to book that exact person.</p></div>
    <div class="grid c4" id="elecGrid">${ELECTRICIANS.slice(0,4).map(elecCard).join("")}</div>
    <p class="center" style="margin-top:30px"><a class="btn ghost" href="electricians.html">Meet all 10 electricians →</a></p>
  </div></section>

  <section class="sec" style="padding-top:0"><div class="wrap">
    <div class="sec-head center"><span class="eyebrow">Care plans</span><h2>Never think about wiring again</h2>
    <p>Scheduled inspections, priority emergency response and labour discounts from ${tk(799)}/month.</p></div>
    <div class="grid c3">${PLANS.map(p=>`
      <article class="card plan ${p.pop?"pop":""}">${p.pop?'<span class="pop-tag">Most popular</span>':""}
        <div class="body" style="padding-top:${p.pop?"30px":"18px"}">
          <span class="badge">${esc(p.tag)}</span><h3>${esc(p.name)}</h3>
          <div class="price">${tk(p.monthly)}<span class="from"> /month</span></div>
          <ul class="check-list">${p.features.slice(0,4).map(f=>`<li>${esc(f)}</li>`).join("")}</ul>
          <div class="foot"><a class="btn small block" href="plans.html">See plan details</a></div>
        </div></article>`).join("")}
    </div>
  </div></section>

  <section class="sec" style="padding-top:0"><div class="wrap">
    <div class="sec-head"><span class="eyebrow">Customer reviews</span><h2>Dhaka homes, powered safely</h2></div>
    <div class="grid c3">${REVIEW_POOL.slice(0,6).map(reviewCard).join("")}</div>
  </div></section>

  <section class="sec" style="padding-top:0"><div class="wrap">
    <div class="split">
      <div>
        <span class="eyebrow">Coverage</span>
        <h2 style="font-size:2rem;margin:14px 0 10px">20 neighbourhoods, one call away</h2>
        <p class="muted" style="margin-bottom:18px">Emergency teams stationed in Mirpur, Dhanmondi, Uttara and Motijheel keep arrival times short across the city.</p>
        <div class="chips">${AREAS.map(a=>`<a class="chip" href="areas.html">${esc(a.name)}</a>`).join("")}</div>
      </div>
      <div class="panel">
        <h3 style="margin-bottom:12px">Quick answers</h3>
        ${FAQS.slice(0,3).map(f=>`<div class="faq-item"><button class="faq-q" type="button">${esc(f[0])}<span class="chev">▾</span></button><div class="faq-a">${esc(f[1])}</div></div>`).join("")}
        <a class="btn small ghost" href="faq.html" style="margin-top:8px">All questions →</a>
      </div>
    </div>
  </div></section>
  ${ctaBand()}`,()=>{
    bindFavs();bindFavElec();
    $("#heroSearch").onsubmit=e=>{
      e.preventDefault();
      const q=$("#heroQ").value.trim();
      location.href="services.html"+(q?"?q="+encodeURIComponent(q):"");
    };
    $$(".faq-q").forEach(b=>b.onclick=()=>b.parentElement.classList.toggle("open"));
  });
}

/* ---------------- services ---------------- */
function pageServices(){
  mount("services.html",`
  ${pageHero("/ Services","Electrical services","20 flat-priced services, from a ৳599 light fitting to a full commercial fit-out. Search, filter and book in minutes.")}
  <section class="sec"><div class="wrap">
    <div class="toolbar">
      <div class="grow"><input class="input" id="q" type="search" placeholder="🔍 Search services — try “fan”, “breaker”, “IPS”…" value="${esc(qs.get("q")||"")}"></div>
      <select class="input" id="sort" style="width:auto" aria-label="Sort services">
        <option value="popular">Sort: Most booked</option>
        <option value="price-asc">Price: Low to high</option>
        <option value="price-desc">Price: High to low</option>
        <option value="rating">Highest rated</option>
      </select>
      <div class="toggle-view" role="group" aria-label="View mode">
        <button id="viewGrid" class="on" type="button">▦ Grid</button>
        <button id="viewList" type="button">☰ List</button>
      </div>
    </div>
    <div class="chips" id="catChips" style="margin-bottom:24px">
      <button class="chip on" data-cat="All" type="button">All services</button>
      ${CATS.map(c=>`<button class="chip" data-cat="${esc(c)}" type="button">${esc(c)}</button>`).join("")}
      <button class="chip" data-cat="__fav" type="button">❤️ My favourites</button>
    </div>
    <p class="muted small" id="countLine" style="margin-bottom:16px"></p>
    <div class="grid c3" id="svcGrid"></div>
  </div></section>
  ${ctaBand()}`,()=>{
    let cat="All",view="grid";
    const render=()=>{
      const q=$("#q").value.trim().toLowerCase();
      let list=SERVICES.filter(s=>{
        if(cat==="__fav"&&!favs().includes(s.id))return false;
        if(cat!=="All"&&cat!=="__fav"&&s.cat!==cat)return false;
        if(q&&!(s.name+" "+s.cat+" "+s.desc).toLowerCase().includes(q))return false;
        return true;
      });
      const sort=$("#sort").value;
      if(sort==="price-asc")list.sort((a,b)=>a.price-b.price);
      else if(sort==="price-desc")list.sort((a,b)=>b.price-a.price);
      else if(sort==="rating")list.sort((a,b)=>b.rating-a.rating);
      else list.sort((a,b)=>b.jobs-a.jobs);
      $("#countLine").textContent=list.length+" of "+SERVICES.length+" services shown";
      const grid=$("#svcGrid");
      grid.className="grid "+(view==="grid"?"c3":"c2 list-view");
      grid.innerHTML=list.length?list.map(svcCard).join(""):
        `<div class="empty" style="grid-column:1/-1"><div class="big">🔌</div><h3>No services match</h3><p>Try a different search word or category — or call us, we probably do it anyway.</p><p style="margin-top:14px"><button class="btn small" id="resetFilters" type="button">Reset filters</button></p></div>`;
      bindFavs(grid);
      const rf=$("#resetFilters");
      if(rf)rf.onclick=()=>{$("#q").value="";cat="All";$$("#catChips .chip").forEach(c=>c.classList.toggle("on",c.dataset.cat==="All"));render()};
    };
    $("#q").oninput=render; $("#sort").onchange=render;
    $$("#catChips .chip").forEach(c=>c.onclick=()=>{
      cat=c.dataset.cat;
      $$("#catChips .chip").forEach(x=>x.classList.toggle("on",x===c));
      render();
    });
    $("#viewGrid").onclick=()=>{view="grid";$("#viewGrid").classList.add("on");$("#viewList").classList.remove("on");render()};
    $("#viewList").onclick=()=>{view="list";$("#viewList").classList.add("on");$("#viewGrid").classList.remove("on");render()};
    render();
  });
}

/* ---------------- service detail ---------------- */
function pageService(){
  const s=SERVICES.find(x=>x.id===qs.get("id"))||SERVICES[0];
  document.title=s.name+" — VoltFix Electric";
  const related=SERVICES.filter(x=>x.cat===s.cat&&x.id!==s.id).concat(SERVICES.filter(x=>x.cat!==s.cat)).slice(0,3);
  const on=favs().includes(s.id);
  mount("services.html",`
  ${pageHero('/ <a href="services.html">Services</a> / '+esc(s.name),esc(s.name),esc(s.tag)+" · "+esc(s.dur)+" · 180-day workmanship warranty")}
  <section class="sec"><div class="wrap"><div class="split">
    <div>
      <img src="${s.img}" alt="${esc(s.name)}" style="width:100%;height:400px;object-fit:cover;border-radius:16px;border:3px solid var(--yellow)">
      <h2 style="font-size:1.6rem;margin:28px 0 12px">About this service</h2>
      <p>${esc(s.desc)}</p>
      <h2 style="font-size:1.6rem;margin:28px 0 12px">What's included</h2>
      <ul class="check-list">${s.inc.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>
      <h2 style="font-size:1.6rem;margin:32px 0 16px">Recent reviews</h2>
      <div class="grid" style="gap:16px">${reviewsFor(s).map(reviewCard).join("")}</div>
    </div>
    <aside class="panel sticky">
      <span class="badge">${esc(s.cat)}</span>
      <div class="price" style="font-size:2.1rem;margin:12px 0 2px">${tk(s.price)} <span class="old">${tk(s.old)}</span></div>
      <p class="muted small">Flat price — visit, labour and minor parts up to ৳300 included. Pay after the job.</p>
      <div style="margin:16px 0">${stars(s.rating)} <b>${s.rating}</b> <span class="muted">· ${s.jobs.toLocaleString("en-IN")} jobs done</span></div>
      <dl class="kv" style="margin-bottom:20px">
        <dt>Duration</dt><dd>${esc(s.dur)}</dd>
        <dt>Arrival</dt><dd>${s.cat==="Emergency"?"Within 90 minutes":"Same-day slots available"}</dd>
        <dt>Warranty</dt><dd>180-day workmanship</dd>
        <dt>Payment</dt><dd>bKash · Nagad · Card · Cash</dd>
      </dl>
      <a class="btn block" href="booking.html?service=${s.id}">⚡ Book this service</a>
      <button class="btn ghost block" id="favBtn" type="button" style="margin-top:10px">${on?"❤️ Saved to favourites":"🤍 Save to favourites"}</button>
      <button class="btn ghost block" id="shareBtn" type="button" style="margin-top:10px">🔗 Copy service link</button>
      <p class="muted small center" style="margin-top:14px">Questions? <a href="tel:+8801700000000" style="font-weight:800">+880 1700-000000</a></p>
    </aside>
  </div>
  <h2 style="font-size:1.7rem;margin:52px 0 20px">You may also need</h2>
  <div class="grid c3" id="relGrid">${related.map(svcCard).join("")}</div>
  </div></section>
  ${ctaBand()}`,()=>{
    bindFavs($("#relGrid"));
    $("#favBtn").onclick=e=>{
      toggleFav(s.id,null);
      e.target.textContent=favs().includes(s.id)?"❤️ Saved to favourites":"🤍 Save to favourites";
    };
    $("#shareBtn").onclick=async()=>{
      try{await navigator.clipboard.writeText(location.href);toast("Service link copied — share it anywhere.","ok")}
      catch(e){toast("Copy this link: "+location.href)}
    };
  });
}

/* ---------------- electricians ---------------- */
function pageElectricians(){
  mount("electricians.html",`
  ${pageHero("/ Electricians","Meet your electricians","Licensed, NID-verified and rated after every job. Request any of them by name when you book.")}
  <section class="sec"><div class="wrap">
    <div class="toolbar">
      <div class="grow"><input class="input" id="q" type="search" placeholder="🔍 Search by name, specialty or area…"></div>
      <select class="input" id="specFilter" style="width:auto" aria-label="Filter by specialty">
        <option value="">All specialties</option>
        ${[...new Set(ELECTRICIANS.map(p=>p.spec))].map(sp=>`<option>${esc(sp)}</option>`).join("")}
      </select>
      <select class="input" id="sort" style="width:auto" aria-label="Sort electricians">
        <option value="rating">Sort: Highest rated</option>
        <option value="jobs">Most jobs</option>
        <option value="years">Most experienced</option>
        <option value="name">Name A–Z</option>
      </select>
    </div>
    <p class="muted small" id="countLine" style="margin-bottom:16px"></p>
    <div class="grid c3" id="elecGrid"></div>
  </div></section>
  ${ctaBand()}`,()=>{
    const render=()=>{
      const q=$("#q").value.trim().toLowerCase(),spec=$("#specFilter").value;
      let list=ELECTRICIANS.filter(p=>
        (!spec||p.spec===spec)&&
        (!q||(p.name+" "+p.spec+" "+p.area).toLowerCase().includes(q)));
      const sort=$("#sort").value;
      if(sort==="jobs")list.sort((a,b)=>b.jobs-a.jobs);
      else if(sort==="years")list.sort((a,b)=>b.years-a.years);
      else if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name));
      else list.sort((a,b)=>b.rating-a.rating);
      $("#countLine").textContent=list.length+" of "+ELECTRICIANS.length+" electricians shown";
      const grid=$("#elecGrid");
      grid.innerHTML=list.length?list.map(elecCard).join(""):
        `<div class="empty" style="grid-column:1/-1"><div class="big">🧑‍🔧</div><h3>No electrician matches</h3><p>Try another specialty or area — or book any service and we will assign the best match.</p></div>`;
      bindFavElec(grid);
    };
    $("#q").oninput=render;$("#specFilter").onchange=render;$("#sort").onchange=render;
    render();
  });
}

/* ---------------- booking wizard ---------------- */
function defaultDraft(){
  const u=currentUser();
  return {serviceId:qs.get("service")||"",electricianId:qs.get("electrician")||"",
    urgency:"standard",date:"",slot:"",addons:{},
    name:u?u.name:"",phone:u?u.phone:"",email:u?u.email:"",area:"",address:"",notes:""};
}
function bookingTotals(b){
  const svc=SERVICES.find(s=>s.id===b.serviceId);
  let subtotal=svc?svc.price:0;
  const lines=[];
  if(svc)lines.push([svc.name,svc.price]);
  if(b.urgency==="emergency"){lines.push(["Emergency priority (90-min arrival)",499]);subtotal+=499}
  ADDONS.forEach(a=>{
    const q=b.addons[a.id]||0;
    if(q>0){lines.push([a.name+(q>1?" × "+q:""),a.price*q]);subtotal+=a.price*q}
  });
  const visitFee=subtotal>=1999?0:149;
  if(visitFee)lines.push(["Visit fee (free over ৳1,999)",visitFee]);
  return {lines,subtotal,visitFee,total:subtotal+visitFee};
}
function summaryHtml(b,promoCode){
  const t=bookingTotals(b);
  let discount=0,promoLine="";
  if(promoCode&&PROMOS[promoCode]){
    const p=PROMOS[promoCode];
    if(p.pct)discount=Math.round(t.total*p.pct/100);
    else if(p.flat&&t.total>=(p.min||0))discount=p.flat;
    if(discount)promoLine=`<div class="sum-row"><span>Promo ${esc(promoCode)}</span><span class="neg">−${tk(discount)}</span></div>`;
  }
  return `<h3 style="margin-bottom:14px">Price summary</h3>
    ${t.lines.length?t.lines.map(l=>`<div class="sum-row"><span>${esc(l[0])}</span><span>${tk(l[1])}</span></div>`).join(""):'<p class="muted">Choose a service to see pricing.</p>'}
    ${promoLine}
    <div class="sum-row total"><span>Total to pay after job</span><span>${tk(t.total-discount)}</span></div>
    <p class="muted small" style="margin-top:10px">No advance payment. Pay by bKash, Nagad, card or cash once the work is tested in front of you.</p>`;
}
function pageBooking(){
  let b=Object.assign(defaultDraft(),store.get("booking_draft",{}));
  if(qs.get("service"))b.serviceId=qs.get("service");
  if(qs.get("electrician"))b.electricianId=qs.get("electrician");
  let step=1;
  const save=()=>store.set("booking_draft",b);
  mount("booking.html",`
  ${pageHero("/ Booking","Book an electrician","Four quick steps. Flat price shown live, no advance payment, free rescheduling up to 2 hours before.")}
  <section class="sec"><div class="wrap">
    <div class="wiz-steps" id="wizSteps"></div>
    <div class="split">
      <div class="panel" id="wizPanel"></div>
      <aside class="panel dark sticky" id="wizSummary"></aside>
    </div>
  </div></section>`,()=>{
    const stepNames=["Service & urgency","Date & time","Add-ons","Your details"];
    const renderSteps=()=>{
      $("#wizSteps").innerHTML=stepNames.map((n,i)=>
        `<div class="ws ${step===i+1?"on":step>i+1?"done":""}">${step>i+1?"✓":i+1}. ${n}</div>`).join("");
      $("#wizSummary").innerHTML=summaryHtml(b);
    };
    const nav=(backLabel,nextLabel)=>`
      <div class="wiz-nav">
        ${step>1?`<button class="btn ghost" id="wizBack" type="button">← ${backLabel}</button>`:"<span></span>"}
        <button class="btn" id="wizNext" type="button">${nextLabel} →</button>
      </div>`;
    const bindNav=(validate)=>{
      const back=$("#wizBack"); if(back)back.onclick=()=>{step--;render()};
      $("#wizNext").onclick=()=>{if(validate()){save();step++;render()}};
    };
    function render(){
      renderSteps();
      const panel=$("#wizPanel");
      if(step===1){
        const elec=ELECTRICIANS.find(p=>p.id===b.electricianId);
        panel.innerHTML=`
          <h3 style="margin-bottom:6px">What do you need fixed?</h3>
          ${elec?`<p class="muted small" style="margin-bottom:12px">👤 Requested electrician: <b>${esc(elec.name)}</b> (${esc(elec.spec)}) <button class="chip" id="clearElec" type="button" style="margin-left:6px">Change</button></p>`:""}
          <div class="field"><label for="svcSelect">Service</label>
            <select class="input" id="svcSelect">
              <option value="">— Choose a service —</option>
              ${CATS.map(c=>`<optgroup label="${esc(c)}">${SERVICES.filter(s=>s.cat===c).map(s=>`<option value="${s.id}" ${b.serviceId===s.id?"selected":""}>${esc(s.name)} — ${tk(s.price)}</option>`).join("")}</optgroup>`).join("")}
            </select><span class="err">Please choose a service.</span></div>
          <div id="svcPreview"></div>
          <h3 style="margin:22px 0 12px">How urgent is it?</h3>
          <div class="opt-grid" style="grid-template-columns:1fr 1fr">
            <button class="opt ${b.urgency==="standard"?"on":""}" data-urg="standard" type="button">
              <span class="t">🗓️ Standard</span><br><span class="s">Same-day or scheduled slot · no extra fee</span></button>
            <button class="opt ${b.urgency==="emergency"?"on":""}" data-urg="emergency" type="button">
              <span class="t">🚨 Emergency +${tk(499)}</span><br><span class="s">Next electrician dispatched · ~90-min arrival</span></button>
          </div>
          <div class="field" style="margin-top:20px"><label for="elecSelect">Preferred electrician (optional)</label>
            <select class="input" id="elecSelect">
              <option value="">No preference — assign the best match</option>
              ${ELECTRICIANS.map(p=>`<option value="${p.id}" ${b.electricianId===p.id?"selected":""}>${esc(p.name)} — ${esc(p.spec)} (${p.rating}★)</option>`).join("")}
            </select></div>
          ${nav("","Choose date & time")}`;
        const preview=()=>{
          const s=SERVICES.find(x=>x.id===b.serviceId);
          $("#svcPreview").innerHTML=s?`<div style="display:flex;gap:16px;align-items:center;background:var(--surface2);border-radius:12px;padding:14px">
            <img src="${s.img}" alt="" style="width:96px;height:72px;object-fit:cover;border-radius:9px">
            <div><b>${esc(s.name)}</b><br><span class="muted small">${esc(s.dur)} · ${s.rating}★ · ${s.jobs.toLocaleString("en-IN")} jobs</span><br>
            <a href="service.html?id=${s.id}" class="small" style="font-weight:800">View inclusions →</a></div></div>`:"";
        };
        preview();
        $("#svcSelect").onchange=e=>{b.serviceId=e.target.value;save();preview();renderSteps()};
        $("#elecSelect").onchange=e=>{b.electricianId=e.target.value;save()};
        const ce=$("#clearElec"); if(ce)ce.onclick=()=>{b.electricianId="";save();render()};
        $$("[data-urg]").forEach(o=>o.onclick=()=>{b.urgency=o.dataset.urg;save();render()});
        bindNav(()=>fieldErr("",true)&&($("#svcSelect").closest(".field").classList.toggle("invalid",!b.serviceId),!!b.serviceId)||(toast("Please choose a service first.","err"),false));
      }
      else if(step===2){
        const min=todayStr();
        const maxD=new Date();maxD.setDate(maxD.getDate()+14);
        const max=maxD.getFullYear()+"-"+String(maxD.getMonth()+1).padStart(2,"0")+"-"+String(maxD.getDate()).padStart(2,"0");
        if(!b.date)b.date=min;
        panel.innerHTML=`
          <h3 style="margin-bottom:16px">When should we come?</h3>
          <div class="field"><label for="dateInput">Date</label>
            <input class="input" type="date" id="dateInput" min="${min}" max="${max}" value="${esc(b.date)}">
            <span class="hint">Bookings open 14 days ahead. Emergency bookings get the next available slot today.</span>
            <span class="err">Please pick a valid date within the next 14 days.</span></div>
          <h3 style="margin:20px 0 12px">Time slot ${b.date?`<span class="muted small" style="text-transform:none">— ${fmtDate(b.date)}</span>`:""}</h3>
          <div class="slot-grid" id="slotGrid"></div>
          <p class="muted small" style="margin-top:12px">Struck-through slots are fully booked. Your electrician calls 30 minutes before arrival.</p>
          ${nav("Service","Add-ons")}`;
        const renderSlots=()=>{
          $("#slotGrid").innerHTML=SLOTS.map(s=>{
            const full=slotFull(b.date,s);
            return `<button class="slot ${b.slot===s?"on":""} ${full?"full":""}" data-slot="${s}" type="button" ${full?"disabled":""}>${s}</button>`;
          }).join("");
          $$("[data-slot]").forEach(el=>el.onclick=()=>{b.slot=el.dataset.slot;save();renderSlots()});
        };
        renderSlots();
        $("#dateInput").onchange=e=>{
          b.date=e.target.value;
          if(b.slot&&slotFull(b.date,b.slot))b.slot="";
          save();render();
        };
        bindNav(()=>{
          const okDate=b.date&&b.date>=min&&b.date<=max;
          fieldErr("",true);$("#dateInput").closest(".field").classList.toggle("invalid",!okDate);
          if(!okDate){toast("Please pick a valid date.","err");return false}
          if(!b.slot){toast("Please choose a time slot.","err");return false}
          return true;
        });
      }
      else if(step===3){
        panel.innerHTML=`
          <h3 style="margin-bottom:6px">Useful add-ons</h3>
          <p class="muted small" style="margin-bottom:18px">Optional extras done in the same visit — no second call-out fee.</p>
          ${ADDONS.map(a=>{
            const q=b.addons[a.id]||0;
            const isQty=a.id==="extra-point";
            return `<div class="addon">
              <div><b>${esc(a.name)}</b> · <span class="price" style="font-size:1.05rem">${tk(a.price)}</span><br>
              <span class="muted small">${esc(a.desc)}</span></div>
              ${isQty?`<span class="qty"><button type="button" data-dec="${a.id}" aria-label="Decrease">−</button><span>${q}</span><button type="button" data-inc="${a.id}" aria-label="Increase">+</button></span>`
              :`<label class="switch"><input type="checkbox" data-addon="${a.id}" ${q?"checked":""} aria-label="${esc(a.name)}"><span class="track"></span></label>`}
            </div>`;
          }).join("")}
          ${nav("Date & time","Your details")}`;
        $$("[data-addon]").forEach(c=>c.onchange=()=>{b.addons[c.dataset.addon]=c.checked?1:0;save();renderSteps()});
        $$("[data-inc]").forEach(btn=>btn.onclick=()=>{b.addons[btn.dataset.inc]=Math.min(20,(b.addons[btn.dataset.inc]||0)+1);save();render()});
        $$("[data-dec]").forEach(btn=>btn.onclick=()=>{b.addons[btn.dataset.dec]=Math.max(0,(b.addons[btn.dataset.dec]||0)-1);save();render()});
        bindNav(()=>true);
      }
      else{
        panel.innerHTML=`
          <h3 style="margin-bottom:16px">Where are we coming?</h3>
          <div class="grid c2" style="gap:0 16px">
            <div class="field" id="f-name"><label for="in-name">Full name</label>
              <input class="input" id="in-name" value="${esc(b.name)}" placeholder="e.g. Md. Rahim Uddin" autocomplete="name">
              <span class="err">Please enter your name (at least 3 characters).</span></div>
            <div class="field" id="f-phone"><label for="in-phone">Mobile number</label>
              <input class="input" id="in-phone" value="${esc(b.phone)}" placeholder="01XXXXXXXXX" autocomplete="tel">
              <span class="err">Enter a valid Bangladeshi mobile number.</span></div>
          </div>
          <div class="field" id="f-email"><label for="in-email">Email (for confirmation)</label>
            <input class="input" id="in-email" type="email" value="${esc(b.email)}" placeholder="you@example.com" autocomplete="email">
            <span class="err">Enter a valid email address.</span></div>
          <div class="field" id="f-area"><label for="in-area">Area</label>
            <select class="input" id="in-area">
              <option value="">— Choose your neighbourhood —</option>
              ${AREAS.map(a=>`<option ${b.area===a.name?"selected":""}>${esc(a.name)}</option>`).join("")}
              <option ${b.area==="Other (Dhaka)"?"selected":""}>Other (Dhaka)</option>
            </select><span class="err">Please choose your area.</span></div>
          <div class="field" id="f-address"><label for="in-address">Full address</label>
            <textarea class="input" id="in-address" placeholder="House, road, block, landmark — anything that helps us find you fast">${esc(b.address)}</textarea>
            <span class="err">Please enter your full address (at least 10 characters).</span></div>
          <div class="field"><label for="in-notes">Notes for the electrician (optional)</label>
            <textarea class="input" id="in-notes" placeholder="e.g. DB board is beside the kitchen; building guard has the lift key">${esc(b.notes)}</textarea></div>
          ${nav("Add-ons","Review & checkout")}`;
        const grab=()=>{
          b.name=$("#in-name").value.trim();b.phone=$("#in-phone").value.trim();
          b.email=$("#in-email").value.trim();b.area=$("#in-area").value;
          b.address=$("#in-address").value.trim();b.notes=$("#in-notes").value.trim();save();
        };
        $$("#wizPanel input, #wizPanel textarea, #wizPanel select").forEach(el=>el.onchange=grab);
        const back=$("#wizBack"); if(back)back.onclick=()=>{grab();step--;render()};
        $("#wizNext").onclick=()=>{
          grab();
          let ok=true;
          ok=fieldErr("name",b.name.length<3)&&ok;
          ok=fieldErr("phone",!validPhone(b.phone))&&ok;
          ok=fieldErr("email",!validEmail(b.email))&&ok;
          ok=fieldErr("area",!b.area)&&ok;
          ok=fieldErr("address",b.address.length<10)&&ok;
          if(!ok){toast("Please fix the highlighted fields.","err");return}
          location.href="checkout.html";
        };
      }
    }
    render();
  });
}

/* ---------------- checkout ---------------- */
function pageCheckout(){
  const b=store.get("booking_draft",null);
  if(!b||!b.serviceId){
    mount("booking.html",`${pageHero("/ Checkout","Checkout","")}
    <section class="sec"><div class="wrap"><div class="empty"><div class="big">🛒</div>
    <h3>No booking in progress</h3><p>Choose a service first and your checkout will appear here.</p>
    <p style="margin-top:16px"><a class="btn" href="booking.html">Start a booking</a></p></div></div></section>`);
    return;
  }
  const svc=SERVICES.find(s=>s.id===b.serviceId);
  const elec=ELECTRICIANS.find(p=>p.id===b.electricianId);
  let promo=store.get("checkout_promo","");
  let method="bKash";
  mount("booking.html",`
  ${pageHero("/ Checkout","Review & confirm","Check the details, apply a promo code and choose how you will pay after the job. No advance payment.")}
  <section class="sec"><div class="wrap"><div class="split">
    <div>
      <div class="panel" style="margin-bottom:20px">
        <h3 style="margin-bottom:16px">Booking details</h3>
        <dl class="kv">
          <dt>Service</dt><dd><b>${esc(svc?svc.name:"")}</b></dd>
          <dt>Electrician</dt><dd>${elec?esc(elec.name)+" (requested by name)":"Best match assigned by VoltFix"}</dd>
          <dt>Urgency</dt><dd>${b.urgency==="emergency"?"🚨 Emergency — ~90-min arrival":"Standard"}</dd>
          <dt>Date & time</dt><dd>${fmtDate(b.date)} · ${esc(b.slot)}</dd>
          <dt>Name</dt><dd>${esc(b.name)}</dd>
          <dt>Phone</dt><dd>${esc(b.phone)}</dd>
          <dt>Address</dt><dd>${esc(b.address)}, ${esc(b.area)}, Dhaka</dd>
          ${b.notes?`<dt>Notes</dt><dd>${esc(b.notes)}</dd>`:""}
        </dl>
        <a class="btn small ghost" href="booking.html" style="margin-top:18px">✏️ Edit booking</a>
      </div>
      <div class="panel">
        <h3 style="margin-bottom:6px">How will you pay?</h3>
        <p class="muted small" style="margin-bottom:16px">Payment is collected after the work is done and tested. We never ask for card numbers or PINs here.</p>
        <div class="opt-grid" id="payMethods" style="grid-template-columns:1fr 1fr">
          ${[["bKash","📱 bKash","Pay to our merchant number after the job"],
             ["Nagad","📱 Nagad","Pay to our merchant number after the job"],
             ["Card","💳 Card","Electrician carries a POS machine"],
             ["Cash","💵 Cash","Pay the electrician directly"]].map(m=>
            `<button class="opt ${method===m[0]?"on":""}" data-method="${m[0]}" type="button">
              <span class="t">${m[1]}</span><br><span class="s">${m[2]}</span></button>`).join("")}
        </div>
        <label style="display:flex;gap:10px;align-items:flex-start;margin-top:20px;cursor:pointer">
          <input type="checkbox" id="agree" style="margin-top:4px">
          <span class="small">I agree to the flat price above and understand payment is due after the work is completed and tested. Free rescheduling up to 2 hours before the slot.</span>
        </label>
        <button class="btn block" id="confirmBtn" type="button" style="margin-top:18px">⚡ Confirm booking</button>
      </div>
    </div>
    <aside class="panel dark sticky">
      <div id="sumBox"></div>
      <div style="margin-top:20px">
        <label for="promoInput" style="font-weight:700;font-size:.9rem">Promo code</label>
        <div style="display:flex;gap:8px;margin-top:8px">
          <input class="input" id="promoInput" placeholder="VOLTFIX20" value="${esc(promo)}" style="text-transform:uppercase">
          <button class="btn small" id="promoBtn" type="button">Apply</button>
        </div>
        <p class="small" id="promoMsg" style="margin-top:8px;color:#cfd0d6">Try VOLTFIX20 (20% off), FIRSTFIX (15% off) or EIDLIGHT (৳500 off over ৳2,999).</p>
      </div>
    </aside>
  </div></div></section>`,()=>{
    const renderSum=()=>{$("#sumBox").innerHTML=summaryHtml(b,promo)};
    renderSum();
    $$("#payMethods .opt").forEach(o=>o.onclick=()=>{
      method=o.dataset.method;
      $$("#payMethods .opt").forEach(x=>x.classList.toggle("on",x===o));
    });
    $("#promoBtn").onclick=()=>{
      const code=$("#promoInput").value.trim().toUpperCase();
      if(!code){promo="";store.set("checkout_promo","");renderSum();return}
      const p=PROMOS[code];
      if(!p){$("#promoMsg").textContent="That code is not valid. Check the spelling and try again.";toast("Invalid promo code.","err");return}
      if(p.min&&bookingTotals(b).total<p.min){
        $("#promoMsg").textContent=code+" needs a total over "+tk(p.min)+". Your total is "+tk(bookingTotals(b).total)+".";
        toast("Promo minimum not reached.","err");return;
      }
      promo=code;store.set("checkout_promo",code);renderSum();
      $("#promoMsg").textContent="✓ "+code+" applied — "+p.label+".";
      toast("Promo applied: "+p.label,"ok");
    };
    $("#confirmBtn").onclick=()=>{
      if(!$("#agree").checked){toast("Please tick the agreement box to confirm.","err");return}
      const t=bookingTotals(b);
      let discount=0;
      if(promo&&PROMOS[promo]){
        const p=PROMOS[promo];
        discount=p.pct?Math.round(t.total*p.pct/100):(t.total>=(p.min||0)?p.flat:0);
      }
      const u=currentUser();
      const booking={
        ref:uid("VF"),serviceId:b.serviceId,serviceName:svc?svc.name:"",
        electricianId:b.electricianId||"",electricianName:elec?elec.name:"Assigned by VoltFix",
        urgency:b.urgency,date:b.date,slot:b.slot,addons:b.addons,
        name:b.name,phone:b.phone,email:b.email,area:b.area,address:b.address,notes:b.notes,
        paymentMethod:method,promo:promo||"",subtotal:t.total,discount,total:t.total-discount,
        status:"confirmed",rating:0,createdAt:new Date().toISOString(),
        accountEmail:u?u.email:""
      };
      saveBooking(booking);
      store.del("booking_draft");store.del("checkout_promo");
      document.getElementById("app").innerHTML=layout("booking.html",`
      <section class="sec"><div class="wrap"><div class="panel center" style="max-width:640px;margin:0 auto">
        <div class="success-badge">⚡</div>
        <h2 style="font-size:2rem;margin-bottom:10px">Booking confirmed!</h2>
        <p class="muted">Your electrician will call <b>${esc(booking.phone)}</b> 30 minutes before arrival. A confirmation has been noted for <b>${esc(booking.email)}</b>.</p>
        <p style="margin:20px 0"><span class="ref-code">${esc(booking.ref)}</span></p>
        <dl class="kv" style="text-align:left;max-width:440px;margin:0 auto 24px">
          <dt>Service</dt><dd>${esc(booking.serviceName)}</dd>
          <dt>When</dt><dd>${fmtDate(booking.date)} · ${esc(booking.slot)}</dd>
          <dt>Where</dt><dd>${esc(booking.address)}, ${esc(booking.area)}</dd>
          <dt>Pay after job</dt><dd><b>${tk(booking.total)}</b> via ${esc(booking.paymentMethod)}</dd>
        </dl>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <a class="btn" href="dashboard.html">View my bookings</a>
          <a class="btn ghost" href="services.html">Book another service</a>
        </div>
      </div></div></section>`);
      window.scrollTo(0,0);
      toast("Booking "+booking.ref+" confirmed ⚡","ok");
    };
  });
}

/* ---------------- plans + calculator ---------------- */
function pagePlans(){
  mount("plans.html",`
  ${pageHero("/ Care Plans","Electrical care plans","Scheduled inspections, priority emergency response and labour discounts — so small faults never become blackouts.")}
  <section class="sec"><div class="wrap">
    <div class="grid c3" style="margin-top:16px">${PLANS.map(p=>`
      <article class="card plan ${p.pop?"pop":""}">${p.pop?'<span class="pop-tag">Most popular</span>':""}
        <div class="body" style="padding-top:${p.pop?"30px":"18px"}">
          <span class="badge">${esc(p.tag)}</span><h3>${esc(p.name)}</h3>
          <div class="price">${tk(p.monthly)}<span class="from"> /month</span> <span class="old">${tk(Math.round(p.monthly*12*0.85))}/yr billed yearly</span></div>
          <ul class="check-list">${p.features.map(f=>`<li>${esc(f)}</li>`).join("")}</ul>
          <div class="foot"><button class="btn small block" data-plan="${p.id}" type="button">Choose ${esc(p.name)}</button></div>
        </div></article>`).join("")}
    </div>

    <div class="split" style="margin-top:56px">
      <div class="panel">
        <h3 style="margin-bottom:6px">⚡ Plan price calculator</h3>
        <p class="muted small" style="margin-bottom:20px">Estimate your monthly plan from your home size, number of electrical points and visit frequency.</p>
        <div class="field"><label for="calcSize">Home size: <b id="calcSizeVal">1,200</b> sq ft</label>
          <input type="range" id="calcSize" min="400" max="4000" step="100" value="1200"></div>
        <div class="field"><label for="calcPoints">Electrical points (switches, sockets, lights): <b id="calcPointsVal">40</b></label>
          <input type="range" id="calcPoints" min="10" max="150" step="5" value="40"></div>
        <div class="field"><label for="calcFreq">Inspection visits per year</label>
          <select class="input" id="calcFreq">
            <option value="2">2 visits — Essential level</option>
            <option value="4" selected>4 visits — Family level</option>
            <option value="12">12 visits — Business level</option>
          </select></div>
        <label style="display:flex;gap:10px;align-items:center;cursor:pointer;margin-bottom:8px">
          <input type="checkbox" id="calcIps"> <span class="small">Include IPS / generator health checks (+৳299/month)</span></label>
        <label style="display:flex;gap:10px;align-items:center;cursor:pointer">
          <input type="checkbox" id="calcYearly"> <span class="small">Bill yearly and save 15%</span></label>
      </div>
      <aside class="panel dark">
        <h3 style="margin-bottom:14px">Your estimate</h3>
        <div id="calcOut"></div>
        <button class="btn block" id="calcBook" type="button" style="margin-top:18px">Start with a safety inspection</button>
        <p class="muted small" style="margin-top:12px;color:#a9abb4">Every plan starts with a full safety inspection so we know your wiring before we promise response times.</p>
      </aside>
    </div>
  </div></section>
  ${ctaBand()}`,()=>{
    $$("[data-plan]").forEach(btn=>btn.onclick=()=>{
      const p=PLANS.find(x=>x.id===btn.dataset.plan);
      const u=currentUser();
      if(!u){
        store.set("pending_plan",p.id);
        toast("Create a free account or log in to activate "+p.name+".");
        setTimeout(()=>location.href="signup.html",700);
        return;
      }
      store.set("my_plan",{planId:p.id,planName:p.name,monthly:p.monthly,since:todayStr(),email:u.email});
      toast(p.name+" activated for "+u.name+" — welcome aboard ⚡","ok");
      setTimeout(()=>location.href="dashboard.html",800);
    });
    const calc=()=>{
      const size=+$("#calcSize").value,points=+$("#calcPoints").value,freq=+$("#calcFreq").value;
      $("#calcSizeVal").textContent=size.toLocaleString("en-IN");
      $("#calcPointsVal").textContent=points;
      const base=399+Math.round(size*0.18)+points*6;
      const freqMult=freq===2?1:freq===4?1.45:2.6;
      let monthly=Math.round(base*freqMult/10)*10-1;
      const ips=$("#calcIps").checked?299:0;
      monthly+=ips;
      const yearly=$("#calcYearly").checked;
      const shown=yearly?Math.round(monthly*0.85):monthly;
      const rec=monthly<1100?PLANS[0]:monthly<2600?PLANS[1]:PLANS[2];
      $("#calcOut").innerHTML=`
        <div class="sum-row"><span>Home size component</span><span>${tk(Math.round(size*0.18))}</span></div>
        <div class="sum-row"><span>${points} electrical points</span><span>${tk(points*6)}</span></div>
        <div class="sum-row"><span>${freq} inspection visits / year</span><span>× ${freqMult}</span></div>
        ${ips?`<div class="sum-row"><span>IPS / generator checks</span><span>${tk(ips)}</span></div>`:""}
        ${yearly?`<div class="sum-row"><span>Yearly billing saving</span><span class="neg">−15%</span></div>`:""}
        <div class="sum-row total"><span>Estimated monthly</span><span>${tk(shown)}</span></div>
        <p style="margin-top:12px">Closest plan: <b style="color:var(--yellow)">${esc(rec.name)}</b> at ${tk(rec.monthly)}/month.</p>`;
    };
    ["calcSize","calcPoints","calcFreq","calcIps","calcYearly"].forEach(id=>{
      $("#"+id).addEventListener("input",calc);$("#"+id).addEventListener("change",calc);
    });
    calc();
    $("#calcBook").onclick=()=>location.href="booking.html?service=safety-inspection";
  });
}

/* ---------------- areas ---------------- */
function pageAreas(){
  mount("areas.html",`
  ${pageHero("/ Areas","Where we work","20 Dhaka neighbourhoods with stationed emergency teams. Check your area or join the waitlist for new coverage.")}
  <section class="sec"><div class="wrap">
    <div class="panel" style="margin-bottom:34px">
      <h3 style="margin-bottom:6px">📍 Coverage checker</h3>
      <p class="muted small" style="margin-bottom:16px">Type your neighbourhood to see emergency arrival time and today's availability.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <input class="input" id="areaQ" list="areaList" placeholder="e.g. Mirpur, Uttara, Wari…" style="flex:1;min-width:220px">
        <datalist id="areaList">${AREAS.map(a=>`<option value="${esc(a.name)}">`).join("")}</datalist>
        <button class="btn" id="areaCheck" type="button">Check coverage</button>
      </div>
      <div id="areaResult" style="margin-top:16px"></div>
    </div>
    <div class="area-grid">${AREAS.map(a=>`
      <div class="area"><h3>${esc(a.name)}</h3>
        <div class="eta">⚡ Emergency ~${a.eta} min</div>
        <p class="muted small">Same-day slots · ${3+(a.name.length%6)} electricians based here</p>
        <a class="small" style="font-weight:800" href="booking.html">Book in ${esc(a.name)} →</a></div>`).join("")}
    </div>
    <div class="split" style="margin-top:48px">
      <div>
        <span class="eyebrow">Expanding</span>
        <h2 style="font-size:1.9rem;margin:14px 0 10px">Not covered yet?</h2>
        <p class="muted">We add neighbourhoods by demand. Join the waitlist and we will message you the week your area goes live — waitlist members get 20% off their first booking.</p>
      </div>
      <form class="panel" id="waitForm" novalidate>
        <div class="field" id="f-wname"><label for="w-name">Your name</label>
          <input class="input" id="w-name" placeholder="Full name"><span class="err">Please enter your name.</span></div>
        <div class="field" id="f-wphone"><label for="w-phone">Mobile number</label>
          <input class="input" id="w-phone" placeholder="01XXXXXXXXX"><span class="err">Enter a valid Bangladeshi mobile number.</span></div>
        <div class="field" id="f-warea"><label for="w-area">Your neighbourhood</label>
          <input class="input" id="w-area" placeholder="e.g. Keraniganj, Savar, Tongi"><span class="err">Please enter your neighbourhood.</span></div>
        <button class="btn block" type="submit">Join the waitlist</button>
      </form>
    </div>
  </div></section>
  ${ctaBand()}`,()=>{
    const check=()=>{
      const q=$("#areaQ").value.trim().toLowerCase();
      const box=$("#areaResult");
      if(!q){box.innerHTML='<p class="muted">Type a neighbourhood above to check.</p>';return}
      const hit=AREAS.find(a=>a.name.toLowerCase()===q)||AREAS.find(a=>a.name.toLowerCase().includes(q));
      if(hit){
        box.innerHTML=`<div style="background:#e3f6ec;border:1px solid var(--ok);border-radius:12px;padding:16px 18px;color:#0b5c34">
          <b>✓ Yes — we cover ${esc(hit.name)}.</b> Emergency arrival averages ${hit.eta} minutes, and same-day standard slots are open today.
          <a href="booking.html" style="font-weight:800;text-decoration:underline">Book now →</a></div>`;
      }else{
        box.innerHTML=`<div style="background:#fff4d6;border:1px solid var(--yellow-d);border-radius:12px;padding:16px 18px;color:#6b5200">
          <b>Not yet in “${esc($("#areaQ").value.trim())}”.</b> Join the waitlist below and we will notify you first — plus 20% off your first booking.</div>`;
        $("#w-area").value=$("#areaQ").value.trim();
      }
    };
    $("#areaCheck").onclick=check;
    $("#areaQ").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();check()}});
    $("#waitForm").onsubmit=e=>{
      e.preventDefault();
      const name=$("#w-name").value.trim(),phone=$("#w-phone").value.trim(),area=$("#w-area").value.trim();
      let ok=true;
      ok=fieldErr("wname",name.length<3)&&ok;
      ok=fieldErr("wphone",!validPhone(phone))&&ok;
      ok=fieldErr("warea",area.length<2)&&ok;
      if(!ok){toast("Please fix the highlighted fields.","err");return}
      const list=store.get("waitlist",[]);
      list.push({name,phone,area,at:new Date().toISOString()});
      store.set("waitlist",list);
      e.target.reset();
      toast("You are on the waitlist for "+area+" — we will message "+phone+" when we launch there.","ok");
    };
  });
}

/* ---------------- blog ---------------- */
function pageBlog(){
  mount("blog.html",`
  ${pageHero("/ Journal","The Circuit Journal","Practical guides from our electricians: safety, load-shedding backup, bills and lighting — written for Dhaka homes.")}
  <section class="sec"><div class="wrap">
    <div class="grid c2">${ARTICLES.map(a=>`
      <article class="card">
        <div class="thumb"><a href="article.html?id=${a.id}"><img src="${a.img}" alt="${esc(a.title)}" loading="lazy" style="height:240px"></a></div>
        <div class="body">
          <div><span class="badge">${esc(a.cat)}</span> <span class="badge light">${a.mins} min read</span></div>
          <h3 style="font-size:1.3rem"><a href="article.html?id=${a.id}">${esc(a.title)}</a></h3>
          <p class="muted">${esc(a.excerpt)}</p>
          <div class="foot"><span class="muted small">${fmtDate(a.date)}</span>
          <a class="btn small" href="article.html?id=${a.id}">Read article</a></div>
        </div></article>`).join("")}
    </div>
  </div></section>
  ${ctaBand()}`);
}
function pageArticle(){
  const a=ARTICLES.find(x=>x.id===qs.get("id"))||ARTICLES[0];
  document.title=a.title+" — VoltFix Electric";
  const others=ARTICLES.filter(x=>x.id!==a.id).slice(0,3);
  mount("blog.html",`
  ${pageHero('/ <a href="blog.html">Journal</a> / '+esc(a.cat),esc(a.title),fmtDate(a.date)+" · "+a.mins+" min read · By the VoltFix team")}
  <section class="sec"><div class="wrap">
    <div class="article-body">
      <img class="article-hero" src="${a.img}" alt="${esc(a.title)}">
      ${a.body.map(b=>{
        if(b[0]==="h")return `<h2>${esc(b[1])}</h2>`;
        if(b[0]==="ul")return `<ul>${b[1].map(li=>`<li>${esc(li)}</li>`).join("")}</ul>`;
        return `<p>${esc(b[1])}</p>`;
      }).join("")}
      <div class="panel" style="margin-top:34px">
        <h3 style="margin-bottom:8px">Worried about your wiring?</h3>
        <p class="muted" style="margin-bottom:16px">A 42-point safety inspection with a written, risk-ranked report costs ${tk(1999)} — and the fee is credited toward any repair you book within 30 days.</p>
        <a class="btn" href="booking.html?service=safety-inspection">Book a safety inspection</a>
        <button class="btn ghost" id="shareArticle" type="button">🔗 Copy article link</button>
      </div>
    </div>
    <h2 style="font-size:1.7rem;margin:52px 0 20px">Keep reading</h2>
    <div class="grid c3">${others.map(o=>`
      <article class="card"><div class="thumb"><a href="article.html?id=${o.id}"><img src="${o.img}" alt="${esc(o.title)}" loading="lazy"></a></div>
      <div class="body"><span class="badge">${esc(o.cat)}</span>
      <h3><a href="article.html?id=${o.id}">${esc(o.title)}</a></h3>
      <div class="foot"><span class="muted small">${o.mins} min read</span><a class="btn small" href="article.html?id=${o.id}">Read</a></div>
      </div></article>`).join("")}
    </div>
  </div></section>
  ${ctaBand()}`,()=>{
    $("#shareArticle").onclick=async()=>{
      try{await navigator.clipboard.writeText(location.href);toast("Article link copied.","ok")}
      catch(e){toast("Copy this link: "+location.href)}
    };
  });
}

/* ---------------- about / contact / faq ---------------- */
function pageAbout(){
  mount("about.html",`
  ${pageHero("/ About","About VoltFix Electric","Started in Mirpur in 2019 by two licensed electricians who were tired of hearing “mistri ashtese” for three days straight.")}
  <section class="sec"><div class="wrap">
    <div class="split">
      <div>
        <img src="images/about-team.jpg" alt="VoltFix electrician with tools" style="width:100%;height:380px;object-fit:cover;border-radius:16px;border:3px solid var(--yellow)">
        <div class="grid c2" style="margin-top:20px;gap:16px">
          <img src="images/svc-db-board.jpg" alt="Neat distribution board installed by VoltFix" style="height:180px;width:100%;object-fit:cover;border-radius:12px">
          <img src="images/svc-exhaust.jpg" alt="Ventilation and exhaust fan work" style="height:180px;width:100%;object-fit:cover;border-radius:12px">
        </div>
      </div>
      <div>
        <span class="eyebrow">Our story</span>
        <h2 style="font-size:2rem;margin:14px 0 12px">Flat prices. Licensed hands. No chasing.</h2>
        <p class="muted" style="margin-bottom:14px">VoltFix began with one van, two electricians and a simple promise: the price quoted is the price paid, and the person at your door is licensed, verified and accountable. Six years on we complete over 900 jobs a month across Dhaka — from a single switch replacement to full commercial fit-outs.</p>
        <p class="muted" style="margin-bottom:20px">Every electrician holds a government ABC or B licence, passes our practical fault-finding test and carries insulated tools and a tester on every visit. If the same fault returns within 180 days, we fix it free.</p>
        <ul class="check-list">
          <li>42,000+ jobs completed with a 4.9★ average rating</li>
          <li>38 licensed electricians across 20 neighbourhoods</li>
          <li>Genuine parts with receipts — never counterfeit breakers</li>
          <li>Written estimates before any major work begins</li>
          <li>Women electricians available on request for home visits</li>
        </ul>
        <div style="display:flex;gap:12px;margin-top:26px;flex-wrap:wrap">
          <a class="btn" href="electricians.html">Meet the team</a>
          <a class="btn ghost" href="booking.html">Book a visit</a>
        </div>
      </div>
    </div>
    <div class="steps" style="margin-top:56px">
      <div class="step"><div class="n">2019</div><h3>Founded in Mirpur</h3><p>Two electricians, one van, and a handwritten price list taped to the dashboard.</p></div>
      <div class="step"><div class="n">2021</div><h3>Emergency teams</h3><p>Night teams stationed across the city cut emergency arrival to under 90 minutes.</p></div>
      <div class="step"><div class="n">2023</div><h3>Care plans launch</h3><p>Scheduled inspections for homes and businesses — faults caught before blackouts.</p></div>
      <div class="step"><div class="n">2026</div><h3>42,000 jobs</h3><p>Twenty neighbourhoods covered, with Gazipur and Narayanganj routes in planning.</p></div>
    </div>
  </div></section>
  ${ctaBand()}`);
}
function pageContact(){
  mount("contact.html",`
  ${pageHero("/ Contact","Talk to a human","Emergencies, quotes, plan questions or feedback — we reply within one working hour, 8 AM to 10 PM.")}
  <section class="sec"><div class="wrap"><div class="split">
    <form class="panel" id="contactForm" novalidate>
      <h3 style="margin-bottom:18px">Send a message</h3>
      <div class="grid c2" style="gap:0 16px">
        <div class="field" id="f-cname"><label for="c-name">Your name</label>
          <input class="input" id="c-name" placeholder="Full name"><span class="err">Please enter your name.</span></div>
        <div class="field" id="f-cphone"><label for="c-phone">Mobile number</label>
          <input class="input" id="c-phone" placeholder="01XXXXXXXXX"><span class="err">Enter a valid Bangladeshi mobile number.</span></div>
      </div>
      <div class="field" id="f-cemail"><label for="c-email">Email</label>
        <input class="input" id="c-email" type="email" placeholder="you@example.com"><span class="err">Enter a valid email address.</span></div>
      <div class="field"><label for="c-topic">Topic</label>
        <select class="input" id="c-topic">
          <option>Booking help</option><option>Price quote</option><option>Care plans</option>
          <option>Warranty revisit</option><option>Feedback</option><option>Partnership</option>
        </select></div>
      <div class="field" id="f-cmsg"><label for="c-msg">Message</label>
        <textarea class="input" id="c-msg" placeholder="Tell us what you need — area, problem, preferred time…"></textarea>
        <span class="err">Please write a message of at least 10 characters.</span></div>
      <button class="btn block" type="submit">Send message</button>
      <p class="muted small center" style="margin-top:12px">For emergencies, calling is faster: <a href="tel:+8801700000000" style="font-weight:800">+880 1700-000000</a></p>
    </form>
    <div>
      <div class="panel dark" style="margin-bottom:20px">
        <h3 style="margin-bottom:14px">VoltFix Electric</h3>
        <dl class="kv">
          <dt style="color:#a9abb4">Office</dt><dd>House 12, Road 5, Mirpur 10, Dhaka 1216</dd>
          <dt style="color:#a9abb4">Emergency</dt><dd><a href="tel:+8801700000000" style="color:var(--yellow);font-weight:800">+880 1700-000000</a> (24/7)</dd>
          <dt style="color:#a9abb4">WhatsApp</dt><dd><a href="https://wa.me/8801700000000" target="_blank" rel="noopener" style="color:var(--yellow)">Chat with us</a></dd>
          <dt style="color:#a9abb4">Email</dt><dd><a href="mailto:hello@voltfix.example.com" style="color:var(--yellow)">hello@voltfix.example.com</a></dd>
          <dt style="color:#a9abb4">Office hours</dt><dd>Sat–Thu, 8 AM – 10 PM</dd>
        </dl>
      </div>
      <img src="images/svc-inspection.jpg" alt="VoltFix electrician testing a circuit" style="width:100%;height:260px;object-fit:cover;border-radius:16px;border:3px solid var(--yellow)">
      <div class="panel" style="margin-top:20px">
        <h3 style="margin-bottom:8px">Electricians: join VoltFix</h3>
        <p class="muted small" style="margin-bottom:14px">Licensed electricians earn steady monthly income with tools, uniform and insurance provided. Send your licence category and area through the form with topic “Partnership”.</p>
        <a class="btn small ghost" href="faq.html">Read the FAQ first</a>
      </div>
    </div>
  </div></div></section>`,()=>{
    $("#contactForm").onsubmit=e=>{
      e.preventDefault();
      const name=$("#c-name").value.trim(),phone=$("#c-phone").value.trim(),
            email=$("#c-email").value.trim(),topic=$("#c-topic").value,msg=$("#c-msg").value.trim();
      let ok=true;
      ok=fieldErr("cname",name.length<3)&&ok;
      ok=fieldErr("cphone",!validPhone(phone))&&ok;
      ok=fieldErr("cemail",!validEmail(email))&&ok;
      ok=fieldErr("cmsg",msg.length<10)&&ok;
      if(!ok){toast("Please fix the highlighted fields.","err");return}
      const list=store.get("messages",[]);
      list.push({name,phone,email,topic,msg,at:new Date().toISOString()});
      store.set("messages",list);
      e.target.reset();
      toast("Message received, "+name.split(" ")[0]+" — we will reply within one working hour.","ok");
    };
  });
}
function pageFaq(){
  mount("faq.html",`
  ${pageHero("/ FAQ","Frequently asked questions","Pricing, warranty, emergency arrival, IPS sizing and more — answered plainly.")}
  <section class="sec"><div class="wrap" style="max-width:840px">
    <div class="toolbar"><div class="grow">
      <input class="input" id="faqQ" type="search" placeholder="🔍 Search questions — try “warranty”, “IPS”, “pay”…">
    </div></div>
    <div id="faqList"></div>
    <div class="panel center" style="margin-top:30px">
      <h3 style="margin-bottom:8px">Still unsure?</h3>
      <p class="muted" style="margin-bottom:16px">Call us or send a message — a real electrician answers, not a script.</p>
      <a class="btn" href="tel:+8801700000000">📞 +880 1700-000000</a>
      <a class="btn ghost" href="contact.html">Send a message</a>
    </div>
  </div></section>`,()=>{
    const render=()=>{
      const q=$("#faqQ").value.trim().toLowerCase();
      const list=FAQS.filter(f=>!q||(f[0]+" "+f[1]).toLowerCase().includes(q));
      $("#faqList").innerHTML=list.length?list.map(f=>`
        <div class="faq-item"><button class="faq-q" type="button">${esc(f[0])}<span class="chev">▾</span></button>
        <div class="faq-a">${esc(f[1])}</div></div>`).join(""):
        `<div class="empty"><div class="big">❓</div><h3>No matching questions</h3><p>Try another word, or ask us directly below.</p></div>`;
      $$(".faq-q").forEach(b=>b.onclick=()=>b.parentElement.classList.toggle("open"));
    };
    $("#faqQ").oninput=render;
    render();
  });
}

/* ---------------- accounts ---------------- */
function authShell(title,sub,inner){
  return `${pageHero("",title,sub)}
  <section class="sec"><div class="wrap"><div class="auth-wrap"><div class="auth-card">${inner}</div></div></div></section>`;
}
function pwStrength(pw){
  let s=0;
  if(pw.length>=8)s++; if(pw.length>=12)s++;
  if(/[A-Z]/.test(pw)&&/[a-z]/.test(pw))s++;
  if(/\d/.test(pw))s++; if(/[^A-Za-z0-9]/.test(pw))s++;
  return Math.min(s,4);
}
function bindPwMeter(inputId){
  const input=$("#"+inputId); if(!input)return;
  input.addEventListener("input",()=>{
    const s=pwStrength(input.value);
    const bar=$("#pwBar"),lbl=$("#pwLbl");
    if(bar){bar.style.width=(s*25)+"%";bar.style.background=["#d92d20","#f79009","#f5a623","#0e8a4d"][Math.max(0,s-1)]||"#d92d20"}
    if(lbl)lbl.textContent=input.value?["Very weak","Weak","Okay","Strong","Excellent"][s]:"";
  });
}
function pageSignup(){
  if(currentUser()){location.href="dashboard.html";return}
  mount("signup.html",authShell("Create your account","Faster booking, booking history, favourites and warranty records — free forever.",`
    <form id="signupForm" novalidate>
      <div class="field" id="f-sname"><label for="s-name">Full name</label>
        <input class="input" id="s-name" placeholder="e.g. Md. Rahim Uddin" autocomplete="name">
        <span class="err">Please enter your full name.</span></div>
      <div class="field" id="f-semail"><label for="s-email">Email</label>
        <input class="input" id="s-email" type="email" placeholder="you@example.com" autocomplete="email">
        <span class="err">Enter a valid email address.</span></div>
      <div class="field" id="f-sphone"><label for="s-phone">Mobile number</label>
        <input class="input" id="s-phone" placeholder="01XXXXXXXXX" autocomplete="tel">
        <span class="err">Enter a valid Bangladeshi mobile number.</span></div>
      <div class="field" id="f-spw"><label for="s-pw">Password</label>
        <input class="input" id="s-pw" type="password" placeholder="At least 8 characters" autocomplete="new-password">
        <div class="pw-meter"><i id="pwBar"></i></div>
        <span class="hint" id="pwLbl"></span>
        <span class="err">Password must be at least 8 characters.</span></div>
      <div class="field" id="f-spw2"><label for="s-pw2">Confirm password</label>
        <input class="input" id="s-pw2" type="password" placeholder="Type it again" autocomplete="new-password">
        <span class="err">Passwords do not match.</span></div>
      <button class="btn block" type="submit">Create free account</button>
      <p class="muted small center" style="margin-top:16px">Already have an account? <a href="login.html" style="font-weight:800">Log in</a></p>
    </form>`),()=>{
    bindPwMeter("s-pw");
    $("#signupForm").onsubmit=e=>{
      e.preventDefault();
      const name=$("#s-name").value.trim(),email=$("#s-email").value.trim().toLowerCase(),
            phone=$("#s-phone").value.trim(),pw=$("#s-pw").value,pw2=$("#s-pw2").value;
      let ok=true;
      ok=fieldErr("sname",name.length<3)&&ok;
      ok=fieldErr("semail",!validEmail(email))&&ok;
      ok=fieldErr("sphone",!validPhone(phone))&&ok;
      ok=fieldErr("spw",pw.length<8)&&ok;
      ok=fieldErr("spw2",pw!==pw2)&&ok;
      if(!ok){toast("Please fix the highlighted fields.","err");return}
      const all=users();
      if(all.some(u=>u.email===email)){
        toast("An account with this email already exists — try logging in.","err");return;
      }
      const salt=randSalt();
      all.push({name,email,phone,salt,pwHash:hashPw(pw,salt),createdAt:new Date().toISOString()});
      store.set("users",all);
      store.set("session",{email,at:Date.now()});
      const pending=store.get("pending_plan","");
      if(pending){
        const p=PLANS.find(x=>x.id===pending);
        if(p)store.set("my_plan",{planId:p.id,planName:p.name,monthly:p.monthly,since:todayStr(),email});
        store.del("pending_plan");
        toast("Account created and "+(p?p.name:"plan")+" activated ⚡","ok");
      }else{
        toast("Welcome to VoltFix, "+name.split(" ")[0]+" ⚡","ok");
      }
      setTimeout(()=>location.href="dashboard.html",700);
    };
  });
}
function pageLogin(){
  if(currentUser()){location.href="dashboard.html";return}
  mount("login.html",authShell("Welcome back","Log in to manage bookings, favourites and your care plan.",`
    <form id="loginForm" novalidate>
      <div class="field" id="f-lemail"><label for="l-email">Email</label>
        <input class="input" id="l-email" type="email" placeholder="you@example.com" autocomplete="email">
        <span class="err">Enter a valid email address.</span></div>
      <div class="field" id="f-lpw"><label for="l-pw">Password</label>
        <input class="input" id="l-pw" type="password" placeholder="Your password" autocomplete="current-password">
        <span class="err">Please enter your password.</span></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px">
        <label style="display:flex;gap:8px;align-items:center;cursor:pointer" class="small">
          <input type="checkbox" id="l-remember" checked> Remember me</label>
        <a href="forgot.html" class="small" style="font-weight:800">Forgot password?</a>
      </div>
      <button class="btn block" type="submit">Log in</button>
      <p class="muted small center" style="margin-top:16px">New to VoltFix? <a href="signup.html" style="font-weight:800">Create a free account</a></p>
    </form>`),()=>{
    $("#loginForm").onsubmit=e=>{
      e.preventDefault();
      const email=$("#l-email").value.trim().toLowerCase(),pw=$("#l-pw").value;
      let ok=true;
      ok=fieldErr("lemail",!validEmail(email))&&ok;
      ok=fieldErr("lpw",!pw)&&ok;
      if(!ok)return;
      const u=users().find(x=>x.email===email);
      if(!u||u.pwHash!==hashPw(pw,u.salt)){
        toast("Email or password is incorrect. Please try again.","err");return;
      }
      store.set("session",{email,at:Date.now(),remember:$("#l-remember").checked});
      toast("Welcome back, "+u.name.split(" ")[0]+" ⚡","ok");
      setTimeout(()=>location.href="dashboard.html",600);
    };
  });
}
function pageForgot(){
  mount("forgot.html",authShell("Reset your password","Enter your account email and mobile number to set a new password.",`
    <form id="forgotForm" novalidate>
      <div class="field" id="f-femail"><label for="fg-email">Account email</label>
        <input class="input" id="fg-email" type="email" placeholder="you@example.com" autocomplete="email">
        <span class="err">Enter a valid email address.</span></div>
      <div class="field" id="f-fphone"><label for="fg-phone">Mobile number on the account</label>
        <input class="input" id="fg-phone" placeholder="01XXXXXXXXX" autocomplete="tel">
        <span class="err">Enter a valid Bangladeshi mobile number.</span></div>
      <div class="field" id="f-fpw"><label for="fg-pw">New password</label>
        <input class="input" id="fg-pw" type="password" placeholder="At least 8 characters" autocomplete="new-password">
        <div class="pw-meter"><i id="pwBar"></i></div>
        <span class="hint" id="pwLbl"></span>
        <span class="err">Password must be at least 8 characters.</span></div>
      <div class="field" id="f-fpw2"><label for="fg-pw2">Confirm new password</label>
        <input class="input" id="fg-pw2" type="password" placeholder="Type it again" autocomplete="new-password">
        <span class="err">Passwords do not match.</span></div>
      <button class="btn block" type="submit">Reset password</button>
      <p class="muted small center" style="margin-top:16px">Remembered it? <a href="login.html" style="font-weight:800">Back to log in</a></p>
    </form>`),()=>{
    bindPwMeter("fg-pw");
    $("#forgotForm").onsubmit=e=>{
      e.preventDefault();
      const email=$("#fg-email").value.trim().toLowerCase(),phone=$("#fg-phone").value.trim(),
            pw=$("#fg-pw").value,pw2=$("#fg-pw2").value;
      let ok=true;
      ok=fieldErr("femail",!validEmail(email))&&ok;
      ok=fieldErr("fphone",!validPhone(phone))&&ok;
      ok=fieldErr("fpw",pw.length<8)&&ok;
      ok=fieldErr("fpw2",pw!==pw2)&&ok;
      if(!ok){toast("Please fix the highlighted fields.","err");return}
      const all=users();
      const u=all.find(x=>x.email===email);
      const norm=p=>String(p).replace(/[\s-]/g,"").replace(/^\+880/,"0");
      if(!u||norm(u.phone)!==norm(phone)){
        toast("We could not match that email and mobile number to an account.","err");return;
      }
      u.salt=randSalt();u.pwHash=hashPw(pw,u.salt);
      store.set("users",all);
      toast("Password reset — log in with your new password.","ok");
      setTimeout(()=>location.href="login.html",800);
    };
  });
}

/* ---------------- dashboard ---------------- */
function pageDashboard(){
  const u=currentUser();
  if(!u){
    mount("dashboard.html",`${pageHero("/ Dashboard","My dashboard","")}
    <section class="sec"><div class="wrap"><div class="empty"><div class="big">🔐</div>
    <h3>Please log in first</h3><p>Your bookings, favourites and care plan live here once you are logged in.</p>
    <p style="margin-top:16px"><a class="btn" href="login.html">Log in</a> <a class="btn ghost" href="signup.html">Create account</a></p>
    </div></div></section>`);
    return;
  }
  let tab=qs.get("tab")||"bookings";
  mount("dashboard.html",`
  ${pageHero("/ Dashboard","Assalamu alaikum, "+esc(u.name.split(" ")[0]),"Manage your bookings, saved favourites, care plan and profile.")}
  <section class="sec"><div class="wrap">
    <div class="dash-tabs" id="dashTabs">
      ${[["bookings","📋 My bookings"],["favourites","❤️ Favourites"],["plan","🛡️ Care plan"],["profile","👤 Profile"]].map(t=>
        `<button class="chip ${tab===t[0]?"on":""}" data-tab="${t[0]}" type="button">${t[1]}</button>`).join("")}
      <button class="chip" id="logoutBtn" type="button" style="margin-left:auto">🚪 Log out</button>
    </div>
    <div id="dashBody"></div>
  </div></section>`,()=>{
    $("#logoutBtn").onclick=()=>{
      store.del("session");
      toast("Logged out. Stay powered ⚡");
      setTimeout(()=>location.href="index.html",600);
    };
    $$("#dashTabs [data-tab]").forEach(b=>b.onclick=()=>{
      tab=b.dataset.tab;
      $$("#dashTabs [data-tab]").forEach(x=>x.classList.toggle("on",x===b));
      renderTab();
    });
    function myBookings(){
      return bookings().filter(b=>b.accountEmail===u.email||b.email===u.email);
    }
    function renderBookings(){
      const list=myBookings();
      const body=$("#dashBody");
      if(!list.length){
        body.innerHTML=`<div class="empty"><div class="big">⚡</div><h3>No bookings yet</h3>
        <p>When you book an electrician it will appear here with reschedule, cancel and rating options.</p>
        <p style="margin-top:16px"><a class="btn" href="booking.html">Book an electrician</a></p></div>`;
        return;
      }
      body.innerHTML=`
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px">
          <p class="muted">${list.length} booking${list.length>1?"s":""} · total spent ${tk(list.filter(b=>b.status!=="cancelled").reduce((s,b)=>s+b.total,0))}</p>
          <button class="btn small ghost" id="csvBtn" type="button">⬇ Export CSV</button>
        </div>
        ${list.map(b=>`
        <article class="booking-row" data-ref="${esc(b.ref)}">
          <div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:flex-start">
            <div>
              <h3 style="font-size:1.15rem">${esc(b.serviceName)}</h3>
              <p class="muted small">Ref <b>${esc(b.ref)}</b> · ${fmtDate(b.date)} · ${esc(b.slot)} · ${esc(b.area)}</p>
              <p class="muted small">Electrician: ${esc(b.electricianName)} · Pay ${tk(b.total)} via ${esc(b.paymentMethod)}${b.promo?" · Promo "+esc(b.promo):""}</p>
            </div>
            <span class="status ${esc(b.status)}">${esc(b.status)}</span>
          </div>
          ${b.status==="confirmed"?`
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;align-items:center">
            <input type="date" class="input resched-date" min="${todayStr()}" value="${esc(b.date)}" style="width:auto" aria-label="New date">
            <select class="input resched-slot" style="width:auto" aria-label="New time slot">
              ${SLOTS.map(s=>`<option ${b.slot===s?"selected":""}>${s}</option>`).join("")}
            </select>
            <button class="btn small ghost" data-act="reschedule" type="button">Reschedule</button>
            <button class="btn small ghost" data-act="complete" type="button">Mark completed</button>
            <button class="btn small danger" data-act="cancel" type="button">Cancel booking</button>
          </div>`:""}
          ${b.status==="completed"?`
          <div style="margin-top:14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
            <span class="small" style="font-weight:700">${b.rating?"Your rating:":"Rate this job:"}</span>
            <span class="rate-stars">${[1,2,3,4,5].map(i=>`<button type="button" data-rate="${i}" class="${b.rating>=i?"on":""}" aria-label="${i} stars">★</button>`).join("")}</span>
            ${b.rating?`<span class="muted small">Thanks for the feedback!</span>`:""}
          </div>`:""}
          ${b.status==="cancelled"?`<p class="muted small" style="margin-top:10px">This booking was cancelled. <a href="booking.html?service=${esc(b.serviceId)}" style="font-weight:800">Book again →</a></p>`:""}
        </article>`).join("")}`;
      $("#csvBtn").onclick=()=>{
        const rows=[["Reference","Service","Electrician","Date","Slot","Area","Total BDT","Payment","Status","Rating"]];
        list.forEach(b=>rows.push([b.ref,b.serviceName,b.electricianName,b.date,b.slot,b.area,b.total,b.paymentMethod,b.status,b.rating||""]));
        const csv=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(",")).join("\n");
        const a=document.createElement("a");
        a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
        a.download="voltfix-bookings.csv";a.click();
        URL.revokeObjectURL(a.href);
        toast("Bookings exported as CSV.","ok");
      };
      $$(".booking-row").forEach(row=>{
        const ref=row.dataset.ref;
        $$("[data-act]",row).forEach(btn=>btn.onclick=()=>{
          const all=bookings();const bk=all.find(x=>x.ref===ref);if(!bk)return;
          if(btn.dataset.act==="cancel"){
            if(!confirm("Cancel booking "+ref+"? This cannot be undone."))return;
            bk.status="cancelled";toast("Booking "+ref+" cancelled.");
          }else if(btn.dataset.act==="complete"){
            bk.status="completed";toast("Marked completed — how was the work? Rate it below.","ok");
          }else if(btn.dataset.act==="reschedule"){
            const d=$(".resched-date",row).value,s=$(".resched-slot",row).value;
            if(!d||d<todayStr()){toast("Pick a date from today onwards.","err");return}
            if(slotFull(d,s)&&!(d===bk.date&&s===bk.slot)){toast("That slot is fully booked — choose another.","err");return}
            bk.date=d;bk.slot=s;
            toast("Rescheduled to "+fmtDate(d)+" · "+s,"ok");
          }
          store.set("bookings",all);renderBookings();
        });
        $$("[data-rate]",row).forEach(btn=>btn.onclick=()=>{
          const all=bookings();const bk=all.find(x=>x.ref===ref);if(!bk)return;
          bk.rating=+btn.dataset.rate;
          store.set("bookings",all);
          toast("Rated "+bk.rating+"★ — thank you!","ok");
          renderBookings();
        });
      });
    }
    function renderFavourites(){
      const svcList=SERVICES.filter(s=>favs().includes(s.id));
      const elecList=ELECTRICIANS.filter(p=>favElec().includes(p.id));
      $("#dashBody").innerHTML=`
        <h3 style="margin-bottom:16px">Saved services</h3>
        ${svcList.length?`<div class="grid c3" id="favSvcGrid">${svcList.map(svcCard).join("")}</div>`
          :`<div class="empty"><div class="big">🤍</div><h3>No saved services</h3><p>Tap the heart on any service to keep it here for quick booking.</p><p style="margin-top:14px"><a class="btn small" href="services.html">Browse services</a></p></div>`}
        <h3 style="margin:36px 0 16px">Saved electricians</h3>
        ${elecList.length?`<div class="grid c3" id="favElecGrid">${elecList.map(elecCard).join("")}</div>`
          :`<div class="empty"><div class="big">🧑‍🔧</div><h3>No saved electricians</h3><p>Save a favourite electrician and request them by name next time.</p><p style="margin-top:14px"><a class="btn small" href="electricians.html">Meet the team</a></p></div>`}`;
      bindFavs($("#favSvcGrid"));bindFavElec($("#favElecGrid"));
      const rebind=()=>setTimeout(renderFavourites,50);
      $$("#dashBody [data-fav], #dashBody [data-favp]").forEach(b=>b.addEventListener("click",rebind));
    }
    function renderPlan(){
      const plan=store.get("my_plan",null);
      if(!plan||plan.email!==u.email){
        $("#dashBody").innerHTML=`<div class="empty"><div class="big">🛡️</div><h3>No care plan yet</h3>
        <p>Plans start at ${tk(799)}/month with scheduled inspections and priority emergency response.</p>
        <p style="margin-top:16px"><a class="btn" href="plans.html">Compare plans</a></p></div>`;
        return;
      }
      $("#dashBody").innerHTML=`<div class="panel" style="max-width:640px">
        <span class="badge green">Active plan</span>
        <h3 style="font-size:1.6rem;margin:12px 0 6px">${esc(plan.planName)}</h3>
        <dl class="kv" style="margin:16px 0">
          <dt>Monthly</dt><dd><b>${tk(plan.monthly)}</b></dd>
          <dt>Active since</dt><dd>${fmtDate(plan.since)}</dd>
          <dt>Next inspection</dt><dd>We will call you to schedule this quarter's visit</dd>
        </dl>
        <div style="display:flex;gap:12px;flex-wrap:wrap">
          <a class="btn small" href="booking.html?service=safety-inspection">Book plan inspection</a>
          <a class="btn small ghost" href="plans.html">Change plan</a>
          <button class="btn small danger" id="cancelPlan" type="button">Cancel plan</button>
        </div></div>`;
      $("#cancelPlan").onclick=()=>{
        if(!confirm("Cancel your "+plan.planName+" plan?"))return;
        store.del("my_plan");
        toast("Plan cancelled. You can rejoin any time.");
        renderPlan();
      };
    }
    function renderProfile(){
      $("#dashBody").innerHTML=`<form class="panel" id="profileForm" style="max-width:560px" novalidate>
        <h3 style="margin-bottom:18px">Profile details</h3>
        <div class="field" id="f-pname"><label for="p-name">Full name</label>
          <input class="input" id="p-name" value="${esc(u.name)}"><span class="err">Please enter your name.</span></div>
        <div class="field"><label for="p-email">Email</label>
          <input class="input" id="p-email" value="${esc(u.email)}" disabled>
          <span class="hint">Email is your login ID and cannot be changed here.</span></div>
        <div class="field" id="f-pphone"><label for="p-phone">Mobile number</label>
          <input class="input" id="p-phone" value="${esc(u.phone)}"><span class="err">Enter a valid Bangladeshi mobile number.</span></div>
        <div class="field" id="f-ppw"><label for="p-pw">New password (leave blank to keep current)</label>
          <input class="input" id="p-pw" type="password" placeholder="At least 8 characters" autocomplete="new-password">
          <span class="err">Password must be at least 8 characters.</span></div>
        <button class="btn" type="submit">Save profile</button>
        <p class="muted small" style="margin-top:14px">Member since ${fmtDate((u.createdAt||"").slice(0,10))}</p>
      </form>`;
      $("#profileForm").onsubmit=e=>{
        e.preventDefault();
        const name=$("#p-name").value.trim(),phone=$("#p-phone").value.trim(),pw=$("#p-pw").value;
        let ok=true;
        ok=fieldErr("pname",name.length<3)&&ok;
        ok=fieldErr("pphone",!validPhone(phone))&&ok;
        ok=fieldErr("ppw",pw.length>0&&pw.length<8)&&ok;
        if(!ok){toast("Please fix the highlighted fields.","err");return}
        const all=users();const me=all.find(x=>x.email===u.email);
        me.name=name;me.phone=phone;
        if(pw){me.salt=randSalt();me.pwHash=hashPw(pw,me.salt)}
        store.set("users",all);
        toast("Profile saved"+(pw?" and password updated":"")+".","ok");
      };
    }
    function renderTab(){
      if(tab==="favourites")renderFavourites();
      else if(tab==="plan")renderPlan();
      else if(tab==="profile")renderProfile();
      else renderBookings();
    }
    renderTab();
  });
}

/* ---------------- 404 + router ---------------- */
function page404(){
  mount("",`${pageHero("/ 404","This circuit is dead","The page you are looking for does not exist — but our electricians can fix almost anything else.")}
  <section class="sec"><div class="wrap"><div class="empty">
    <div class="big">🔌</div><h3>Page not found</h3>
    <p>Check the address, or head back to safety below.</p>
    <p style="margin-top:18px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
      <a class="btn" href="index.html">Go home</a>
      <a class="btn ghost" href="services.html">Browse services</a>
      <a class="btn ghost" href="booking.html">Book an electrician</a></p>
  </div></div></section>`);
}
(function router(){
  const page=(location.pathname.split("/").pop()||"index.html").toLowerCase();
  const routes={
    "":"home","index.html":"home","services.html":"services","service.html":"service",
    "electricians.html":"electricians","booking.html":"booking","checkout.html":"checkout",
    "plans.html":"plans","areas.html":"areas","blog.html":"blog","article.html":"article",
    "about.html":"about","contact.html":"contact","faq.html":"faq","login.html":"login",
    "signup.html":"signup","forgot.html":"forgot","dashboard.html":"dashboard","404.html":"404"
  };
  const fn={home:pageHome,services:pageServices,service:pageService,electricians:pageElectricians,
    booking:pageBooking,checkout:pageCheckout,plans:pagePlans,areas:pageAreas,blog:pageBlog,
    article:pageArticle,about:pageAbout,contact:pageContact,faq:pageFaq,login:pageLogin,
    signup:pageSignup,forgot:pageForgot,dashboard:pageDashboard,"404":page404}[routes[page]||"404"];
  fn();
})();
