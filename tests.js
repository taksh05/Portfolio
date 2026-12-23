const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
const html=read("index.html"), order=["hero","projects","experience","community","achievements","skills","education","contact"];
let pos=-1;for(const id of order){let next=html.indexOf('id="'+id+'"');assert(next>pos,id+" in requested order");pos=next}
const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
for(const [,href] of html.matchAll(/href="([^"]+)"/g)){if(href.startsWith("#"))assert(ids.has(href.slice(1)),href);else if(!/^(https?:|mailto:|tel:|data:)/.test(href))assert(fs.existsSync(path.join(__dirname,href)),href)}
for(const [,src] of html.matchAll(/<script src="([^"]+)"/g))assert(fs.existsSync(path.join(__dirname,src)),src);
const pdf=fs.readFileSync(path.join(__dirname,"Taksh_Paneri_Product_Resume.pdf"));assert(pdf.subarray(0,8).toString()==="%PDF-1.4");assert(pdf.toString().includes("%%EOF"));
const c=vm.runInNewContext(read("casefiles.js")+"\n;({cases,legacyProjects})");
assert.equal(c.cases.length,6); assert.deepEqual(Array.from(c.cases.slice(0,3),x=>x.title),["B-fit","AST Converter","UtsavKart"]); assert.equal(c.cases[0].live,"https://app.b-fit.workers.dev/"); assert.equal(c.cases[1].live,"https://astconverter.pages.dev/"); assert(!c.cases[2].live); assert(fs.existsSync(path.join(__dirname,c.cases[0].image))); for(const s of ["AR-VR Developer Intern","Google Student Ambassador","Unity 3D / Blender","Project Management Foundations: Integration","Currently building"]) assert(html.includes(s),s);assert.equal(c.legacyProjects.length,4);
const required=["title","category","vision","audience","problem","pain","role","decisions","flow","requirements","stories","scope","trade","design","execution","challenge","status","learning","metrics","next"];
for(const item of c.cases){for(const key of required)assert(item[key]?.length,item.title+" "+key)}
const combined=read("casefiles.js");for(const link of ["https://github.com/taksh05/xr.git","https://github.com/taksh05/Assignment-Portal.git","https://github.com/taksh05/HAND-GESTURE","https://github.com/Kavirajsinghv21/Kala_Connect/invitations","https://34.28.117.27/","https://astconverter.pages.dev/"])assert(combined.includes(link),link);
assert(html.includes('href="tel:+916378303448">+91 6378303448'));assert(!html.includes("6378333448"));assert(!combined.includes("https://github.com/taksh05/Smart-Student-Hub"));const hub=c.cases.find(item=>item.title==="Smart Student Hub");assert(!hub.github);assert(hub.execution.includes("Django-based"));assert(hub.execution.includes("teammate"));assert(hub.execution.includes("only approved records"));assert(hub.execution.includes("NAAC report export"));
// Exercise all case renderers with a lightweight DOM double; no browser packages necessary.
const elements=new Map();function mock(selector){if(!elements.has(selector))elements.set(selector,{innerHTML:"",hidden:false,style:{setProperty(){}},classList:{toggle(){},remove(){},contains(){return false}},addEventListener(){},setAttribute(){},removeAttribute(){},querySelector:mock,querySelectorAll(){return []},getBoundingClientRect(){return {top:78}},offsetHeight:100,scrollIntoView(){},focus(){}});return elements.get(selector)}
const context={document:{querySelector:mock,querySelectorAll(){return []},documentElement:{scrollHeight:1000},addEventListener(){}},window:{},matchMedia(){return {matches:false,addEventListener(){}}},addEventListener(){},requestAnimationFrame(f){f()},getComputedStyle(){return {getPropertyValue(){return "78"}}},scrollY:0,innerHeight:500,console};
vm.createContext(context);
vm.runInContext(read("casefiles.js")+"\n"+read("app.js"),context);
for(let i=0;i<6;i++){vm.runInContext("selected="+i+";opened=true;currentTab=0;renderShelf();renderDocument()",context);assert(mock("#case-document").innerHTML.includes(c.cases[i].title));for(let j=0;j<5;j++){vm.runInContext("currentTab="+j+";renderPanel()",context);assert(mock("#doc-panel").innerHTML.includes("<h4>"));}}
console.log("PASS: 8 ordered sections, local assets, resume PDF, 6 cases, 30 document panels and 6 preserved project URLs.");

