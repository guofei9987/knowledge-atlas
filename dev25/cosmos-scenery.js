/* Procedural world-space scenery. Each object is decorative, never a catalogue node.
Model and world coordinates share the same right-handed Y-up convention.
Paths and spheres are projected using the same camera as the actual knowledge stars. */
(function(){
"use strict";
const TAU=Math.PI*2;
const rgb=(hex,a)=>"rgba("+parseInt(hex.slice(1,3),16)+","+parseInt(hex.slice(3,5),16)+","+parseInt(hex.slice(5,7),16)+","+a+")";
const rotate=(p,a,b)=>{
  const x=p[0]*Math.cos(a)-p[2]*Math.sin(a),z=p[0]*Math.sin(a)+p[2]*Math.cos(a);
  return [x,p[1]*Math.cos(b)-z*Math.sin(b),p[1]*Math.sin(b)+z*Math.cos(b)];
};
const sample=(fn,n=80)=>Array.from({length:n+1},(_,i)=>fn(i/n*TAU,i/n));

function make(d){
  const paths=[],balls=[],faces=[],R=d.radius;
  let seed=991+d.seedIndex*171;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const path=(points,color=d.color,width=1,alpha=.7)=>paths.push({points,color,width,alpha});
  const ball=(p,r,color=d.color,alpha=1,hot=false)=>balls.push({p,r,color,alpha,hot});
  const face=(points,color=d.color,alpha=.24)=>faces.push({points,color,alpha});
  const ring=(r,y=0,a=0,b=0,col=d.color,width=1,alpha=.65)=>path(sample(t=>rotate([r*Math.cos(t),y,r*Math.sin(t)],a,b)),col,width,alpha);
  const cube=(center,s,ang,col=d.color)=>{
    const v=Array.from({length:8},(_,i)=>rotate([((i&1)?1:-1)*s,((i&2)?1:-1)*s,((i&4)?1:-1)*s],ang,.36).map((x,j)=>x+center[j]));
    for(let i=0;i<8;i++)for(let bit=1;bit<=4;bit*=2)if(!(i&bit))path([v[i],v[i|bit]],col,1.2,.85);
    face([v[0],v[1],v[3],v[2]],col,.28);
    face([v[1],v[3],v[7],v[5]],col,.18);
  };
  const col=d.color;
  switch(d.id){
    case "career": // Monument: illuminated obelisks, docking rings and satellites.
      ball([0,0,0],R*.24,"#b5dcff",1,true);
      for(let k=0;k<6;k++){
        const a=k*TAU/6,x=Math.cos(a)*R*.65,z=Math.sin(a)*R*.65;
        const v=[[x,-R*.28,z],[x+R*.11,-R*.28,z],[x+R*.09,R*.42,z],[x,R*.65,z],[x-R*.08,R*.42,z],[x-R*.1,-R*.28,z]];
        face(v,"#91b8ed",.5);
        path([...v,v[0]],"#d2e8ff",1.4,.9);
      }
      ring(R*.76,0,.2,.25,col,1.8);
      ring(R*.88,0,.2,.25,col,1);
      break;
    case "math": // recursive fractal, rotating nested tesseract and golden logarithmic spiral
      const fract=(p,s,depth)=>{
        cube(p,s,.28*depth,depth%2?"#e6bc79":"#a6b3ff");
        if(depth>0)for(const a of [0,TAU/3,TAU*2/3])fract([p[0]+Math.cos(a)*s*1.65,p[1]+s*.65,p[2]+Math.sin(a)*s*1.65],s*.43,depth-1);
      };
      fract([0,-R*.12,0],R*.27,2);
      for(let j=0;j<3;j++)path(sample((a,t)=>rotate([R*(.10+.82*t)*Math.cos(a*2.6),0,R*(.10+.82*t)*Math.sin(a*2.6)],j*1.2,.55),180),"#ffe3a4",1.7,.85);
      for(let j=0;j<4;j++)ring(R*(.42+j*.15),0,j*.4,j*.66,"#909fff",.8,.46);
      break;
    case "cs": // Dyson civilization: luminous sun with tiled spherical shell and orbital collectors
      ball([0,0,0],R*.29,"#ffcb76",1,true);
      for(let lat=-2;lat<=2;lat++){
        const phi=lat*.39,rr=R*.72*Math.cos(phi),y=R*.72*Math.sin(phi);
        for(let j=0;j<16;j++){
          const a=j*TAU/16,b=a+TAU/16*.72;
          const p=(t,h)=>[rr*Math.cos(t),y+h*R*.11,rr*Math.sin(t)];
          const v=[p(a,-1),p(b,-1),p(b,1),p(a,1)];
          face(v,"#28b6da",.38);
          path([...v,v[0]],"#a2f9ff",.95,.8);
        }
      }
      for(let k=0;k<3;k++)ring(R*(.78+k*.10),0,k*1.1,.22+k*.63,"#65f7ff",1.8,.88);
      for(let j=0;j<10;j++){
        const a=j*TAU/10;
        const p=[Math.cos(a)*R*.93,0,Math.sin(a)*R*.93];
        cube(p,R*.065,a,"#b1fbff");
      }
      break;
    case "ai": { // Neural tree: spaced branch origins and three-dimensional crown expansion.
      const add=(a,b)=>a.map((x,k)=>x+b[k]),mul=(a,s)=>a.map(x=>x*s);
      const unit=a=>mul(a,1/Math.hypot(...a)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
      const bezier=(a,b,c,e,color,width,alpha)=>path(sample((_,t)=>a.map((x,k)=>(1-t)**3*x+3*(1-t)**2*t*b[k]+3*(1-t)*t*t*c[k]+t**3*e[k]),32),color,width,alpha);
      const trunk=t=>[R*.12*Math.sin(t*Math.PI*1.4),R*(-.58+1.12*t),R*.12*Math.sin(t*Math.PI*2)];
      path(sample((_,t)=>trunk(t),80),"#d4afff",2.2,.86);
      ball(trunk(.48),R*.115,"#ba8bff",.8,true);
      for(let j=0;j<9;j++){
        const y=1-2*(j+.5)/9,a=j*2.399963229728653,r=Math.sqrt(1-y*y);
        const dir=[r*Math.cos(a),y,r*Math.sin(a)],u=unit(cross(dir,Math.abs(y)>.85?[1,0,0]:[0,1,0])),v=cross(dir,u);
        // The Fibonacci directions already cover the sphere. Match branch origins to their height.
        const start=trunk(.5+.42*y),fork=mul(dir,R*(.46+.045*Math.sin(j*2.3)));
        const bend=add(mul(u,Math.cos(j*1.91)),mul(v,Math.sin(j*1.91)));
        bezier(start,add(add(start,mul(dir,R*.18)),mul(bend,R*0.20800000000000002)),add(mul(fork,.78),mul(bend,R*0.32)),fork,"#c994ff",1.75,.82);
        ball(fork,R*.045,"#c7a4f5",.8,true);
        for(let k=0;k<3;k++){
          const theta=k*TAU/3+j*.72,side=add(mul(u,Math.cos(theta)),mul(v,Math.sin(theta))),out=unit(add(dir,mul(side,1.4+.10*Math.sin(j+k))));
          const tip=mul(out,R*(.79+.12*Math.sin(j*2.17+k*1.8)));
          const col=(j+k)%5===0?"#ffb7ed":"#bfa0f5";
          const bend2=add(mul(u,-Math.sin(theta)),mul(v,Math.cos(theta)));
          bezier(fork,add(add(fork,mul(dir,R*.11)),add(mul(side,R*.12),mul(bend2,R*0.26))),add(mul(tip,.80),mul(bend2,R*-0.169)),tip,col,1.05,.73);
          ball(tip,R*.025,col,.82,(j+k)%5===0);
        }
      }
      break;
    }
    case "sec": // Aegis: nested geodesic shield, hexagonal plates, hot reactor.
      ball([0,0,0],R*.30,"#f89a5d",1);
      for(let k=0;k<3;k++){
        const r=R*(.55+k*.17);
        for(let j=0;j<3;j++){
          const verts=Array.from({length:7},(_,i)=>rotate([r*Math.cos(i*TAU/6),0,r*Math.sin(i*TAU/6)],j*1.05,j*1.02));
          path(verts,"#ffb275",2-k*.4,.8);
        }
      }
      for(let j=0;j<6;j++){
        const a=j*TAU/6,x=Math.cos(a)*R*.72,z=Math.sin(a)*R*.72;
        const v=Array.from({length:6},(_,i)=>rotate([Math.cos(i*TAU/6)*R*.18,Math.sin(i*TAU/6)*R*.18,0],-a,.15).map((v,k)=>v+[x,0,z][k]));
        face(v,"#ff8746",.28);
        path([...v,v[0]],"#ffbd90",1.4,.9);
      }
      break;
    case "econ": // gold stream: interlocking rings and transfer arcs.
      for(let j=0;j<5;j++){
        ring(R*(.3+j*.13),0,j*.78,j*.58,"#ffc86b",2,.76);
        ball([Math.cos(j*2.4)*R*.55,(j-2)*R*.19,Math.sin(j*2.4)*R*.55],R*.095,"#ffd484",1,true);
      }
      for(let j=0;j<5;j++)path(sample(a=>[R*.82*Math.sin(a),R*.3*Math.sin(a*2+j),R*.72*Math.cos(a+j*.5)],120),"#fff0b0",.9,.65);
      break;
    case "soc": // Floating ruins: stepped temples, aligned pillars, miniature worlds.
      for(let j=0;j<5;j++){
        const a=j*TAU/5,c=[Math.cos(a)*R*.58,(j%2-.5)*R*.36,Math.sin(a)*R*.58];
        ball(c,R*.16,"#c18b91",.94);
        for(let k=0;k<3;k++)cube([c[0],c[1]+R*(.15+k*.13),c[2]],R*(.13-k*.028),a,"#e8b0a4");
      }
      ring(R*.86,0,0,.25,"#f1abb9",1.2,.7);
      break;
    case "science": // Science: atom/stellar laboratory.
      ball([0,0,0],R*.25,"#8adfff",1,true);
      for(let k=0;k<5;k++){
        ring(R*.78,0,k*1.256,k*.58,"#83cfff",1.4,.8);
        const a=k*2.4,p=rotate([R*.78*Math.cos(a),0,R*.78*Math.sin(a)],k*1.256,k*.58);
        ball(p,R*.08,"#edfaff",.9,true);
      }
      break;
    case "mind": { // Numerically integrated Lorenz attractor, actual differential equations.
      let x=.1,y=0,z=0;
      const pts=[];
      for(let i=0;i<2800;i++){
        const dt=.006,dx=10*(y-x),dy=x*(28-z)-y,dz=x*y-8/3*z;
        x+=dt*dx;
        y+=dt*dy;
        z+=dt*dz;
        if(i>250&&i%4===0)pts.push([x*R/25,(z-25)*R/30,y*R/34]);
      }
      for(let i=0;i<pts.length-1;i+=22)path(pts.slice(i,i+24),i%3?"#b5e5a5":"#fff0a7",1.5,.8);
      break;
    }
    case "health": // living double helix, organic membrane and branch network
      for(let k=0;k<2;k++)path(sample((a,t)=>[R*.36*Math.cos(a*2.2+k*Math.PI),R*(t*1.8-.9),R*.36*Math.sin(a*2.2+k*Math.PI)],160),k?"#78f9a4":"#c4ffb0",2.5,.95);
      for(let j=0;j<24;j++){
        const a=j/23*TAU*2.2,y=R*(j/23*1.8-.9),p=[R*.36*Math.cos(a),y,R*.36*Math.sin(a)],q=[-p[0],y,-p[2]];
        path([p,q],j%2?"#c1fa99":"#51e5d4",1.1,.78);
        ball(p,R*.033,"#c0ffcc",.9);
        ball(q,R*.033,"#a0ffe5",.9);
      }
      for(let j=0;j<7;j++){
        const a=j*2.4,p=[Math.cos(a)*R*.62,(rand()-.5)*R,Math.sin(a)*R*.62];
        ball(p,R*.11,"#49d6a0",.64);
        path([[0,p[1],0],p],"#6bdfad",1,.55);
      }
      break;
    case "culture": // prismatic crystals and iridescent ribbons.
      for(let i=0;i<7;i++){
        const a=i*TAU/7,c=[R*.57*Math.cos(a),(rand()-.5)*R*.42,R*.57*Math.sin(a)],s=R*(.12+rand()*.12),top=[c[0],c[1]+s*1.8,c[2]],bottom=[c[0],c[1]-s*1.3,c[2]];
        const v=Array.from({length:5},(_,j)=>[c[0]+s*Math.cos(j*TAU/5),c[1],c[2]+s*Math.sin(j*TAU/5)]);
        for(let j=0;j<5;j++){
          const cc=["#fbc3ff","#a9a4ff","#79dfff","#ffb1ca","#b1ffe4"][j];
          face([top,v[j],v[(j+1)%5]],cc,.46);
          face([bottom,v[j],v[(j+1)%5]],cc,.23);
          path([top,v[j],bottom],cc,1.15,.88);
        }
      }
      for(let j=0;j<3;j++)path(sample(a=>[R*.95*Math.cos(a),R*.32*Math.sin(a*3+j),R*.95*Math.sin(a)],120),["#b8acff","#ff9edc","#79dfff"][j],2,.75);
      break;
  }
  return {paths,balls,faces};
}

function sphere(ctx,x,y,r,color,alpha,hot){
  if(r<1||!Number.isFinite(r))return;
  const g=ctx.createRadialGradient(x-r*.32,y-r*.36,r*.02,x,y,r);
  g.addColorStop(0,hot?"#fffbed":"#e4f7ff");
  g.addColorStop(.23,color);
  g.addColorStop(.70,rgb(color,.66));
  g.addColorStop(1,"#07101e");
  ctx.globalAlpha=alpha;
  ctx.fillStyle=g;
  ctx.beginPath();
  ctx.arc(x,y,r,0,TAU);
  ctx.fill();
  if(hot){
    const glow=ctx.createRadialGradient(x,y,r*.7,x,y,r*2.6);
    glow.addColorStop(0,rgb(color,.42));
    glow.addColorStop(1,rgb(color,0));
    ctx.fillStyle=glow;
    ctx.fillRect(x-r*2.6,y-r*2.6,r*5.2,r*5.2);
  }
}

// Sample real catalogue stars on the fixed model primitives.
const distance=(a,b)=>Math.hypot(...a.map((x,k)=>x-b[k]));
const interpolate=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t);
const area=(a,b,c)=>{
  const u=b.map((x,k)=>x-a[k]),v=c.map((x,k)=>x-a[k]);
  return Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])*.5;
};
const frac=x=>x-Math.floor(x);
function sampleKnowledge(d,m){
  const n=d.items.length,positions=[],used=new Set();
  if(!n)return positions;
  const key=p=>p.map(x=>x.toFixed(7)).join(",");
  const add=p=>{
    const k=key(p);
    if(used.has(k))return false;
    used.add(k);
    positions.push(p.slice());
    return true;
  };
  // Small luminous original nodes are fixtures, with original material retained.
  const nodes=m.balls.filter(b=>b.r<d.radius*.145).map(b=>b.p);
  const nn=Math.min(nodes.length,Math.floor(n*.55));
  for(let i=0;i<nn;i++)add(nodes[Math.floor((i+.5)*nodes.length/nn)]);
  const segments=[],triangles=[],seen=new Set();
  let L=0,A=0;
  for(const p of m.paths)for(let i=1;i<p.points.length;i++){
    const a=p.points[i-1],b=p.points[i],l=distance(a,b),k=[a.join(","),b.join(",")].sort().join("|");
    if(l<1e-9||seen.has(k))continue;
    seen.add(k);
    L+=l;
    segments.push({a,b,l,end:L});
  }
  for(const f of m.faces)for(let i=1;i+1<f.points.length;i++){
    const a=f.points[0],b=f.points[i],c=f.points[i+1],v=area(a,b,c);
    if(v<1e-9)continue;
    A+=v;
    triangles.push({a,b,c,end:A});
  }
  const remain=n-positions.length,nf=triangles.length?(segments.length?Math.round(remain*.40):remain):0,nl=remain-nf;
  const find=(list,x)=>{
    let lo=0,hi=list.length-1;
    while(lo<hi){const k=(lo+hi)>>1;if(list[k].end<x)lo=k+1;else hi=k;}
    return list[lo];
  };
  for(let i=0;i<nl&&L>0;i++){const x=(i+.5)/nl*L,s=find(segments,x);add(interpolate(s.a,s.b,(x-s.end+s.l)/s.l));}
  for(let i=0;i<nf;i++){
    const t=find(triangles,(i+.5)/nf*A),u=Math.sqrt(frac((i+.5)*.7548776662466927)),v=frac((i+.5)*.5698402909980532);
    add(t.a.map((a,k)=>(1-u)*a+u*(1-v)*t.b[k]+u*v*t.c[k]));
  }
  // Resolve exact coincidences by further deterministic arc-length samples.
  for(let i=0;positions.length<n&&L>0&&i<10*n+100;i++){
    const x=frac((i+.5)*.6180339887498949)*L,s=find(segments,x);
    add(interpolate(s.a,s.b,(x-s.end+s.l)/s.l));
  }
  if(positions.length!==n)throw Error("Cannot place catalogue stars: "+d.id);
  return positions;
}

// Fixed pose shared by the model and its catalogue stars.
function modelTransform(d){
  const a=d.id==="mind"?-1.112:d.seedIndex*.67;
  const b=d.id==="mind"?1.629:d.id==="soc"?0:Math.sin(d.seedIndex*2.37)*.66;
  const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  return v=>{
    const x=v[0]*ca-v[2]*sa,z=v[0]*sa+v[2]*ca;
    const y=v[1]*cb-z*sb,z1=v[1]*sb+z*cb;
    return {x:d.center.x+x,y:d.center.y+y,z:d.center.z+z1};
  };
}

function build(domains){
  const models=new Map();
  for(const d of domains){
    const model=make(d);
    model.transform=modelTransform(d);
    const positions=sampleKnowledge(d,model);
    d.items.forEach((item,i)=>{item.p=model.transform(positions[i]);});
    // The model is rigid. Bake world coordinates only after placing catalogue stars.
    for(const f of model.faces)f.points=f.points.map(model.transform);
    for(const b of model.balls)b.p=model.transform(b.p);
    model.strokes=[];
    for(const l of model.paths){
      let group=model.strokes.at(-1);
      if(!group||group.color!==l.color||group.alpha!==l.alpha||group.width!==l.width){
        group={color:l.color,alpha:l.alpha,width:l.width,lines:[]};
        model.strokes.push(group);
      }
      group.lines.push(l.points.map(model.transform));
    }
    models.set(d.id,{faces:model.faces,balls:model.balls,strokes:model.strokes});
  }
  return models;
}

function draw(ctx,models,project,state){
  const {W,H,selectedDomain,opacity=1}=state;
  if(!selectedDomain||opacity<=0)return;
  const d=selectedDomain,m=models.get(d.id);
  if(!m)return;
  const q=project(d.center),r=d.radius*q.s;
  if(r<9||q.x<-r*3||q.x>W+r*3||q.y<-r*3||q.y>H+r*3)return;
  const fade=Math.max(0,Math.min(1,opacity));
  ctx.save();
  ctx.lineJoin="round";
  ctx.lineCap="round";
  const projectedFaces=m.faces.map(f=>{
    const v=f.points.map(project);
    return {f,v,depth:v.reduce((s,x)=>s+x.depth,0)/v.length};
  }).sort((a,b)=>b.depth-a.depth);
  for(const {f,v} of projectedFaces){
    ctx.globalAlpha=fade*f.alpha;
    ctx.fillStyle=f.color;
    ctx.beginPath();
    v.forEach((x,i)=>i?ctx.lineTo(x.x,x.y):ctx.moveTo(x.x,x.y));
    ctx.closePath();
    ctx.fill();
  }
  for(const o of m.balls.map(o=>({...o,q:project(o.p)})).sort((a,b)=>b.q.depth-a.q.depth))
    sphere(ctx,o.q.x,o.q.y,Math.max(1,o.r*o.q.s),o.color,fade*o.alpha,o.hot);
  ctx.globalCompositeOperation="screen";
  // Consecutive strokes of the same style share both the halo and the fine pass.
  for(const l of m.strokes){
    ctx.beginPath();
    for(const line of l.lines)line.forEach((v,i)=>{
      const p=project(v);
      if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);
    });
    const width=Math.max(.65,Math.min(3.2,l.width*q.s*1.25));
    ctx.globalAlpha=fade*l.alpha*.18;
    ctx.strokeStyle=l.color;
    ctx.lineWidth=width*4.5;
    ctx.stroke();
    ctx.globalAlpha=fade*l.alpha;
    ctx.lineWidth=width;
    ctx.stroke();
  }
  ctx.restore();
}

window.CosmosScenery={build,draw};
})();
