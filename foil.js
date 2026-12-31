// Mallas cerradas de Cielo. Cada anillo define una sección de la pieza.
// La interpolación cúbica mantiene continuas las curvaturas y los reflejos.
function jewelMesh(heart) {
  const mirror = half => [...half,...half.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
  const profiles = heart ? [
    mirror([[0,.363],[.105,.525],[.28,.726],[.55,.782],[.782,.653],[.913,.413],[.902,.15],[.801,-.09],[.589,-.353],[.314,-.591],[.104,-.767],[0,-.801]]),
    mirror([[0,.322],[.128,.506],[.307,.68],[.539,.703],[.74,.592],[.842,.388],[.833,.162],[.72,-.069],[.519,-.326],[.27,-.528],[.087,-.681],[0,-.718]]),
    mirror([[0,.292],[.142,.422],[.31,.52],[.48,.536],[.618,.469],[.68,.316],[.659,.122],[.559,-.09],[.402,-.26],[.225,-.402],[.084,-.481],[0,-.5]]),
    mirror([[0,.221],[.124,.265],[.234,.301],[.319,.305],[.386,.259],[.407,.169],[.38,.044],[.32,-.067],[.237,-.17],[.149,-.23],[.069,-.265],[0,-.274]])
  ] : [
    [[0,1.043],[.168,.823],[.203,.442],[.309,.425]],
    [[0,.958],[.147,.776],[.187,.418],[.294,.405]],
    [[0,.54],[.108,.493],[.161,.349],[.228,.314]],
    [[0,.211],[.044,.206],[.085,.190],[.120,.166]]
  ].map(section=>{
    const points=[];
    for(let arm=0;arm<5;arm++){
      for(let j=-2;j<=3;j++){
        const [u,v]=section[Math.abs(j)],x=u*Math.sign(j);
        const a=arm*2*Math.PI/5,c=Math.cos(a),s=Math.sin(a);
        points.push([x*c+v*s,v*c-x*s-.051]);
      }
    }
    return points;
  });
  const heights=heart?[0,.213,.368,.461,.487]:[0,.154,.287,.367,.392];
  const ringSize=profiles[0].length;
  profiles.push(Array.from({length:ringSize},()=>[0,heart?.035:-.04]));
  const U=ringSize*6, V=48;
  const vertices=new Float32Array(U*(V+1)*6);
  const indices=new Uint16Array(U*V*6);
  const weights=t=>[(1-t)**3/6,(4-6*t*t+3*t*t*t)/6,(1+3*t+3*t*t-3*t*t*t)/6,t*t*t/6];
  const offset=(u,v)=>6*(v*U+(u+U)%U);
  for(let v=0;v<=V;v++){
    const lat=8*v/V-4, row=Math.floor(lat), w=weights(lat-row);
    for(let u=0;u<U;u++){
      const col=Math.floor(u/6), b=weights(u/6-col);
      let x=0,y=0,z=0;
      for(let j=0;j<4;j++){
        const k=row+j-1, idx=Math.min(4,Math.abs(k));
        const scale=Math.abs(k)>4? -1:1;
        const ring=profiles[scale<0?3:idx];
        for(let i=0;i<4;i++){
          const p=ring[(col+i-1+ringSize)%ringSize],f=w[j]*b[i];
          x+=f*p[0]*scale;
          y+=f*(scale<0?2*profiles[4][0][1]-p[1]:p[1]);
        }
        z+=w[j]*Math.sign(k)*(scale<0?heights[3]:heights[idx]);
      }
      const o=offset(u,v);
      vertices[o]=x;vertices[o+1]=y;vertices[o+2]=z;
    }
  }
  for(let v=0;v<=V;v++)for(let u=0;u<U;u++){
    const o=offset(u,v);
    if(v===0||v===V)vertices[o+5]=v===0?-1:1;
    else{
      const a=offset(u-1,v),b=offset(u+1,v),c=o-6*U,d=o+6*U;
      const ux=vertices[b]-vertices[a],uy=vertices[b+1]-vertices[a+1],uz=vertices[b+2]-vertices[a+2];
      const vx=vertices[d]-vertices[c],vy=vertices[d+1]-vertices[c+1],vz=vertices[d+2]-vertices[c+2];
      const x=vy*uz-vz*uy,y=vz*ux-vx*uz,z=vx*uy-vy*ux;
      const m=Math.hypot(x,y,z)||1;
      vertices[o+3]=x/m;vertices[o+4]=y/m;vertices[o+5]=z/m;
    }
    if(v<V){
      const a=o/6,b=offset(u+1,v)/6;
      indices.set([a,a+U,b,b,a+U,b+U],o);
    }
  }
  return {vertices,indices};
}
function sculpture(canvas, heart) {
  let gl;
  try {
    gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,premultipliedAlpha:true});
  } catch {}
  if(!gl){canvas.hidden=true;return ()=>{}}
  const mesh=jewelMesh(heart);
  const vert=`
    attribute vec3 pos,normal;
    uniform vec4 spin;
    varying vec3 N,P;
    vec3 rotate(vec3 p){
      p.xz=mat2(spin.x,-spin.y,spin.y,spin.x)*p.xz;
      p.yz=mat2(spin.z,spin.w,-spin.w,spin.z)*p.yz;
      return p;
    }
    void main(){
      N=rotate(normal);
      P=rotate(pos);
      gl_Position=vec4(P.xy,-P.z,1.0-P.z*.155);
    }`;
  const frag=`
    precision highp float;
    varying vec3 N,P;
    uniform float sunset;
    const bool pink=${heart?'true':'false'};
    float bell(float delta,float width){return exp(-pow(abs(delta)/width,2.));}
    float lamp(vec3 r, vec3 dir, vec2 size,float angle,float softness){
      vec3 l=normalize(dir),u=normalize(cross(vec3(0.,1.,0.),l)),v=cross(l,u);
      vec2 q=vec2(dot(r,u),dot(r,v));
      float s=sin(angle),c=cos(angle);
      q=abs(mat2(c,-s,s,c)*q)/size;
      float d=pow(q.x,4.)+pow(q.y,4.);
      return (1.-smoothstep(1.-softness,1.+softness,d))*smoothstep(.12,.45,dot(r,l));
    }
    void main(){
      vec3 n=normalize(N);
      vec3 v=normalize(vec3(0.,0.,6.45)-P);
      vec3 r=reflect(-v,n);
      float facing=clamp(dot(n,v),0.,1.);
      float fresnel=pow(1.-facing,3.0);
      vec3 key=normalize(vec3(-.47,.74,.53));
      float light=dot(n,key)*.5+.5;
      vec3 tint=pink?vec3(.996,.16,.425):vec3(1.,.565,.008);
      vec3 shadow=pink?vec3(.44,.006,.18):vec3(.64,.175,.004);
      vec3 pearl=pink?vec3(1.,.71,.83):vec3(1.,.966,.472);
      vec3 sky=mix(vec3(.71,.75,1.),vec3(1.,.52,.48),sunset);
      vec3 sun=mix(vec3(1.,.997,.946),vec3(1.,.94,.83),sunset);
      vec3 base=mix(shadow,tint,smoothstep(.08,.77,light));
      base=mix(base,pearl,smoothstep(.63,1.,light)*.72);
      float h=r.y+.055*r.x+.16*r.z+.075*sin(3.*r.x-1.1*r.z);
      vec3 color=mix(base,shadow,.56*bell(h+.50,.315));
      color=mix(color,pearl,.68*bell(h+.84,.205));
      color=mix(color,pearl,.78*bell(h-.96,.44));
      color+=sky*.21*bell(h-.95,.18);
      color+=sun*.31*bell(h+.86,.068);
      color=mix(color,shadow,.25*bell(h+.64,.105));
      color+=vec3(.063,.02,.05)*r.z;
      float horizon=bell(h+.24,.09)*smoothstep(.3,.75,r.z);
      color=mix(color,tint*.81,horizon*.37);
      color=mix(color,pearl,.28*bell(h-.22,.27)*smoothstep(.05,.65,r.z));
      color+=sun*.28*bell(r.x+.75,.085)*smoothstep(-.3,.33,r.y);
      // Reflejos de dos ventanas de estudio y un panel de contraluz.
      float keyLight=lamp(r,vec3(-.51,.70,.45),vec2(.41,.185),.30,.94);
      float strip=lamp(r,vec3(.86,.24,.04),vec2(.126,.54),-.24,.92);
      float rim=lamp(r,vec3(-.73,-.13,-.57),vec2(.15,.68),-.28,.85);
      color=mix(color,sun,keyLight*.97);
      color+=sun*.23*pow(max(dot(r,key),0.),12.);
      color=mix(color,vec3(1.,.97,.95),strip*.91);
      color=mix(color,mix(pearl,sky,.48),rim*.88);
      color+=sun*.38*pow(max(dot(r,normalize(vec3(-.6,.18,.79))),0.),65.);
      color+=sky*.22*pow(max(dot(r,normalize(vec3(.75,.20,-.65))),0.),27.);
      color=mix(color,shadow,.60*bell(facing-.24,.11));
      color=mix(color,mix(pearl,sky,.4),fresnel*.88);
      color+=.22*sky*bell(facing-.14,.045);
      color+=.12*vec3(.43,.59,1.)*bell(r.x+.49,.23)*smoothstep(-.08,.58,r.z);
      color=mix(color,sky,.33*bell(r.x-.55,.21)*smoothstep(.06,.46,r.y)*smoothstep(.12,.71,r.z));
      color=mix(color,color*vec3(1.055,.886,.955)+vec3(.02,.003,.023),sunset);
      gl_FragColor=vec4(color,1.);
    }`;
  let rotation, lighting, ready=false, lastPose=[0,0,0];
  function init(){
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
    for(const [name,offset] of [['pos',0],['normal',12]]){
      const slot=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot,3,gl.FLOAT,false,24,offset);
    }
    rotation=gl.getUniformLocation(program,'spin');
    lighting=gl.getUniformLocation(program,'sunset');
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.clearColor(0,0,0,0);
    ready=true;canvas.hidden=false;
    resize();
  }
  function resize(){
    if(!ready)return;
    const size=Math.min(650,Math.ceil(canvas.parentElement.clientWidth*Math.min(2.5,Math.max(1.65,devicePixelRatio))));
    if(size!==canvas.width||size!==canvas.height)canvas.width=canvas.height=size;
    gl.viewport(0,0,size,size);
    draw(...lastPose);
  }
  function draw(yaw,pitch,dusk=0){
    if(!ready)return;
    lastPose[0]=yaw;lastPose[1]=pitch;lastPose[2]=dusk;
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(rotation,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch));
    gl.uniform1f(lighting,dusk);
    gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);
  }
  function start(){
    try{init()}catch(error){ready=false;canvas.hidden=true;console.warn('Cielo 3D',error.message)}
  }
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();ready=false;canvas.hidden=true;
  });
  canvas.addEventListener('webglcontextrestored',start);
  addEventListener('resize',resize);
  start();
  return draw;
}

