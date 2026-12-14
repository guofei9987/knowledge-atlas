/* Procedural world-space scenery. Each object is decorative, never a catalogue node.
   Model and world coordinates share the same right-handed Y-up convention.
   Paths and spheres are projected using the same camera as the actual knowledge stars. */
(function(){
"use strict";
const TAU=Math.PI*2;
const rgb=(hex,a)=>"rgba("+parseInt(hex.slice(1,3),16)+","+parseInt(hex.slice(3,5),16)+","+parseInt(hex.slice(5,7),16)+","+a+")";
const rotate=(p,a,b)=>{const x=p[0]*Math.cos(a)-p[2]*Math.sin(a),z=p[0]*Math.sin(a)+p[2]*Math.cos(a);return [x,p[1]*Math.cos(b)-z*Math.sin(b),p[1]*Math.sin(b)+z*Math.cos(b)];};
const sample=(fn,n=80)=>Array.from({length:n+1},(_,i)=>fn(i/n*TAU,i/n));

const expMode=10;
const mix=(a,b,t)=>a+(b-a)*t,clamp01=x=>Math.max(0,Math.min(1,x)),mul=(p,s)=>p.map(x=>x*s),plus=(a,b)=>a.map((x,i)=>x+b[i]),dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const world=(p,d)=>({x:d.center.x+p[0],y:d.center.y+p[1],z:d.center.z+p[2]}),local=(p,d)=>[p.x-d.center.x,p.y-d.center.y,p.z-d.center.z];
const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
const spherePoint=(i,n)=>{const y=1-2*(i+.5)/n,r=Math.sqrt(Math.max(0,1-y*y)),a=i*Math.PI*(3-Math.sqrt(5));return [r*Math.cos(a),y,r*Math.sin(a)];};
function geometry(d,n,astro){
 const paths=[],surfaces=[],R=d.radius,rand=rng(20261214+d.seedIndex*171);
 const path=(points,alpha=.68,color=d.color)=>paths.push({points,alpha,color,width:.8});
 const curve=(f,m=100,a=.68,c=d.color)=>path(Array.from({length:m+1},(_,i)=>f(i/m)),a,c);
 const ring=(r,y=0,a=0,b=0,sides=96)=>curve(t=>rotate([r*Math.cos(t*TAU),y,r*Math.sin(t*TAU)],a,b),sides,.58);
 const shell=(r,c=[0,0,0],flat=1)=>surfaces.push({r,c,flat});
 const cube=(c,s)=>{const v=Array.from({length:8},(_,i)=>plus(c,[i&1?s:-s,i&2?s:-s,i&4?s:-s]));for(let i=0;i<8;i++)for(let bit=1;bit<=4;bit*=2)if(!(i&bit))path([v[i],v[i|bit]],.55);};
 const helix=()=>{for(let j=0;j<2;j++)curve(t=>[.36*Math.cos(TAU*2.2*t+j*Math.PI),1.8*t-.9,-.36*Math.sin(TAU*2.2*t+j*Math.PI)],180,.8);};
 const lorenz=()=>{let p=[.1,0,0];const pts=[],f=([x,y,z])=>[10*(y-x),x*(28-z)-y,x*y-8*z/3],dt=.008;for(let i=0;i<4400;i++){const a=f(p),b=f(plus(p,mul(a,dt/2))),c=f(plus(p,mul(b,dt/2))),e=f(plus(p,mul(c,dt)));p=plus(p,mul(plus(plus(a,mul(b,2)),plus(mul(c,2),e)),dt/6));if(i>750&&i%5===0)pts.push([p[0]/23,(p[2]-26)/29,p[1]/32]);}path(pts,.32);};
 if(!astro)switch(d.id){
 case "career":for(let j=0;j<6;j++){const a=j*TAU/6,c=[.62*Math.cos(a),0,.62*Math.sin(a)],v=[[-.11,-.42,-.11],[.11,-.42,-.11],[.11,-.42,.11],[-.11,-.42,.11]].map(p=>plus(c,rotate(p,a,0))),top=plus(c,[0,.65,0]);path([...v,v[0]]);for(const p of v)path([p,top]);}ring(.85,-.42);break;
 case "math":{const fract=(c,s,k)=>{cube(c,s);if(k)for(let j=0;j<3;j++)fract(plus(c,[s*1.7*Math.cos(j*TAU/3),s*.45,s*1.7*Math.sin(j*TAU/3)]),s*.4,k-1);};fract([0,-.16,0],.28,2);for(let j=0;j<3;j++)curve(t=>rotate([(.12+.76*t)*Math.cos(t*TAU*2),0,(.12+.76*t)*Math.sin(t*TAU*2)],j*TAU/3,.5),150,.45);break;}
 case "cs":shell(.84);for(let j=0;j<3;j++)ring(.90,0,j*1.05,j*.88);break;
 case "ai":{const v=Array.from({length:15},(_,i)=>mul(spherePoint(i,15),.72));const seen=new Set();for(let i=0;i<v.length;i++){for(const {j} of v.map((p,j)=>({j,r:dist(p,v[i])})).filter(x=>x.j!==i).sort((a,b)=>a.r-b.r).slice(0,3)){const k=[Math.min(i,j),Math.max(i,j)].join(":");if(!seen.has(k)){seen.add(k);path([v[i],v[j]],.45);}}shell(.095,v[i]);}break;}
 case "sec":for(let k=0;k<3;k++)for(let j=0;j<3;j++)ring(.48+k*.20,0,j*1.05,j*1.02,6);break;
 case "econ":for(let j=0;j<5;j++)curve(t=>[.82*Math.sin(TAU*t),.35*Math.sin(2*TAU*t+j*.8),.70*Math.cos(TAU*t+j*.48)],160);break;
 case "soc":for(let j=0;j<5;j++){const a=j*TAU/5,c=[.60*Math.cos(a),-.36,.60*Math.sin(a)];for(let k=0;k<3;k++)cube(plus(c,[0,k*.24,0]),.17-k*.035);}break;
 case "science":for(let j=0;j<5;j++)ring(.82,0,j*TAU/5,j*.6);break;
 case "mind":lorenz();break;
 case "health":helix();break;
 case "culture":for(let j=0;j<6;j++){const a=j*TAU/6,c=[.58*Math.cos(a),.09*Math.sin(j*2),.58*Math.sin(a)],v=Array.from({length:5},(_,i)=>plus(c,[.19*Math.cos(i*TAU/5),0,.19*Math.sin(i*TAU/5)])),top=plus(c,[0,.40,0]),bot=plus(c,[0,-.32,0]);for(let i=0;i<5;i++)path([top,v[i],v[(i+1)%5],bot],.58,["#fbc3ff","#a9a4ff","#79dfff","#ffb1ca","#b1ffe4"][i]);}break;
 }else switch(d.id){
 case "career":for(let j=0;j<3;j++)ring(.45+j*.18,(j-1)*.23,0,.13);break;
 case "math":for(let j=0;j<3;j++)curve(t=>rotate([(.08+.78*t)*Math.cos(t*TAU*2.2),.24*Math.sin(TAU*t),(.08+.78*t)*Math.sin(t*TAU*2.2)],j*TAU/3,.38),160,.20);break;
 case "cs":shell(.52);shell(.83);break;
 case "ai":{const v=Array.from({length:9},(_,i)=>mul(spherePoint(i,9),.62));for(let i=0;i<v.length;i++){shell(.14,v[i]);path([v[i],v[(i+1)%v.length]],.20);path([v[i],[0,0,0]],.15);}break;}
 case "sec":shell(.40);shell(.68);shell(.92);break;
 case "econ":for(let j=0;j<4;j++)curve(t=>rotate([.84*Math.sin(TAU*t),.18*Math.sin(TAU*t*2+j),.65*Math.cos(TAU*t+j*.38)],j*.34,.3),160,.2);break;
 case "soc":for(let j=0;j<6;j++){const a=j*TAU/6;shell(.20,[.58*Math.cos(a),.17*Math.sin(j*2),.58*Math.sin(a)]);}break;
 case "science":for(let j=0;j<6;j++)ring(.18+j*.13,0,0,.28);break;
 case "mind":lorenz();break;
 case "health":helix();break;
 case "culture":for(let j=0;j<4;j++)ring(.40+j*.13,(j-1.5)*.12,j*.44,.55);break;
 }
 if(!paths.length&&!surfaces.length)shell(.8);
 const seg=[];let L=0;for(const p of paths)for(let i=1;i<p.points.length;i++){const a=p.points[i-1],b=p.points[i],l=dist(a,b);if(l>1e-8){L+=l;seg.push({a,b,l,end:L});}}
 const ns=surfaces.length?(seg.length?Math.round(n*.66):n):0,nl=n-ns,positions=[];
 for(let i=0;i<nl;i++){const x=(i+.5)/nl*L;let lo=0,hi=seg.length-1;while(lo<hi){const m=(lo+hi)>>1;if(seg[m].end<x)lo=m+1;else hi=m;}const s=seg[lo];positions.push(s.a.map((a,j)=>mix(a,s.b[j],(x-s.end+s.l)/s.l)));}
 for(let i=0;i<ns;i++){const k=i%surfaces.length,s=surfaces[k],j=Math.floor(i/surfaces.length),m=Math.floor((ns-1-k)/surfaces.length)+1,p=spherePoint(j,m);positions.push(plus(s.c,[s.r*p[0],s.r*p[1]*s.flat,s.r*p[2]]));}
 const jitter=astro?.16:expMode===2?.18:0;
 const pp=positions.map(p=>jitter?plus(p,mul(spherePoint(Math.floor(rand()*100000),100000),jitter*Math.cbrt(rand()))):p);
 // Same scale across all fixed geometric experiments, preserving the envelope.
 const max=Math.max(1,...positions.map(p=>Math.hypot(...p)),...paths.flatMap(p=>p.points.map(q=>Math.hypot(...q))));
 const s=R*.87/max;return {positions:pp.map(p=>mul(p,s)),paths:paths.map(p=>({...p,points:p.points.map(q=>mul(q,s))})),balls:[],faces:[]};
}
function constellation(d){
 const selected=[...d.items].sort((a,b)=>Number(b.featured||b.major)-Number(a.featured||a.major)||a.index-b.index).slice(0,Math.min(d.items.length,Math.max(8,Math.ceil(Math.sqrt(d.items.length)*2.5))));
 const v=selected.map(i=>local(i.p,d)),paths=[],used=new Set(v.length?[0]:[]);
 while(used.size<v.length){let best=null;for(const i of used)for(let j=0;j<v.length;j++)if(!used.has(j)){const r=dist(v[i],v[j]);if(!best||r<best.r)best={i,j,r};}used.add(best.j);paths.push({points:[v[best.i],v[best.j]],color:d.color,alpha:.8,width:1});}
 return {paths,balls:[],faces:[]};
}
function anamorph(d,m){
 const yaw=-.42,pitch=.83,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),rand=rng(8671+d.seedIndex*27);
 const X=p=>cy*p[0]+sy*p[2],Y=p=>sy*sp*p[0]+cp*p[1]-cy*sp*p[2],Z=p=>-sy*cp*p[0]+sp*p[1]+cy*cp*p[2],inv=(x,y,z)=>[cy*x+sy*sp*y-sy*cp*z,cp*y+sp*z,sy*x-cy*sp*y+cy*cp*z];
 m.positions=m.positions.map(p=>{const z=(rand()-.5)*d.radius*1.5,k=(1050-z)/(1050-Z(p));return inv(X(p)*k,Y(p)*k,z);});m.paths=[];return m;
}
function buildExperiment(domains){return new Map(domains.map(d=>{
 if(expMode===6)return [d.id,constellation(d)];
 const n=d.items.length,astro=expMode===5||expMode===10;
 if(expMode===7){const selected=[...d.items].sort((a,b)=>Number(b.featured)-Number(a.featured)||Number(b.major)-Number(a.major)||a.index-b.index).slice(0,Math.min(n,Math.max(n?1:0,Math.round(n*.34))));const m=geometry(d,selected.length,false);selected.forEach((it,i)=>it.p=world(mul(m.positions[i],.48),d));m.paths=m.paths.map(p=>({...p,points:p.points.map(q=>mul(q,.48))}));return [d.id,m];}
 let m=geometry(d,n,astro);if(expMode===8)m=anamorph(d,m);
 d.items.forEach((it,i)=>{const p=world(m.positions[i],d);if(expMode===9){it.cluster={...it.p};it.scenery=p;}else it.p=p;});return [d.id,m];
}));}
function morph(domains,pan,zoom){if(expMode!==9)return;for(const d of domains){const r=Math.hypot(pan.x-d.center.x,pan.y-d.center.y,pan.z-d.center.z),v=clamp01((zoom-1.15)/1.25)*clamp01((2*d.radius-r)/(.95*d.radius)),w=v*v*(3-2*v);for(const it of d.items){it.p.x=mix(it.cluster.x,it.scenery.x,w);it.p.y=mix(it.cluster.y,it.scenery.y,w);it.p.z=mix(it.cluster.z,it.scenery.z,w);}}}
function drawExperiment(ctx,models,project,state){
 const d=state.selectedDomain,m=d&&models.get(d.id);if(!m||!state.opacity)return;
 const fade=state.opacity*(expMode===5||expMode===10?.38:expMode===6?.95:.60);
 ctx.save();ctx.lineJoin="round";ctx.lineCap="round";ctx.globalCompositeOperation="screen";
 for(const p of m.paths){if(p.points.length<2)continue;ctx.beginPath();p.points.forEach((v,i)=>{const q=project(world(v,d));i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);});ctx.strokeStyle=p.color;ctx.globalAlpha=fade*p.alpha;ctx.lineWidth=expMode===6?1:.75;ctx.stroke();}ctx.restore();
}
window.CosmosScenery={build:buildExperiment,draw:drawExperiment,morph};
})();