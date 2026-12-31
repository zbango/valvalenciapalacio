// Dos esculturas inflables, trazadas por distancia y con reflejos de estudio.
function sculpture(canvas, heart) {
  const gl = canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false});
  const fallback = () => {
    canvas.outerHTML = heart
      ? '<svg viewBox="0 0 110 100" style="width:100%;fill:#ff8ebc;stroke:#ffb0d9"><path d="M55 92 Q-9 50 14 21 Q34 3 55 25 Q78 2 96 21 Q117 51 55 92Z"/></svg>'
      : '<svg style="width:100%;color:#ffea71"><use href="#spark"/></svg>';
    return ()=>{};
  };
  if(!gl) return fallback();
  const program=gl.createProgram();
  function shader(type,text){
    const obj=gl.createShader(type);
    gl.shaderSource(obj,text); gl.compileShader(obj);
    if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(obj));
    gl.attachShader(program,obj);
  }
  try {
    shader(gl.VERTEX_SHADER,`attribute vec2 point;varying vec2 uv;
      void main(){uv=point;gl_Position=vec4(point,0.,1.);}`);
    shader(gl.FRAGMENT_SHADER,`precision highp float;
    varying vec2 uv;
    uniform vec2 turn;
    const bool heart=${heart?'true':'false'};
    mat2 spin(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
    float shape(vec3 p){
      p.xz=spin(turn.x)*p.xz; p.yz=spin(turn.y)*p.yz;
      vec2 q=abs(p.xy);
      float outline;
      if(heart){
        float x=sqrt(p.x*p.x+.00055);
        float y=p.y-.26;
        vec2 v=vec2(x-.405,y);
        outline= v.y > -.89*v.x ? length(v)-.457 : dot(v,vec2(.748,-.664))-.457;
        if(p.y<-.758) outline=length(vec2(x,p.y+.660))-.149;
      }else{
        float a=max(q.x,q.y), b=min(q.x,q.y);
        outline = a>.842 ? length(vec2(a-.84,b))-.034 : .9275-length(vec2(.955-a,.955-b));
      }
      float z=abs(p.z);
      float width=heart?.42:.268;
      float edge=heart?.45:.292;
      float d=length(vec2(max(0.,outline+edge),z*edge/width))-edge;
      d+=.38*dot(p.xy,p.xy)*z;
      return d;
    }
    vec3 field(vec3 p){
      float e=.002;
      vec2 d=vec2(e,0.);
      return normalize(vec3(shape(p+d.xyy)-shape(p-d.xyy),shape(p+d.yxy)-shape(p-d.yxy),shape(p+d.yyx)-shape(p-d.yyx)));
    }
    float light(float x,float falloff){return exp(-x*x*falloff);}
    void main(){
      vec3 eye=vec3(0.,0.,3.6),v=normalize(vec3(uv, -3.6));
      float t=2.48;
      for(int i=0;i<40;i++){
        float d=shape(eye+v*t);
        if(d<.0007||t>4.8)break;
        t+=d*.76;
      }
      if(t>4.8){gl_FragColor=vec4(0.);return;}
      vec3 p=eye+v*t;
      vec3 n=field(p), r=reflect(v,n);
      float facing=clamp(dot(n,-v),0.,1.);
      float edge=pow(1.-facing,2.);
      float a=r.y+.21*r.x-.24*sin(4.*r.x+1.8*r.z);
      vec3 base=heart ? vec3(.99,.20,.51) : vec3(1.,.58,.04);
      vec3 dark=heart ? vec3(.48,.015,.14) : vec3(.71,.23,.006);
      vec3 bright=heart ? vec3(1.,.70,.85) : vec3(1.,.97,.46);
      vec3 color=mix(base,bright,.42+.4*n.y);
      color=mix(color,dark,.73*light(a+.49,13.)+.44*light(a-.54,140.));
      color=mix(color,bright,light(a+.96,18.));
      color+=.43*vec3(.8,.87,1.)*light(a+.82,230.);
      color+=.55*light(a-.92,32.);
      color+=.24*light(a-.14,100.)*smoothstep(.4,.92,r.z);
      color+=vec3(.4,.65,.62)*light(r.x+.83,150.)*smoothstep(-.22,.38,r.y);
      color+=.8*pow(max(0.,dot(r,normalize(vec3(-.6,.6,.58)))),40.);
      color+=.55*light(r.x-.84,210.)*smoothstep(.2,.75,r.z);
      color=mix(color,base*.74,.54*light(facing-.21,190.));
      color=mix(color,vec3(.97,.99,1.),edge);
      gl_FragColor=vec4(color,1.);
    }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  }catch(e){console.error(e);return fallback()}
  gl.useProgram(program);
  const vertices=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(program,"point");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const orientation=gl.getUniformLocation(program,'turn');
  function resize(){
    canvas.width=canvas.height=Math.min(440,Math.ceil(canvas.parentElement.clientWidth*Math.min(2,devicePixelRatio*1.4)));
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  resize();
  addEventListener('resize',resize);
  return function draw(a,b){
    gl.uniform2f(orientation,a,b);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}
