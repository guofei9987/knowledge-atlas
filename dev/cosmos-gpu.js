/* GPU procedural deep field. No CDN, textures, tracking or network dependency.
World positions are right-handed Y-up; the CPU supplies the view matrix and projection parameters.
Real knowledge objects remain in the interactive canvas. */
(function(){
"use strict";
const vertex="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const fragment=[
  "precision highp float;",
  "uniform vec2 resolution;uniform vec3 core,tint;uniform float time,yaw,pitch,warp,focusBlend,objectFocus;",
  "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
  "float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}",
  "float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*noise(p);p=m*p*2.06+vec2(13.3,7.7);a*=.49;}return v;}",
  "vec3 stars(vec2 p,float scale,float seed){vec2 q=p*scale;vec2 cell=floor(q);vec2 f=fract(q)-.5;float h=hash(cell+seed);" +
    "vec2 offset=vec2(hash(cell+seed+2.),hash(cell+seed+9.))*.72-.36;float r=length(f-offset);" +
    "float s=exp(-r*r*(220.+h*900.))*step(.91,h);" +
    "return s*mix(vec3(.42,.67,1.),vec3(1.,.76,.49),hash(cell+18.))* (0.65+0.35*sin(time*.4+h*50.));}",
  "void main(){vec2 p=(gl_FragCoord.xy-.5*resolution)/resolution.y;",
  "vec2 drift=vec2(yaw*.044,pitch*.075);vec2 q=p+drift;",
  "vec3 c=vec3(.003,.006,.018);",

  "vec2 n=q*3.;float f=fbm(n+vec2(time*.009,-time*.006));float g=fbm(n*1.55+f*3.1);",
  "float ribbon=exp(-pow(abs(q.y+q.x*.44+.12*sin(q.x*5.))*2.7,2.));",
  "float cloud=smoothstep(.27,.78,f*.66+g*.58)*ribbon;",
  "float veins=pow(max(0.,1.-abs(g-.49)*4.5),4.)*cloud;",
  "vec3 neb=mix(vec3(.09,.045,.24),vec3(.035,.16,.32),smoothstep(.22,.76,g));",
  "neb=mix(neb,tint*.20,.58*focusBlend);",

  "c+=neb*(cloud*.80+veins*.16)*(1.-objectFocus*.48);",
  "c+=vec3(.11,.075,.22)*exp(-length(q+vec2(.32,-.16))*3.2)*f;",
  "float aurora=exp(-abs(q.y-.18*sin(q.x*3.5+time*.025)-.13*g+.22)*12.)*smoothstep(.2,.75,g);",
  "c+=mix(vec3(.06,.19,.34),vec3(.19,.10,.32),f)*aurora*.13*(1.-objectFocus*.55);",
  "c+=stars(p+drift*.35,65.,4.)*.40+stars(p+drift*.8,125.,21.)*.23;",
  "c+=stars(p+drift*1.5,205.,45.)*.15;",
  "// Genesis Core: a diffuse galactic bulge and stellar nursery, no hard body or horizon.",
  "vec2 k=(gl_FragCoord.xy-core.xy)/max(core.z,1.);",
  "if(focusBlend<1.){",
  "float flatten=max(.22,sin(pitch));",
  "vec2 disk=vec2(k.x,k.y/flatten);float dr=length(disk);",
  "float rr=length(vec2(k.x,k.y/.83));",
  "float a=atan(disk.y,disk.x+1e-5)-yaw;",
  "float arm=pow(.5+.5*cos(3.*(a-dr*.72)),2.4);",
  "vec2 grain=vec2(disk.x*cos(yaw)+disk.y*sin(yaw),-disk.x*sin(yaw)+disk.y*cos(yaw));",
  "float gas=fbm(grain*2.2+vec2(time*.008,-time*.005));",
  "float fine=fbm(grain*5.8+gas*2.2);",
  "float bulge=exp(-rr*1.35);float heart=exp(-rr*3.9);",
  "float mantle=exp(-dr*.64)*smoothstep(.18,.72,gas+.15*fine);",
  "float filaments=pow(max(0.,1.-abs(fine-.49)*4.),3.)*mantle;",
  "vec3 amber=vec3(.78,.40,.15),cream=vec3(1.0,.88,.66),blue=vec3(.18,.25,.46);",
  "vec3 dust=mix(amber,blue,smoothstep(.65,3.8,dr));",
  "float lanes=1.-.32*smoothstep(.49,.76,fine)*smoothstep(.1,.75,dr);",
  "float arms=(.18+.82*arm)*exp(-dr*.68)*smoothstep(.08,.6,dr);",
  "c+=(1.-focusBlend)*dust*(mantle*.65+filaments*.31+arms*.48)*lanes;",
  "c+=(1.-focusBlend)*(amber*bulge*(.60+.35*gas)+cream*heart*1.45);",
  "c+=(1.-focusBlend)*cream*exp(-rr*7.)*.70;",
  "}",
  "if(warp>.005){float a=atan(p.y,p.x);float r=length(p);float ray=pow(hash(vec2(floor(a*160.),3.)),10.);" +
    "c+=vec3(.28,.46,.88)*ray*warp*smoothstep(.03,.7,r)*(.65+.35*sin(r*16.-time*12.));" +
    "float shock=exp(-pow(abs(r-(1.-warp)*1.2)*21.,2.));c+=vec3(.23,.46,1.)*shock*warp*.28;}",
  "float v=1.-.74*smoothstep(.30,1.18,length(p));c*=v;",
  "gl_FragColor=vec4(1.-exp(-c*1.55),1.);}"
].join("\n");
const particleVertex=[
  "precision highp float;attribute vec3 position;attribute vec3 tint;attribute float sector;attribute float size;",
  "uniform vec2 viewport;uniform vec3 pan;uniform mat3 viewRotation;uniform vec4 projection;uniform float zoom,base,pixelRatio,focus,focusBlend,time,objectFocus;",
  "varying mediump vec3 color;varying mediump float opacity;",
  "void main(){vec3 view=viewRotation*(position-pan);float depth=-view.z;",
  "float s=base*zoom*projection.x/max(projection.y,projection.x+depth);",
  "vec2 pos=viewport*projection.zw+vec2(view.x,-view.y)*s;",
  "gl_Position=vec4(pos.x/viewport.x*2.-1.,1.-pos.y/viewport.y*2.,0.,1.);",
  "gl_PointSize=clamp(size*s*pixelRatio,.6,2.8);",
  "color=tint;",
  "float overviewWeight=sector< -1.5? .115:sector<0.? .105:.085;" +
    "float focusedWeight=abs(focus-sector)<.1? .15:sector< -1.5? 0.:.007;float weight=mix(overviewWeight,focusedWeight,focusBlend);",
  "opacity=weight*(.89+.11*sin(time*.36+position.x*.12))*(1.-objectFocus*.88);}"
].join("\n");
const particleFragment="precision mediump float;varying mediump vec3 color;varying mediump float opacity;" +
  "void main(){float r=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-r*r);gl_FragColor=vec4(color,a*a*opacity);}";

window.CosmosGPU=function(canvas){
  let gl,program,buf,uniforms,particleProgram,particleBuffer,particleUniforms,particleAttribs,particleCount=0,dead=false;
  try{
    gl=canvas.getContext("webgl",{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:"high-performance"});
    if(!gl)throw new Error("WebGL unavailable");
    function compile(type,src){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,src);
      gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    }
    program=gl.createProgram();
    gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    buf=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(program,"a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    uniforms=Object.fromEntries(["resolution","time","yaw","pitch","warp","focusBlend","core","tint","objectFocus"].map(n=>[n,gl.getUniformLocation(program,n)]));
    particleProgram=gl.createProgram();
    gl.attachShader(particleProgram,compile(gl.VERTEX_SHADER,particleVertex));
    gl.attachShader(particleProgram,compile(gl.FRAGMENT_SHADER,particleFragment));
    gl.linkProgram(particleProgram);
    if(!gl.getProgramParameter(particleProgram,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(particleProgram));
    particleBuffer=gl.createBuffer();
    particleUniforms=Object.fromEntries(
      ["viewport","pan","viewRotation","projection","zoom","base","pixelRatio","focus","focusBlend","time","objectFocus"]
        .map(n=>[n,gl.getUniformLocation(particleProgram,n)])
    );
    particleAttribs=["position","tint","sector","size"].map((n,i)=>({loc:gl.getAttribLocation(particleProgram,n),size:[3,3,1,1][i],offset:[0,12,24,28][i]}));
  }catch(e){
    console.warn("Cosmos: Canvas fallback",e);
    canvas.hidden=true;
    return null;
  }
  canvas.addEventListener("webglcontextlost",e=>{
    e.preventDefault();
    dead=true;
    canvas.hidden=true;
    window.dispatchEvent(new Event("cosmos-gpu-lost"));
  });
  return {
    setDomains(domains){
      let state=92573;
      const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
      const data=[];
      // One cohesive galaxy: gentle star clusters along three spiral arms, with diffuse
      // inner bulge and trailing dust lanes. All particles are non-interactive decoration.
      const TAU=Math.PI*2;
      for(let i=0;i<44000;i++){
        const d=domains[i%domains.length],j=d.i,r=d.radius*Math.pow(rnd(),.72)*1.12,a=rnd()*TAU;
        const tangent=j%3*TAU/3+Math.hypot(d.center.x,d.center.z)*.009+.8;
        const u=r*Math.cos(a),v=r*.55*Math.sin(a),x=u*Math.cos(tangent)-v*Math.sin(tangent),z=u*Math.sin(tangent)+v*Math.cos(tangent),y=(rnd()-.5)*r*.46;
        const hex=d.color;
        const rgb=[1,3,5].map(k=>parseInt(hex.slice(k,k+2),16)/255);
        data.push(d.center.x+x,d.center.y-y,d.center.z-z,...rgb,j,.45+rnd()*1.45);
      }
      for(let i=0;i<22000;i++){
        const r=10+Math.pow(rnd(),1.15)*473;
        const arm=Math.floor(rnd()*3),angle=arm*TAU/3+r*.009+(rnd()+rnd()+rnd()-1.5)*(.40+.36*r/480);
        const x=Math.cos(angle)*r,z=Math.sin(angle)*r,y=(rnd()-.5)*(20+r*.115);
        const warm=Math.exp(-r/125);
        data.push(x,-y,-z,.60+.40*warm,.65+.19*warm,.98-.50*warm,-1,.48+rnd()*1.28);
      }
      // Stellar nursery: centrally concentrated, thick inner bulge, no shell.
      for(let i=0;i<18000;i++){
        const u=Math.max(1e-7,rnd()),v=Math.max(1e-7,rnd());
        const r=Math.min(190,-Math.log(u*v)*26);
        const a=rnd()*TAU;
        const thickness=12+r*.18;
        const y=(rnd()+rnd()+rnd()-1.5)*thickness;
        const warm=Math.exp(-r/100);
        const pale=rnd();
        data.push(r*Math.cos(a),-y,-r*Math.sin(a),
          .91+.09*pale,.65+.25*warm+.08*pale,.40+.34*warm+.16*pale,-2,
          .38+rnd()*1.05+(rnd()>.992?.70:0));
      }
      particleCount=data.length/8;
      gl.bindBuffer(gl.ARRAY_BUFFER,particleBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
    },
    draw(s){
      if(dead||gl.isContextLost())return false;
      const scale=Math.min(devicePixelRatio||1,1.5,2400/s.W,1600/s.H);
      const w=Math.max(1,Math.round(s.W*scale)),h=Math.max(1,Math.round(s.H*scale));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      gl.viewport(0,0,w,h);
      gl.useProgram(program);
      gl.disable(gl.BLEND);
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      const a=gl.getAttribLocation(program,"a");
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      gl.uniform2f(uniforms.resolution,w,h);
      for(const n of ["time","yaw","pitch","warp","focusBlend","objectFocus"])gl.uniform1f(uniforms[n],Number(s[n]));
      const tint=[1,3,5].map(k=>parseInt(s.tint.slice(k,k+2),16)/255);
      gl.uniform3f(uniforms.tint,...tint);
      gl.uniform3f(uniforms.core,s.core.x*w/s.W,(s.H-s.core.y)*h/s.H,Math.max(8,57*s.core.s)*h/s.H);
      gl.drawArrays(gl.TRIANGLES,0,3);
      if(particleCount){
        gl.disableVertexAttribArray(a);
        gl.useProgram(particleProgram);
        gl.bindBuffer(gl.ARRAY_BUFFER,particleBuffer);
        for(const p of particleAttribs){gl.enableVertexAttribArray(p.loc);gl.vertexAttribPointer(p.loc,p.size,gl.FLOAT,false,32,p.offset);}
        gl.uniform2f(particleUniforms.viewport,s.W,s.H);
        gl.uniform3f(particleUniforms.pan,s.pan.x,s.pan.y,s.pan.z);
        gl.uniformMatrix3fv(particleUniforms.viewRotation,false,s.viewRotation);
        gl.uniform4fv(particleUniforms.projection,s.projection);
        for(const n of ["zoom","base","focus","focusBlend","time","objectFocus"])gl.uniform1f(particleUniforms[n],Number(s[n]));
        gl.uniform1f(particleUniforms.pixelRatio,w/s.W);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
        gl.drawArrays(gl.POINTS,0,particleCount);
        gl.disable(gl.BLEND);
        for(const p of particleAttribs)gl.disableVertexAttribArray(p.loc);
      }
      return true;
    }
  };
};
})();
