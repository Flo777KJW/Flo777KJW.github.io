(() => {
  const canvas = document.querySelector('#sculpture');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!canvas || motion.matches || navigator.connection?.saveData) return;
  const gl = canvas.getContext('webgl', {alpha:true, antialias:true});
  if (!gl) return;
  // A trefoil with a slowly twisting, fluted cross-section.
  const {sin,cos,PI}=Math, tau=2*PI;
  const center=t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.08*sin(3*t)];
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const unit=a=>a.map(v=>v/Math.hypot(...a));
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  // Every point in a ring shares the same basis on the centreline.
  function basis(t){
    const T=unit(sub(center(t+.001),center(t-.001)));
    const N=unit(cross(T,[0,0,1]));
    return {t,c:center(t),N,B:cross(T,N)};
  }
  function surface({t,c,N,B},u,out){
    const r=.82+.045*cos(6*u+9*t)+.028*cos(3*u-3*t);
    const x=cos(u),y=sin(u);
    for(let i=0;i<3;i++)out[i]=c[i]+r*(N[i]*x+B[i]*y);
  }
  const rows=320,sides=100;
  const vertices=new Float32Array(rows*sides*6);
  const indices=new Uint16Array(rows*sides*6);
  const pt=[],u1=[],u0=[],t1=[],t0=[];
  let offset=0;
  for(let i=0;i<rows;i++){
    const t=tau*i/rows,ring=basis(t),plus=basis(t+.001),minus=basis(t-.001);
    const a=i*sides,b=(i+1)%rows*sides;
    for(let j=0;j<sides;j++){
      const u=tau*j/sides,k=(j+1)%sides;
      surface(ring,u,pt);
      surface(ring,u+.001,u1); surface(ring,u-.001,u0);
      surface(plus,u,t1); surface(minus,u,t0);
      const n=unit(cross(sub(u1,u0),sub(t1,t0)));
      vertices.set(pt,offset); vertices.set(n,offset+3);
      indices.set([a+j,b+j,a+k,b+j,b+k,a+k],offset);
      offset+=6;
    }
  }
  const program=gl.createProgram();
  function shader(type,src){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,src); gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec3 p,n;
    uniform vec3 tilt;
    varying vec3 normal,pos;
    mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    vec3 spin(vec3 a){
      a.yz=rot(tilt.x)*a.yz;
      a.xz=rot(tilt.y)*a.xz;
      a.xy=rot(tilt.z)*a.xy;
      return a;
    }
    void main(){
      normal=spin(n);
      pos=spin(p);
      gl_Position=vec4((pos.xy+vec2(-.12,.24))*.247,-pos.z*.12,1.-pos.z*.038);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec3 normal,pos;
    float band(float a,float b,float w){return smoothstep(a-w,a+w,b);}
    void main(){
      vec3 N=normalize(normal), V=normalize(vec3(0.,0.,26.)-pos);
      vec3 R=reflect(-V,N);
      float y=R.y+.28*R.x-.15*R.z;
      vec3 col=mix(vec3(.015,.045,.18),vec3(.22,.42,.98),.5+.5*R.x);
      col=mix(col,vec3(.01,.025,.10),band(-.52,y,.25));
      col+=vec3(.54,.72,1.)*exp(-abs(y+.56)*8.);
      col+=vec3(.3,.55,1.)*exp(-abs(y+.42)*100.);
      col=mix(col,mix(vec3(.97,1.,1.),vec3(.22,.39,.84),smoothstep(.0,.68,y)),band(.03,y,.018));
      col=mix(col,vec3(.02,.06,.22),band(.68,y,.06));
      col+=vec3(1.,1.,1.)*smoothstep(.8,1.,y);
      col+=vec3(.92,.97,1.)*smoothstep(.86,.91,abs(R.x+.16*R.y))*(.45+.55*R.z);
      col+=vec3(1.)*pow(max(0.,dot(R,normalize(vec3(-.6,.6,.5)))),28.);
      col+=vec3(.5,.62,.94)*pow(1.-abs(dot(N,V)),3.);
      col*=.76+.24*smoothstep(-1.6,.7,pos.z);
      gl_FragColor=vec4(col,1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
  gl.useProgram(program);
  function upload(target,data){
    gl.bindBuffer(target,gl.createBuffer()); gl.bufferData(target,data,gl.STATIC_DRAW);
  }
  upload(gl.ARRAY_BUFFER,vertices);
  upload(gl.ELEMENT_ARRAY_BUFFER,indices);
  ['p','n'].forEach((key,i)=>{
    const a=gl.getAttribLocation(program,key);
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12);
  });
  const tilt=gl.getUniformLocation(program,'tilt');
  gl.enable(gl.DEPTH_TEST);
  let mx=0,my=0,x=0,y=0,last=-100,frame=0,visible=false;
  const hero=canvas.closest('.hero');
  hero.addEventListener('pointermove',e=>{
    mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;
  });
  hero.addEventListener('pointerleave',()=>{mx=my=0});
  function draw(now){
    frame=0;
    if(!visible||document.hidden||canvas.closest('[inert]')||motion.matches||gl.isContextLost())return;
    frame=requestAnimationFrame(draw);
    if(now-last<32)return;
    last=now;
    const size=Math.min(1250,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)));
    if(canvas.width!==size){
      canvas.width=canvas.height=size;
      gl.viewport(0,0,size,size);
    }
    const t=now*.00055;
    x+=(mx-x)*.075;y+=(my-y)*.075;
    gl.uniform3f(tilt,.18+.18*sin(t)-y*.55,-.24+.24*cos(t)+x*.6,.42+.14*sin(t*.71));
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    if(!canvas.classList.contains("live"))canvas.classList.add("live");
  }
  function resume(){if(!frame)frame=requestAnimationFrame(draw)}
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;resume()}).observe(canvas);
  new MutationObserver(resume).observe(canvas.closest('.slide'),{attributes:true,attributeFilter:['inert']});
  document.addEventListener('visibilitychange',resume);
  motion.addEventListener('change',()=>{canvas.classList.remove("live");resume()});
  canvas.addEventListener('webglcontextlost',()=>canvas.classList.remove("live"));
})();
