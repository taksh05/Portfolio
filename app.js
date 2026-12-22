"use strict";
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const esc = x => String(x).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const list = entries => "<ul>"+entries.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>";
const num = i => String(i+1).padStart(2,"0");
let selected=0, opened=false, currentTab=0;
const shelf=$("#case-shelf"), index=$("#case-index"), doc=$("#case-document");
const tabs=["Product overview","Product thinking","Product design","Execution","Outcomes & learnings"];
function preview(c,i,isSelected){
 return '<button type="button" class="file-slot '+(isSelected?'selected':'')+'" data-case="'+i+'" aria-label="'+esc((isSelected?'Open case file: ':'Select case file: ')+c.title)+'" aria-expanded="'+(isSelected&&opened)+'">'+
 '<div class="document-peek"><div class="doc-label">CASE FILE — '+num(i)+'</div><h3>'+esc(c.title)+'</h3><div class="doc-category">'+esc(c.category)+'</div><hr><div class="paper-content"><div><h4>Problem</h4><p>'+esc(c.problem)+'</p><h4>Solution</h4><p>'+esc(c.vision)+'</p></div><div><h4>Product decisions</h4>'+list(c.decisions)+'<div class="mini-flow">'+c.flow.slice(0,3).map(x=>'<span>'+esc(x)+'</span>').join(' → ')+'</div></div></div></div>'+
 '<div class="case-pocket"><strong>'+num(i)+' / '+esc(c.title)+'</strong><span>'+(isSelected?(opened?'VIEW CASE FILE ↑':'OPEN CASE FILE →'):'SELECT →')+'</span></div></button>';
}
function renderShelf(){
 const order=[selected,(selected+1)%cases.length,(selected+2)%cases.length];
 shelf.innerHTML=order.map((i,j)=>preview(cases[i],i,j===0)).join("");
 index.innerHTML=cases.map((c,i)=>'<button type="button" data-select="'+i+'" aria-pressed="'+(i===selected)+'"><small>CASE '+num(i)+'</small><span>'+esc(c.title)+'</span></button>').join("");
}
function externalLinks(c){return (c.github?'<a href="'+esc(c.github)+'" target="_blank" rel="noopener">Repository ↗</a>':'')+(c.live?'<a href="'+esc(c.live)+'" target="_blank" rel="noopener">Open project website ↗</a>':'')}
function renderDocument(){
 const c=cases[selected];
 doc.hidden=!opened;
 if(!opened){doc.innerHTML="";return;}
 doc.innerHTML='<div class="document-header"><div><div class="doc-label">CASE FILE — '+num(selected)+' / '+esc(c.category)+'</div><h3>'+esc(c.title)+'</h3><p>'+esc(c.vision)+'</p></div><button class="document-close" type="button">Close file ×</button></div>'+
 '<div class="document-tabs" role="tablist" aria-label="Case file documents">'+tabs.map((t,i)=>'<button type="button" role="tab" id="doc-tab-'+i+'" aria-controls="doc-panel" aria-selected="'+(i===currentTab)+'" tabindex="'+(i===currentTab?'0':'-1')+'" data-tab="'+i+'">'+num(i)+' / '+esc(t)+'</button>').join("")+'</div>'+
 '<div id="doc-panel" class="document-page" role="tabpanel" tabindex="0" aria-labelledby="doc-tab-'+currentTab+'"></div><div class="document-actions">'+externalLinks(c)+'</div>';
 renderPanel();
}
function renderPanel(){
 const c=cases[selected], p=$("#doc-panel");
 const heading=(s)=>'<h4>'+esc(s)+'</h4>';
 const field=(label,x)=>'<h5>'+esc(label)+'</h5><p>'+esc(x)+'</p>';
 const leftRight=(a,b)=>'<div>'+a+'</div><div>'+b+'</div>';
 let body;
 switch(currentTab){
 case 0:body=leftRight(heading("Product vision")+ '<p>'+esc(c.vision)+'</p>'+field("Target audience",c.audience)+field("Problem statement",c.problem),heading("User pain points")+list(c.pain)+field("My role & contribution",c.role));break;
 case 1:body=leftRight(heading("MVP & requirements")+list(c.requirements)+field("MVP scope",c.scope),heading("User stories")+list(c.stories)+field("Key decisions",c.decisions.join(" · "))+field("Trade-off",c.trade));break;
 case 2:body='<div>'+heading("Product design")+ '<p>'+esc(c.design)+'</p>'+(c.image?'<figure class="product-screenshot"><img src="'+esc(c.image)+'" alt="'+esc(c.imageAlt)+'" loading="lazy"><figcaption>'+esc(c.imageCaption)+'</figcaption></figure>':'')+field("Design artifact","Conceptual user-flow diagram — not a product screenshot.")+'</div><div class="flow-panel">'+heading("User journey")+c.flow.map((s,i)=>'<span class="flow-step">'+num(i)+' / '+esc(s)+'</span>').join("")+'</div>';break;
 case 3:body=leftRight(heading("Development approach")+'<p>'+esc(c.execution)+'</p>',heading("Challenges & improvements")+'<p>'+esc(c.challenge)+'</p>'+field("Next iteration",c.next));break;
 default:body=leftRight(heading("Status & learning")+field("Current status",c.status)+field("Learning",c.learning),heading("Proposed success metrics")+'<p>'+esc(c.metrics)+'</p>'+field("Potential improvement",c.next));break;
 }
 p.innerHTML=body;
 $$(".document-tabs button",doc).forEach((b,i)=>{b.setAttribute("aria-selected",i===currentTab);b.tabIndex=i===currentTab?0:-1});
 p.setAttribute("aria-labelledby","doc-tab-"+currentTab);
}
function selectCase(i,expand=false){
 selected=i;currentTab=0;opened=expand||opened;
 renderShelf();renderDocument();
 if(expand){requestAnimationFrame(()=>{doc.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});$(".document-close",doc).focus({preventScroll:true})})}
}
shelf.addEventListener("click",e=>{const b=e.target.closest("[data-case]");if(!b)return;const i=Number(b.dataset.case);selectCase(i,true)});
index.addEventListener("click",e=>{const b=e.target.closest("[data-select]");if(!b)return;selectCase(Number(b.dataset.select),true)});
function closeFile(){opened=false;renderDocument();renderShelf();const b=$(".file-slot.selected",shelf);b.scrollIntoView({block:"nearest",behavior:"smooth"});b.focus({preventScroll:true})}
doc.addEventListener("click",e=>{const t=e.target.closest("[data-tab]");if(t){currentTab=Number(t.dataset.tab);renderPanel()}if(e.target.closest(".document-close"))closeFile()});
doc.addEventListener("keydown",e=>{
 if(e.key==="Escape"){e.preventDefault();closeFile();return;}
 if(!e.target.matches("[role=tab]"))return;
 let next=currentTab;
 if(e.key==="ArrowRight") next=(currentTab+1)%tabs.length;else if(e.key==="ArrowLeft")next=(currentTab+tabs.length-1)%tabs.length;else if(e.key==="Home")next=0;else if(e.key==="End")next=tabs.length-1;else return;
 e.preventDefault();currentTab=next;renderPanel();$("#doc-tab-"+next).focus();
});
$("#legacy-projects").innerHTML=legacyProjects.map(c=>'<details><summary>'+esc(c.title)+' <span>+</span></summary><p>'+esc(c.description)+'</p>'+externalLinks(c)+'</details>').join("");
renderShelf();
const hero=$("#hero"),stage=$(".hero-stage"),progress=$("#progress"),motion=matchMedia("(prefers-reduced-motion: reduce)"),mobile=matchMedia("(max-width:640px)");
let queued=false;
function updateScroll(){
 queued=false;const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);progress.style.height=(15+85*scrollY/max)+"%";
 const range=Math.max(1,hero.offsetHeight-stage.offsetHeight);
 const p=motion.matches||mobile.matches?0:Math.min(1,Math.max(0,(-hero.getBoundingClientRect().top+parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header")))/range));
 stage.style.setProperty("--p",String(p));
 $(".hero-copy").inert=p>.7;
}
function queueScroll(){if(!queued){queued=true;requestAnimationFrame(updateScroll)}}
addEventListener("scroll",queueScroll,{passive:true});addEventListener("resize",queueScroll);motion.addEventListener("change",queueScroll);updateScroll();
const menu=$(".menu-toggle"),nav=$("#navigation");
menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
$$("a",nav).forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false")}));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.focus()}});
const navAnchors=$$('nav a[href^="#"]');
if("IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){navAnchors.forEach(a=>{if(a.hash==="#"+entry.target.id)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current")})}})},{rootMargin:"-20% 0px -65% 0px"});navAnchors.forEach(a=>observer.observe($(a.hash)))}
$("#copy-email").addEventListener("click",async()=>{try{await navigator.clipboard.writeText("takshpaneri05@gmail.com");$("#copy-status").textContent="Copied!"}catch{const el=document.createElement("textarea");el.value="takshpaneri05@gmail.com";document.body.append(el);el.select();const copied=document.execCommand("copy");el.remove();$("#copy-status").textContent=copied?"Copied!":"Select the email address to copy."}});
