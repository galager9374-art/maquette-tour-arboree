// Recherche d'appartements. Les données viennent de appartements.csv (voir LISEZMOI.md) :
// pour un vrai programme, remplacer ce fichier et les plans, sans toucher au code.
(async()=>{
const EXEMPLE="Exemple : prix, surfaces, plans et disponibilités fictifs.";   // à vider pour un vrai programme
const esc=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),sansAccent=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const nombre=t=>{const n=parseFloat(String(t??"").replace(/[^\d,.-]/g,"").replace(",","."));return isNaN(n)?null:n};
const fr=n=>n.toLocaleString("fr-FR").replace(/\u202f/g,"\u00a0"),euros=n=>n==null?"Prix sur demande":fr(n)+"\u00a0€",court=n=>n==null?"Sur demande":n>=1e6?fr(Math.round(n/1e4)/100)+" M€":fr(Math.round(n/1e3))+" k€";

let txt;try{const r=await fetch("appartements.csv",{cache:"no-cache"});if(!r.ok)return;const b=await r.arrayBuffer();
 // Excel enregistre en UTF-8 ou en Windows-1252 selon la version
 try{txt=new TextDecoder("utf-8",{fatal:true}).decode(b)}catch(e){txt=new TextDecoder("windows-1252").decode(b)}}catch(e){return}

function lignes(t){t=t.replace(/^\ufeff/,"");const s=[";","\t",","].find(c=>t.split(/\r?\n/)[0].includes(c)),o=[];let l=[],m="",q=false;
 for(let i=0;i<=t.length;i++){const c=t[i];if(q&&c!=null){if(c=='"')t[i+1]=='"'?(m+=c,i++):q=false;else m+=c}else if(c=='"')q=true;else if(c==s){l.push(m.trim());m=""}else if(c=="\n"||c==null){l.push(m.trim());if(l.some(Boolean))o.push(l);l=[];m=""}else if(c!="\r")m+=c}return o}
const[tete,...corps]=lignes(txt),col=tete.map(sansAccent);
const L=corps.map(l=>{const o=Object.fromEntries(col.map((c,i)=>[c,l[i]??""])),e=sansAccent(o.etage),f=F.find(f=>e==f.id||e==sansAccent(f.n));
 return f&&{no:o.lot,f,g:nombre(o.gauche),d:nombre(o.droite),p:nombre(o.pieces),s:nombre(o.surface),ext:o.exterieur||"",se:nombre(o.surface_exterieure),prix:nombre((o.prix||"").replace(/\s|\u202f/g,"")),st:o.statut||"Disponible",ok:!o.statut||/^(dispo|libre)/.test(sansAccent(o.statut)),plan:o.plan||""}}).filter(Boolean);
if(!L.length)return;
for(const f of F){const l=L.filter(x=>x.f==f);l.forEach((x,i)=>{if(x.g==null||x.d==null){x.g=i*100/l.length;x.d=(i+1)*100/l.length}})}

const rang=f=>+f.id||99,ordinal=n=>n==1?"1er":n+"e",ou=f=>f.v=="etage"?ordinal(+f.id)+" étage":f.name.replace(/^Le /,""),pcs=n=>n+(n>1?" pièces":" pièce"),surf=n=>fr(n)+" m²",
 nom=l=>/^\d/.test(l.no)?"Appartement "+l.no:l.f.v=="penthouse"?"Le Penthouse":"Lot "+l.no;

// Résumé par étage sur la carte déjà présente
for(const f of F){const l=L.filter(x=>x.f==f);if(!l.length)continue;const n=l.filter(x=>x.ok).length,h=(f.l2.match(/^À [\d,]+ m de haut/)||[""])[0];f.r=!n;f.partage=l.length>1;
 if(l.length==1){const x=l[0];f.l1=`${pcs(x.p)}, ${surf(x.s)}${x.se?` et ${surf(x.se)} de ${esc(x.ext.toLowerCase())}`:""}`;f.l2=(h?h+", ":"")+euros(x.prix);f.s=x.ok?"Disponible, cliquez pour entrer":esc(x.st)+", cliquez pour visiter"}
 else{const p=[...new Set(l.map(x=>x.p))].sort((a,b)=>a-b),d=l.filter(x=>x.ok&&x.prix!=null).map(x=>x.prix);f.l1=`${l.length} appartements de ${p.length>1?p[0]+" à "+pcs(p.at(-1)):pcs(p[0])}`;f.l2=(h?h:"")+(d.length?`, dès ${euros(Math.min(...d))}`:"");f.s=n?`${n} disponible${n>1?"s":""} sur ${l.length}, cliquez pour visiter`:"Complet, cliquez pour visiter"}}

// Critères
const C={max:null,p:new Set,e:"",x:new Set},exts=[...new Set(L.map(l=>l.ext).filter(Boolean))],etages=[...new Set(L.map(l=>l.f))].sort((a,b)=>rang(a)-rang(b)),nums=etages.filter(f=>f.v=="etage").map(f=>+f.id),haut=Math.max(...nums);
const plages=[];for(let i=1;i<=haut;i+=4)plages.push([i,Math.min(haut,i+3)]);
const bon={budget:l=>C.max==null||l.prix!=null&&l.prix<=C.max,p:l=>!C.p.size||C.p.has(l.p),e:l=>{if(!C.e)return true;const m=C.e.split("-");return m[1]?l.f.v=="etage"&&+l.f.id>=+m[0]&&+l.f.id<=+m[1]:l.f.id==C.e},x:l=>!C.x.size||C.x.has(l.ext)};
const actif_=()=>C.max!=null||C.p.size||C.e||C.x.size;
function ecarts(l){const o=[];let k=0;
 if(!bon.p(l)){o.push(pcs(l.p));k+=Math.min(...[...C.p].map(p=>Math.abs(p-l.p)))*2}
 if(!bon.e(l)){const m=C.e.split("-");o.push(ou(l.f));k+=Math.min(...m.map(v=>Math.abs((+v||haut+1)-(+l.f.id||haut+1))))*.5}
 if(!bon.x(l)){o.push(l.ext?l.ext.toLowerCase():"sans extérieur");k+=1}
 if(!bon.budget(l)){o.push(l.prix==null?"prix sur demande":fr(l.prix-C.max)+"\u00a0€ au-dessus du budget");k+=l.prix==null?5:Math.min(9,(l.prix-C.max)/Math.max(C.max,1)*4)}
 return{o,k:o.length*10+k}}

// Panneau
const RP=document.createElement("div");RP.className="rp ui h";RP.hidden=true;const large=()=>innerWidth>900;
RP.innerHTML=`<button type="button" aria-expanded="false" aria-controls="rf"><span>Trouver un appartement</span><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4l4 4 4-4"/></svg></button>
<div class="rf" id="rf" role="search"><div class="crit">
<div class="duo"><label>Budget maximum<input id="rb" inputmode="numeric" autocomplete="off" placeholder="Ex. 900 000 €"></label><label>Étage<select id="re_"><option value="">Tous</option>${plages.length>1?plages.map(([a,b])=>`<option value="${a}-${b}">${a==b?a:`De ${a} à ${b}`}</option>`).join(""):""}${etages.map(f=>`<option value="${f.id}">${f.v=="etage"?ordinal(+f.id)+" étage":esc(f.name)}</option>`).join("")}</select></label></div>
<fieldset><legend>Pièces</legend><div class="puces" data-c="p">${[...new Set(L.map(l=>l.p))].sort((a,b)=>a-b).map(p=>`<button type="button" aria-pressed="false" data-v="${p}" aria-label="${pcs(p)}">${p}</button>`).join("")}</div></fieldset>
${exts.length?`<fieldset><legend>Extérieur</legend><div class="puces" data-c="x">${exts.map(x=>`<button type="button" aria-pressed="false" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div></fieldset>`:""}</div>
<div class="bilan"><div role="status"></div><button type="button" class="efface" hidden>Effacer</button></div><ul></ul>${EXEMPLE?`<p class="ex">${EXEMPLE}</p>`:""}<button type="button" class="cta voir">Voir sur la tour</button></div>`;
app.append(RP);const R$=s=>RP.querySelector(s),ouvrir=v=>{RP.classList.toggle("open",v);R$("button").setAttribute("aria-expanded",v)};

// Fiche
const FI=document.createElement("div");FI.id="fiche";FI.className="ui h";FI.hidden=true;FI.setAttribute("role","dialog");FI.setAttribute("aria-label","Fiche de l'appartement");app.append(FI);
const croix='<svg viewBox="0 0 16 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 2l12 12M14 2L2 14"/></svg>';
let lot=null,liste=[],proches=false;
function fiche(l){lot=l;app.classList.toggle("fiche-on",!!l);FI.hidden=!l||view!="tour";marque();if(!l)return;
 FI.classList.toggle("pris",!l.ok);const pdf=/\.pdf$/i.test(l.plan);
 FI.innerHTML=`<button type="button" class="x" aria-label="Fermer la fiche">${croix}</button><h2>${esc(nom(l))}</h2><p class="etat">${esc(l.st)}, ${ou(l.f)}</p><p class="prix">${euros(l.prix)}</p>
<dl><div><dt>Pièces</dt><dd>${l.p}</dd></div><div><dt>Surface</dt><dd>${surf(l.s)}</dd></div>${l.ext?`<div><dt>${esc(l.ext)}</dt><dd>${l.se?surf(l.se):"Oui"}</dd></div>`:""}</dl>
${l.plan?pdf?`<a class="plan" href="${esc(l.plan)}" target="_blank" rel="noopener">Ouvrir le plan (PDF)</a>`:`<button type="button" class="plan"><img src="${esc(l.plan)}" alt="Plan : ${esc(nom(l))}, ${pcs(l.p)}, ${surf(l.s)}">Agrandir le plan</button>`:""}
<div class="actes">${l.ok?'<button type="button" class="cta">Réserver une visite</button>':""}<button type="button" class="sec2">${l.f.partage?"Visiter un étage aménagé":"Visiter l'appartement"}</button></div>${EXEMPLE?`<p class="ex">${EXEMPLE}${l.f.partage?" La visite montre un étage entier, pas cet appartement.":""}</p>`:""}`;
 FI.scrollTop=0;FI.querySelector(".x").onclick=()=>ferme();FI.querySelector(".sec2").onclick=()=>enter(l.f);
 const p=FI.querySelector("button.plan");if(p)p.onclick=()=>grand(l);const c=FI.querySelector(".cta");if(c)c.onclick=()=>{let o=$("#want option[data-lot]");if(!o){o=document.createElement("option");o.dataset.lot=1;$("#want").prepend(o)}o.value="lot";o.textContent=nom(l)+", "+ou(l.f);$("#want").value="lot";$("#msg").textContent="";$("#book").classList.add("on");$("#book input").focus()}}
function ferme(){const l=lot;fiche(null);if(l&&large())[...RP.querySelectorAll("li button")].find(b=>b.l==l)?.focus({preventScroll:true})}
let GP=null;function grand(l){GP=document.createElement("div");GP.id="grandplan";GP.innerHTML=`<div role="dialog" aria-modal="true" aria-label="Plan agrandi"><b>${esc(nom(l))}, ${pcs(l.p)}</b><button type="button" class="x" aria-label="Fermer le plan">${croix}</button><img src="${esc(l.plan)}" alt="Plan : ${esc(nom(l))}"></div>`;GP.onclick=e=>{if(e.target==GP)petit()};GP.querySelector(".x").onclick=petit;app.append(GP);GP.querySelector(".x").focus()}
function petit(){GP?.remove();GP=null;FI.querySelector(".plan")?.focus()}

// Tour : ce qui correspond reste éclairé, le reste s'assombrit
const NS=svg.namespaceURI,G=document.createElementNS(NS,"g");G.id="lots";svg.append(G);
const DF=document.createElementNS(NS,"defs");svg.prepend(DF);if(has("masque")){const m=document.createElementNS(NS,"mask"),i=document.createElementNS(NS,"image");m.id="mtour";m.setAttribute("maskUnits","userSpaceOnUse");for(const e of[m,i])for(const[k,v]of[["x",0],["y",0],["width",IW],["height",IH]])e.setAttribute(k,v);m.style.maskType="alpha";i.setAttribute("href",url("masque",true));m.append(i);DF.append(m)}
const trace=(f,a,b,m=0)=>{const N=12,c=(f.x0+f.x1)/2,h=(f.x1-f.x0)/2,u0=2*a/100-1+m/h,u1=2*b/100-1-m/h,p=[],q=(u,y)=>[1000+c+u*h,130+y-f.k*Math.pow(Math.abs(u),7)];for(let i=0;i<=N;i++)p.push(q(u0+(u1-u0)*i/N,f.y0+m));for(let i=N;i>=0;i--)p.push(q(u0+(u1-u0)*i/N,f.y1-m));return"M"+p.map(v=>v.map(n=>n.toFixed(1)).join()).join("L")+"Z"};
const el=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};
function eclaire(){G.replaceChildren();if(!actif_()&&!lot)return;const V=new Set(actif_()?liste:[]);if(lot)V.add(lot);
 const O=el("g",has("masque")?{mask:"url(#mtour)"}:{},G);for(const f of F)if(!L.some(l=>l.f==f))el("path",{class:"off",d:"M"+f.p.map(q=>q.join()).join("L")+"Z"},O);
 for(const l of L)if(!V.has(l))el("path",{class:"off",d:trace(l.f,l.g,l.d)},O);
 const t=Math.min(40,12.5/((hp&&hp.s)||.5));
 for(const l of V){const c="oui"+(l.ok?"":" pris")+(proches&&actif_()?" proche":""),e=el("path",{class:c,d:trace(l.f,l.g,l.d,3),tabindex:0,role:"button","aria-label":`${nom(l)}, ${pcs(l.p)}, ${euros(l.prix)}, ${l.st}`},G);e.l=l;
  e.onclick=()=>{if(!moved&&!busy)fiche(l)};e.onkeydown=k=>{if(k.key=="Enter"||k.key==" "){k.preventDefault();k.stopPropagation();fiche(l)}};e.onmouseenter=()=>survol(l,true);e.onmouseleave=()=>survol(l,false)}
 for(const l of V){const g=el("g",{class:l.ok?"prix":"prix pris"},G),u=(l.g+l.d)/100-1,x=1000+(l.f.x0+l.f.x1)/2+u*(l.f.x1-l.f.x0)/2,y=130+(l.f.y0+l.f.y1)/2-l.f.k*Math.pow(Math.abs(u),7)-4,b=court(l.prix),w=b.length*t*.56+t*.9,r=el("rect",{x:x-w/2,y:y-t*.8,width:w,height:t*1.6,rx:t*.5},g);el("text",{x,y:y+t*.36,"font-size":t},g).textContent=b;g.l=l}
 marque()}
function survol(l,v){for(const e of G.querySelectorAll(".oui"))if(e.l==l)e.classList.toggle("vu",v||l==lot);for(const b of RP.querySelectorAll("li button"))if(b.l==l){b.classList.toggle("vu",v);}}
function marque(){for(const g of G.querySelectorAll(".prix"))g.classList.toggle("choisi",g.l==lot);for(const e of G.querySelectorAll(".oui"))e.classList.toggle("vu",e.l==lot);for(const b of RP.querySelectorAll("li button")){b.classList.toggle("choisi",b.l==lot);b.setAttribute("aria-current",b.l==lot)}}

function cherche(){const ok=L.filter(l=>bon.budget(l)&&bon.p(l)&&bon.e(l)&&bon.x(l)),prix=l=>l.prix??1e12;proches=!ok.length;
 liste=proches?L.filter(l=>l.ok).map(l=>[l,ecarts(l).k]).sort((a,b)=>a[1]-b[1]).slice(0,3).map(a=>a[0]):ok.sort((a,b)=>b.ok-a.ok||prix(a)-prix(b));
 if(lot&&!liste.includes(lot))fiche(null);
 const n=liste.filter(l=>l.ok).length,B=R$(".bilan div"),dispo_=L.filter(l=>l.ok&&l.prix!=null).map(l=>l.prix),min=Math.min(...dispo_);
 B.innerHTML=proches?`Aucun appartement ne correspond<small>${C.max!=null&&C.max<min?`Premier prix disponible : ${euros(min)}. `:""}${liste.length>1?"Les plus proches :":liste.length?"Le plus proche :":""}</small>`:`${liste.length} appartement${liste.length>1?"s":""}<small>${n==liste.length?(n>1?"Tous disponibles":"Disponible"):n?`${n} disponible${n>1?"s":""}`:"Aucun disponible"}</small>`;
 R$(".efface").hidden=!actif_();R$(".voir").textContent=actif_()&&liste.length?"Voir sur la tour":"Revenir à la tour";
 R$("button span").textContent=!actif_()?"Trouver un appartement":proches?"Recherche : aucun résultat exact":`Recherche : ${liste.length} appartement${liste.length>1?"s":""}`;
 const U=R$("ul");U.replaceChildren(...liste.map(l=>{const i=document.createElement("li"),b=document.createElement("button");b.type="button";b.l=l;if(!l.ok)b.className="pris";
  b.innerHTML=`<b>${esc(l.no)}</b><span>${pcs(l.p)}, ${surf(l.s)}</span><em>${euros(l.prix)}</em><small>${proches?esc(ecarts(l).o.join(", ")):`${ou(l.f)}${l.ext?", "+esc(l.ext.toLowerCase()):""}${l.ok?"":", "+esc(l.st.toLowerCase())}`}</small>`;
  b.onclick=()=>fiche(l);b.onmouseenter=()=>survol(l,true);b.onmouseleave=()=>survol(l,false);i.append(b);return i}));U.scrollTop=0;if(actif_()&&liste.length&&!lot)pick(liste[0].f);eclaire()}

const RB=R$("#rb"),lit_=()=>{const t=RB.value.toLowerCase(),m=/\d\s*(m|k)/.exec(t);if(m){const n=nombre(t);return n==null?null:Math.round(n*(m[1]=="k"?1e3:1e6))}const n=t.replace(/[.,]\d{1,2}(?!\d)/,"").replace(/\D/g,"");return n?+n:null};
RB.oninput=()=>{C.max=lit_();cherche()};RB.onblur=()=>{if(C.max!=null)RB.value=fr(C.max)+" €"};RB.onfocus=()=>RB.select();RB.onkeydown=e=>{if(e.key=="Enter")RB.blur()};
R$("#re_").onchange=e=>{C.e=e.target.value;cherche()};
RP.querySelectorAll(".puces button").forEach(b=>b.onclick=()=>{const k=b.parentNode.dataset.c,v=k=="p"?+b.dataset.v:b.dataset.v,on=!C[k].has(v);on?C[k].add(v):C[k].delete(v);b.setAttribute("aria-pressed",on);cherche()});
R$(".efface").onclick=()=>{C.max=null;C.e="";C.p.clear();C.x.clear();RB.value="";R$("#re_").value="";RP.querySelectorAll(".puces button").forEach(b=>b.setAttribute("aria-pressed",false));cherche()};
R$("button").onclick=()=>ouvrir(!RP.classList.contains("open"));R$(".voir").onclick=()=>ouvrir(false);RP.addEventListener("click",e=>{if(e.target==RP)ouvrir(false)});

// Échap ferme d'abord ce qui est ouvert ici, avant le comportement général de la maquette
addEventListener("keydown",e=>{if(e.key!="Escape"||$("#book").classList.contains("on"))return;if(GP)petit();else if(view!="tour"||busy)return;else if(lot)ferme();else if(!large()&&RP.classList.contains("open"))ouvrir(false);else return;e.stopImmediatePropagation()},true);
function vue(){const t=view=="tour";RP.hidden=!t;FI.hidden=!t||!lot;if(view=="etage"&&floor&&floor.partage&&large())$("#hint").textContent="Cliquez sur un numéro pour entrer dans la pièce. Aménagement d'exemple sur un étage entier."}
addEventListener("vue",vue);let tR=0;addEventListener("resize",()=>{clearTimeout(tR);tR=setTimeout(eclaire,120)});
app.classList.add("rech");ouvrir(large());cherche();fit();vue();if(view=="tour"&&!busy&&sel)pick(sel);
})();
