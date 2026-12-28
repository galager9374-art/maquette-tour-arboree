// Dessine les plans d'exemple dans plans/*.svg. Lancer : node outils/plans.mjs
// Cotes en mètres, façade en bas. Une porte = [charnière x, y, sens de l'ouverture x, y, battant x, y] ; sans battant = passage libre.
import {writeFileSync} from "node:fs";
const r=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const P={
"3p-angle":{w:6.5,h:10.5,t:24,ext:"Terrasse",cote:"g",f:.36,
 p:[["Chambre 1",r(0,0,3.9,3.1)],["Bains",r(3.9,0,1.7,3.1)],["WC",r(5.6,0,.9,3.1)],["Entrée",r(2.9,3.1,3.6,1.2)],["Chambre 2",r(0,3.1,2.9,3.6)],["Séjour, cuisine",[[2.9,4.3],[6.5,4.3],[6.5,10.5],[0,10.5],[0,6.7],[2.9,6.7]],3.6,8.1]],
 d:[[6.5,3.3,0,1,-1,0],[3,3.1,1,0,0,-1],[4.2,3.1,1,0,0,-1],[5.7,3.1,.7,0,0,-1],[2.9,3.25,0,1,-1,0],[3.6,4.3,1.6,0]],
 v:[[0,.7,0,2.4],[0,4,0,5.8],[0,7.4,0,9.6],[.6,10.5,3,10.5],[3.6,10.5,6,10.5]],
 m:[[.15,.75,2,1.6],[.15,4.1,1.9,1.4],[4.05,.15,.7,1.7],[5.8,4.6,.6,2.8],[.3,7.3,.9,2.2],[2.6,9.1,1.6,.85]]},
"2p-centre":{w:5.6,h:8,t:10,ext:"Balcon",f:.34,
 p:[["Bains",r(0,0,2.6,2.4)],["Entrée",r(2.6,0,1.7,2.4)],["Rangt",r(4.3,0,1.3,2.4)],["Chambre",r(0,3.8,2.6,4.2)],["Séjour, cuisine",[[0,2.4],[5.6,2.4],[5.6,8],[2.6,8],[2.6,3.8],[0,3.8]],4.05,4.9]],
 d:[[3,0,1,0,0,1],[2.6,.5,0,1,-1,0],[4.3,.6,0,1,1,0],[2.9,2.4,1.1,0],[2.6,4,0,1,-1,0]],
 v:[[.5,8,2.1,8],[3,8,5.2,8]],
 m:[[.15,.15,.75,1.7],[.15,5.6,2,1.6],[.15,2.55,2.1,.6],[4.75,5.6,.7,2],[3,6.6,1,.75]]},
"4p-angle":{w:7.5,h:10.9,t:30,ext:"Terrasse",cote:"d",f:.38,
 p:[["Bains",r(0,0,1.9,3.2)],["Douche",r(1.9,0,1.4,3.2)],["Suite",r(3.3,0,4.2,3.2)],["Entrée",r(0,3.2,4.5,1.2)],["Chambre 2",r(4.5,3.2,3,3.5)],["Chambre 3",r(4.5,6.7,3,4.2)],["Séjour, cuisine",r(0,4.4,4.5,6.5),2.5,7.4]],
 d:[[0,3.35,0,1,1,0],[.5,3.2,1,0,0,-1],[3.3,1.9,0,1,-1,0],[3.5,3.2,1,0,0,-1],[4.5,3.35,0,1,1,0],[4.5,6.9,0,1,1,0],[1.2,4.4,1.8,0]],
 v:[[7.5,.7,7.5,2.5],[7.5,4,7.5,5.9],[7.5,7.6,7.5,9.9],[5,10.9,7,10.9],[.6,10.9,3.9,10.9]],
 m:[[5.3,.75,2,1.6],[5.45,4.6,1.9,1.4],[5.45,8.5,1.9,1.4],[.15,.15,.75,1.7],[.15,4.9,.6,3],[1.2,8.4,2.1,.9],[1.4,9.7,1.6,.8]]},
"3p-centre":{w:8,h:7.8,t:12,ext:"Balcon",f:.36,
 p:[["Bains",r(0,0,2.5,2.5)],["Entrée",r(2.5,0,3,2.5)],["Douche, WC",r(5.5,0,2.5,2.5)],["Chambre 1",r(0,3.9,2.5,3.9)],["Chambre 2",r(5.5,3.9,2.5,3.9)],["Séjour, cuisine",[[0,2.5],[8,2.5],[8,3.9],[5.5,3.9],[5.5,7.8],[2.5,7.8],[2.5,3.9],[0,3.9]],4,4.8]],
 d:[[3.5,0,1,0,0,1],[2.5,.7,0,1,-1,0],[5.5,.7,0,1,1,0],[3.2,2.5,1.6,0],[2.5,4.1,0,1,-1,0],[5.5,4.1,0,1,1,0]],
 v:[[.4,7.8,2.1,7.8],[3,7.8,5,7.8],[5.9,7.8,7.6,7.8]],
 m:[[.15,.15,.75,1.7],[7.1,.15,.75,1.1],[.15,5.6,1.9,1.4],[5.95,5.6,1.9,1.4],[5.5,2.65,2.3,.6],[2.9,6,2.1,.85],[.6,2.75,1.3,.8]]},
"2p-angle":{w:4.1,h:10.7,t:22,ext:"Terrasse",cote:"d",f:.36,
 p:[["Chambre",r(0,0,4.1,3.2)],["Entrée",r(0,3.2,1.5,2.2)],["Bains",r(1.5,3.2,2.6,2.2)],["Séjour, cuisine",r(0,5.4,4.1,5.3),2.2,7.5]],
 d:[[0,3.9,0,1,1,0],[.3,3.2,1,0,0,-1],[1.5,4.2,0,1,1,0],[.25,5.4,1,0]],
 v:[[4.1,.7,4.1,2.5],[4.1,6.2,4.1,9.6],[.6,10.7,3.5,10.7]],
 m:[[1.95,.75,2,1.6],[2.2,3.35,1.7,.75],[1.6,5.55,2.3,.6],[.2,8.4,.9,2],[1.7,8.8,.8,1.2]]},
"etage-entier":{w:20,h:10.6,t:64,ext:"Terrasse",cote:"gd",f:.62,
 p:[["Cuisine",r(0,0,6.2,4.2)],["Entrée",r(6.2,0,2.8,4.2)],["Bureau",r(9,0,3.2,4.2)],["Dressing",r(12.2,0,2.4,4.2)],["Bains",r(14.6,0,5.4,4.2)],["Salon",r(0,4.2,6.6,6.4)],["Salle à manger",r(6.6,4.2,6.4,6.4)],["Suite",r(13,4.2,7,6.4)]],
 d:[[7.1,0,1,0,0,1],[9.4,4.2,1,0,0,-1],[13.3,4.2,1,0,0,-1],[14.6,2.6,0,1,1,0],[1.5,4.2,3.6,0],[6.6,4.7,0,5.2],[6.8,4.2,1.7,0],[13,4.8,0,1,1,0]],
 v:[[0,1,0,3],[0,5.5,0,9],[20,1,20,3],[20,5.5,20,9],[1,10.6,5.5,10.6],[7.5,10.6,12,10.6],[14,10.6,19,10.6]],
 m:[[.2,.2,5.7,.65],[1.4,2.3,3,1],[17,.4,2.2,1],[15.4,5.1,2.2,2.2],[1,8.3,4,1.1],[8,8,3.6,1.3],[9.5,.3,2.2,.7],[12.4,.3,.6,2.6]]},
"penthouse":{w:20,h:11.5,t:120,ext:"Terrasse avec piscine",cote:"gd",f:.62,
 p:[["Cuisine",r(0,0,6.2,4.4)],["Entrée",r(6.2,0,3,4.4)],["Spa",r(9.2,0,3.2,4.4)],["Dressing",r(12.4,0,2.4,4.4)],["Bains",r(14.8,0,5.2,4.4)],["Salle à manger",r(0,4.4,6.4,7.1)],["Grand salon",r(6.4,4.4,6.8,7.1)],["Suite",r(13.2,4.4,6.8,7.1)]],
 d:[[7.2,0,1,0,0,1],[9.7,4.4,1,0,0,-1],[13.4,4.4,1,0,0,-1],[14.8,2.8,0,1,1,0],[1.5,4.4,3.6,0],[6.4,5,0,5.6],[6.8,4.4,1.8,0],[13.2,5,0,1,1,0]],
 v:[[0,1,0,3],[0,5.7,0,9.8],[20,1,20,3],[20,5.7,20,9.8],[1,11.5,5.4,11.5],[7.4,11.5,12.2,11.5],[14.2,11.5,19,11.5]],
 m:[[.2,.2,5.7,.65],[1.4,2.4,3,1],[9.8,.5,2,1.3],[17,.4,2.2,1],[15.5,5.4,2.2,2.2],[1.5,9.3,3.2,1.2],[8,9.4,3.6,1.1],[12.6,.3,.6,2.8]]}
};
const nb=n=>(Math.round(n*10+1e-6)/10).toFixed(1).replace(".",",").replace(",0",""),aire=q=>Math.abs(q.reduce((s,[x,y],i)=>{const[a,b]=q[(i+1)%q.length];return s+x*b-a*y},0))/2;
function dessine(nom,o,miroir){
 const {w,h,f}=o,grand=w>12,te=grand?2.2:1.35,X=x=>miroir?w-x:x,S=v=>miroir?-v:v,c=miroir?{g:"d",d:"g"}[o.cote]:o.cote||"",g=/g/.test(c)?te:.35,d=/d/.test(c)?te:.35,pts=q=>q.map(([x,y])=>X(x).toFixed(2)+","+y).join(" ");
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-g} -.35 ${(w+g+d).toFixed(2)} ${(h+te+.7).toFixed(2)}" width="${Math.round((w+g+d)*60)}" height="${Math.round((h+te+.7)*60)}" font-family="system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif" fill="#17140f">`;
 const xa=-(g>1?te-.1:0),xb=w+(d>1?te-.1:0),yh=g>1||d>1?.6:h;
 s+=`<path d="M${xa} ${g>1?yh:h}V${h+te-.6}Q${xa} ${h+te} ${xa+.6} ${h+te}H${xb-.6}Q${xb} ${h+te} ${xb} ${h+te-.6}V${d>1?yh:h}H${w}V${h}H0V${g>1?yh:h}Z" fill="#dfe5d3" stroke="#8a9a78" stroke-width=".06"/>`;
 s+=`<rect width="${w}" height="${h}" fill="#fffdf8"/>`;
 for(const[x,y,a,b]of o.m)s+=`<rect x="${(miroir?w-x-a:x).toFixed(2)}" y="${y}" width="${a}" height="${b}" rx=".1" fill="#f1ebdf" stroke="#c3b8a4" stroke-width=".04"/>`;
 for(const[,q]of o.p)s+=`<polygon points="${pts(q)}" fill="none" stroke="#17140f" stroke-width=".11"/>`;
 s+=`<rect width="${w}" height="${h}" fill="none" stroke="#17140f" stroke-width=".24"/>`;
 for(const[a,b,x,y]of o.v)s+=`<path d="M${X(a).toFixed(2)} ${b}L${X(x).toFixed(2)} ${y}" stroke="#fffdf8" stroke-width=".13"/><path d="M${X(a).toFixed(2)} ${b}L${X(x).toFixed(2)} ${y}" stroke="#5f7f96" stroke-width=".05"/>`;
 for(const[x,y,a,b,i,j]of o.d){const l=i==null?1:.85*Math.min(1,Math.hypot(a,b)),k=i==null?1:.85,A=S(a)*k,B=b*k;s+=`<path d="M${X(x).toFixed(2)} ${y}l${A.toFixed(2)} ${B.toFixed(2)}" stroke="#fffdf8" stroke-width=".28"/>`;
  if(i!=null){const I=S(i)*l,J=j*l;s+=`<path d="M${(X(x)+A).toFixed(2)} ${(y+B).toFixed(2)}A${l} ${l} 0 0 ${A*J-B*I>0?1:0} ${(X(x)+I).toFixed(2)} ${(y+J).toFixed(2)}L${X(x).toFixed(2)} ${y}" fill="none" stroke="#17140f" stroke-width=".05"/>`}}
 for(const[n,q,cx,cy]of o.p){const xs=q.map(a=>a[0]),ys=q.map(a=>a[1]),lx=X(cx??(Math.min(...xs)+Math.max(...xs))/2),ly=cy??(Math.min(...ys)+Math.max(...ys))/2,L=Math.max(...xs)-Math.min(...xs),t=Math.min(f,(L-.25)/(n.length*.56),(L-.2)/((nb(aire(q)).length+3)*.5)),halo=`stroke="#fffdf8" stroke-width=".16" paint-order="stroke" stroke-linejoin="round"`;
  s+=`<text x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" text-anchor="middle" font-size="${t.toFixed(2)}" font-weight="650" ${halo}>${n}</text><text x="${lx.toFixed(2)}" y="${(ly+t*1.25).toFixed(2)}" text-anchor="middle" font-size="${(t*.92).toFixed(2)}" ${halo}>${nb(aire(q))} m²</text>`}
 s+=`<text x="${w/2}" y="${(h+te/2+f*.45).toFixed(2)}" text-anchor="middle" font-size="${f}" font-weight="600">${o.ext} ${o.t} m²</text></svg>`;
 writeFileSync(new URL(`../plans/${nom}.svg`,import.meta.url),s);
 console.log(nom,o.p.reduce((a,[,q])=>a+aire(q),0).toFixed(2),(w*h).toFixed(2))}
for(const k in P)dessine(k,P[k]);
dessine("4p-angle-gauche",P["4p-angle"],true);
