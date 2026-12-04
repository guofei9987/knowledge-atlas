/* GPU procedural deep field. No CDN, textures, tracking or network dependency.
   Real knowledge objects remain in the interactive canvas. */
(function(){
"use strict";
const vertex="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const fragment=[
"precision highp float;",
"uniform vec2 resolution;uniform float time,yaw,pitch,zoom,quality,mode,warp;",
"float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
"float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}",
"float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*noise(p);p=m*p*2.06+vec2(13.3,7.7);a*=.49;}return v;}",
"vec3 stars(vec2 p,float scale,float seed){vec2 q=p*scale;vec2 cell=floor(q);vec2 f=fract(q)-.5;float h=hash(cell+seed);vec2 offset=vec2(hash(cell+seed+2.),hash(cell+seed+9.))*.72-.36;float r=length(f-offset);float s=exp(-r*r*(220.+h*900.))*step(.91,h);return s*mix(vec3(.42,.67,1.),vec3(1.,.76,.49),hash(cell+18.))* (0.65+0.35*sin(time*.4+h*50.));}",
"void main(){vec2 uv=gl_FragCoord.xy/resolution;vec2 p=(gl_FragCoord.xy-.5*resolution)/resolution.y;",
"vec2 drift=vec2(yaw*.044,pitch*.075);vec2 q=p+drift;",
"vec3 c=vec3(.005,.009,.024);",
"if(mode<.5||mode>1.5){",
"vec2 n=q*3.;float f=fbm(n+vec2(time*.009,-time*.006));float g=fbm(n*1.55+f*3.1);",
"float ribbon=exp(-pow((q.y+q.x*.44+.12*sin(q.x*5.))*2.7,2.));",
"float cloud=smoothstep(.27,.78,f*.66+g*.58)*ribbon;",
"float veins=pow(max(0.,1.-abs(g-.49)*4.5),4.)*cloud;",
"vec3 neb=mix(vec3(.14,.055,.4),vec3(.025,.42,.68),smoothstep(.22,.76,g));",
"neb=mix(neb,vec3(.65,.13,.27),smoothstep(.54,.88,f));",
"if(mode>1.5&&mode<2.5)neb=mix(vec3(.13,.055,.018),vec3(.74,.43,.095),g);",
"c+=neb*(cloud*.64+veins*.24)*(quality>.5?1.:.55);",
"c+=vec3(.11,.075,.22)*exp(-length(q+vec2(.32,-.16))*3.2)*f;",
"}",
"c+=stars(p+drift*.35,65.,4.)*.85+stars(p+drift*.8,125.,21.)*.55;",
"if(quality>1.5)c+=stars(p+drift*1.5,205.,45.)*.43;",
"if(warp>.005){float a=atan(p.y,p.x);float r=length(p);float ray=pow(hash(vec2(floor(a*110.),3.)),16.);c+=vec3(.24,.48,.9)*ray*warp*smoothstep(.08,.7,r)*(.65+.35*sin(r*30.-time*8.));}",
"float v=1.-.54*smoothstep(.25,1.15,length(p));c*=v;",
"gl_FragColor=vec4(1.-exp(-c*1.55),1.);}"
].join("\n");
const particleVertex=[
"precision highp float;attribute vec3 position;attribute vec3 tint;attribute float sector;attribute float size;",
"uniform vec2 viewport;uniform vec3 pan;uniform float yaw,pitch,zoom,base,pixelRatio,focus,mode,time;",
"varying vec3 color;varying float opacity;",
"void main(){vec3 p=position-pan;float cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);",
"float X=p.x*cy-p.z*sy,Z=p.x*sy+p.z*cy,Y=p.y*cp-Z*sp,D=p.y*sp+Z*cp;",
"float s=base*zoom*1050./max(100.,1050.+D);vec2 pos=vec2(X*s+viewport.x*.5,Y*s+viewport.y*.51);",
"gl_Position=vec4(pos.x/viewport.x*2.-1.,1.-pos.y/viewport.y*2.,0.,1.);",
"gl_PointSize=clamp(size*s*pixelRatio,.7,3.5);",
"color=(mode>1.5&&mode<2.5)?vec3(.91,.66,.31):tint;",
"opacity=(focus<0.||abs(focus-sector)<.1? .23:.035)*(.75+.25*sin(time*.7+position.x*.12));}"
].join("\n");
const particleFragment="precision mediump float;varying vec3 color;varying float opacity;void main(){float r=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-r*r);gl_FragColor=vec4(color,a*a*opacity);}";
window.CosmosGPU=function(canvas){
let gl,program,buf,uniforms,particleProgram,particleBuffer,particleUniforms,particleAttribs,particleCount=0,dead=false;
try{
gl=canvas.getContext("webgl",{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:"low-power"});
if(!gl)throw new Error("WebGL unavailable");
function compile(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));return sh;}
program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));gl.useProgram(program);
buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(program,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
uniforms=Object.fromEntries(["resolution","time","yaw","pitch","zoom","quality","mode","warp"].map(n=>[n,gl.getUniformLocation(program,n)]));
particleProgram=gl.createProgram();gl.attachShader(particleProgram,compile(gl.VERTEX_SHADER,particleVertex));gl.attachShader(particleProgram,compile(gl.FRAGMENT_SHADER,particleFragment));gl.linkProgram(particleProgram);if(!gl.getProgramParameter(particleProgram,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(particleProgram));
particleBuffer=gl.createBuffer();
particleUniforms=Object.fromEntries(["viewport","pan","yaw","pitch","zoom","base","pixelRatio","focus","mode","time"].map(n=>[n,gl.getUniformLocation(particleProgram,n)]));
particleAttribs=["position","tint","sector","size"].map((n,i)=>({loc:gl.getAttribLocation(particleProgram,n),size:[3,3,1,1][i],offset:[0,12,24,28][i]}));
}catch(e){console.warn("Cosmos: Canvas fallback",e);canvas.hidden=true;return null;}
canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();dead=true;canvas.hidden=true;window.dispatchEvent(new Event("cosmos-gpu-lost"));});
return {setDomains(domains){
let state=92573;const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};const data=[];
for(let i=0;i<44000;i++){
const d=domains[i%domains.length],j=d.i,r=d.radius*Math.sqrt(rnd())*(.65+rnd()*.65),a=r/d.radius*2.8+Math.floor(rnd()*3)*2.094+(rnd()-.5)*.6;
let x=Math.cos(a)*r,z=Math.sin(a)*r,y=(rnd()-.5)*r*.38;
if(j===1){const a=rnd()*6.283,b=rnd()*2-1;const rr=d.radius*Math.pow(rnd(),1.6);x=Math.cos(a)*rr*Math.sqrt(1-b*b);z=Math.sin(a)*rr*Math.sqrt(1-b*b);y=b*rr;}
if(j===2||j===4||j===5){const a=rnd()*6.283,rr=d.radius*(.65+.24*rnd());x=Math.cos(a)*rr;z=Math.sin(a)*rr;y=(rnd()-.5)*d.radius*.15;}
if(j===8){const a=rnd()*6.283;x=Math.sin(a*2)*r;z=Math.sin(a*3)*r*.8;y=(rnd()-.5)*r*.2;}
if(j===9){const a=rnd()*6.283*2+Math.floor(rnd()*2)*Math.PI;x=Math.cos(a)*d.radius*.42+(rnd()-.5)*10;z=Math.sin(a)*d.radius*.42+(rnd()-.5)*10;y=(a/15.7-.5)*d.radius*1.8;}
const t=Math.sin(j*2.37)*.66;
const hex=d.color;const rgb=[1,3,5].map(k=>parseInt(hex.slice(k,k+2),16)/255);
data.push(d.center.x+x,d.center.y+y*Math.cos(t)-z*Math.sin(t),d.center.z+z*Math.cos(t)+y*Math.sin(t),...rgb,j,.6+rnd()*1.8);
}
particleCount=data.length/8;gl.bindBuffer(gl.ARRAY_BUFFER,particleBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
},draw(s){if(dead||gl.isContextLost())return false;const scale=[.48,.72,1][s.quality]||.72;const w=Math.max(1,Math.min(1920,Math.round(s.W*scale))),h=Math.max(1,Math.min(1080,Math.round(s.H*scale)));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.useProgram(program);gl.disable(gl.BLEND);gl.bindBuffer(gl.ARRAY_BUFFER,buf);const a=gl.getAttribLocation(program,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);gl.uniform2f(uniforms.resolution,w,h);for(const n of ["time","yaw","pitch","zoom","quality","mode","warp"])gl.uniform1f(uniforms[n],s[n]);gl.drawArrays(gl.TRIANGLES,0,3);
if(particleCount&&s.mode!==1){
gl.disableVertexAttribArray(a);gl.useProgram(particleProgram);gl.bindBuffer(gl.ARRAY_BUFFER,particleBuffer);
for(const p of particleAttribs){gl.enableVertexAttribArray(p.loc);gl.vertexAttribPointer(p.loc,p.size,gl.FLOAT,false,32,p.offset);}
gl.uniform2f(particleUniforms.viewport,s.W,s.H);gl.uniform3f(particleUniforms.pan,s.pan.x,s.pan.y,s.pan.z);
for(const n of ["yaw","pitch","zoom","base","focus","mode","time"])gl.uniform1f(particleUniforms[n],s[n]);gl.uniform1f(particleUniforms.pixelRatio,w/s.W);
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.drawArrays(gl.POINTS,0,Math.min(particleCount,[5500,22000,44000][s.quality]));gl.disable(gl.BLEND);
for(const p of particleAttribs)gl.disableVertexAttribArray(p.loc);
}return true;}};
};
})();
