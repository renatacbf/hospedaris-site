// Cena da primeira tela: o arco da marca, com as duas ondas, em 3D sobre o mar.
// window.cena.hora(h) recebe de 0 (manhã) a 4 (noite) e muda a luz.
(function () {
  var cv = document.getElementById('cena');
  var parado = matchMedia('(prefers-reduced-motion: reduce)');
  var alvo = 0, atual = 0, sujo = true, visivel = true, perdida = false;
  window.cena = { hora: function (h, jaja) { alvo = h; if (jaja || parado.matches) atual = h; sujo = true; acorda(); } };

  var gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) { cv.parentNode.classList.add('sem-cena'); window.cena.hora = function () {}; return; }

  var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 R;uniform float T,H,Z;uniform vec2 S;',
    // interpola as cinco luzes do dia
    'vec3 dia(vec3 a,vec3 b,vec3 c,vec3 d,vec3 e){vec3 k=mix(a,b,smoothstep(0.,1.,H));k=mix(k,c,smoothstep(1.,2.,H));k=mix(k,d,smoothstep(2.,3.,H));return mix(k,e,smoothstep(3.,4.,H));}',
    'float dia1(float a,float b,float c,float d,float e){return dia(vec3(a),vec3(b),vec3(c),vec3(d),vec3(e)).x;}',
    'vec3 topo,horiz,solc,sold;float solr,noite;',
    'void luz(){',
    ' topo=dia(vec3(.045,.20,.24),vec3(.09,.33,.35),vec3(.11,.37,.38),vec3(.05,.21,.25),vec3(.012,.075,.095));',
    ' horiz=dia(vec3(.95,.76,.60),vec3(.86,.87,.76),vec3(.90,.89,.79),vec3(.93,.60,.40),vec3(.10,.27,.31));',
    ' solc=dia(vec3(1.,.70,.48),vec3(1.,.93,.80),vec3(1.,.96,.87),vec3(.96,.47,.29),vec3(.96,.92,.85));',
    ' sold=normalize(vec3(dia1(-.17,-.24,.02,.0,.215),dia1(.10,.36,.62,.098,.185),-1.));',
    ' solr=dia1(.052,.04,.04,.082,.034);noite=smoothstep(3.2,4.,H);}',
    'vec3 ceu(vec3 d){float y=max(d.y,0.);',
    ' vec3 c=mix(topo,mix(topo,vec3(.306,.561,.545),.55*(1.-noite)),exp(-y*3.));c=mix(c,horiz,exp(-y*10.));',
    ' float a=length(d-sold);',
    ' c+=solc*exp(-a*5.5)*mix(.34,.10,noite);',
    ' c=mix(c,solc,smoothstep(solr,solr-.004,a));',
    ' return c;}',
    'float arco2(vec2 p){p.y-=1.55;return p.y>0.?length(p)-1.:abs(p.x)-1.;}',
    'float arco(vec3 p){',
    ' float n=clamp(floor(-p.z/1.9+.5),0.,3.);p.z+=n*1.9;',
    ' vec2 q=vec2(abs(arco2(p.xy))-.075,abs(p.z)-.17);',
    ' return min(max(q.x,q.y),0.)+length(max(q,0.))-.02;}',
    'float onda(vec3 p){float x=clamp(p.x,-.6,.6);',
    ' float f=.075*sin(x*10.5+T*.9);',
    ' float a=length(vec3(p.x-x,p.y-.62-f,p.z));',
    ' float b=length(vec3(p.x-x,p.y-1.12-f,p.z));',
    ' return (min(a,b)-.045)*.75;}',
    'vec3 normal(vec3 p){vec2 e=vec2(.002,0.);return normalize(vec3(arco(p+e.xyy)-arco(p-e.xyy),arco(p+e.yxy)-arco(p-e.yxy),arco(p+e.yyx)-arco(p-e.yyx)));}',
    // traça o raio nos arcos; devolve cor e cobertura, e soma o brilho das ondas
    'vec4 tracar(vec3 o,vec3 d,out float brilho){',
    ' brilho=0.;float t=max(0.,(.3-o.z)/min(d.z,-.001));if(o.z<.3)t=0.;float perto=9.;',
    ' for(int i=0;i<64;i++){vec3 p=o+d*t;float a=arco(p),b=onda(p);perto=min(perto,b);',
    '  if(b<.003){brilho=1.;return vec4(mix(vec3(.93,.42,.27),vec3(1.,.66,.48),.35+.5*noite),1.);}',
    '  if(a<.002){vec3 n=normal(p);',
    '   float l=max(dot(n,sold),0.);float ce=.5+.5*n.y;float fr=max(n.z,0.);',
    '   vec3 k=vec3(.93,.86,.76)*(topo*mix(.55,1.1,noite)+horiz*.34*ce+solc*l*.75*(1.-noite*.6)+vec3(.62,.56,.48)*fr*(.62-.50*noite));',
    '   float dentro=smoothstep(.02,-.06,arco2(p.xy));',
    '   k+=vec3(.95,.52,.34)*dentro*(.05+.42*noite)*exp(-p.y*.5)*step(-1.,p.z);',
    '   k+=horiz*pow(1.-max(dot(n,-d),0.),4.)*.3;',
    '   brilho=exp(-perto*7.)*.35;',
    '   return vec4(mix(k,mix(topo,horiz,.7),1.-exp(-max(-p.z,0.)*.10)),1.);}',
    '  t+=min(a,b);if(p.z<-6.4||p.y>2.9||p.y<-.3)break;}',
    ' brilho=exp(-perto*7.)*.35;return vec4(0.);}',
    'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}',
    'float mar(vec2 p){float t=T*.45;',
    ' return .5*ruido(p*vec2(.9,1.7)+vec2(t*.4,t))+.28*ruido(p*vec2(2.1,3.9)-vec2(t*.7,-t*1.2))+.12*ruido(p*vec2(5.,8.5)+vec2(t,t*1.6));}',
    'void main(){luz();',
    ' vec2 u=(gl_FragCoord.xy-.5*R)/R.y-S;',
    ' vec3 o=vec3(0.,1.05,7.);vec3 d=normalize(vec3(u*Z,-1.));',
    ' float g;vec4 a=tracar(o,d,g);vec3 c;',
    ' vec3 coral=vec3(.95,.44,.28);',
    ' float tm=d.y<0.?-o.y/d.y:1e5;',
    ' if(d.y<-.0005){vec3 p=o+d*tm;',
    '  float s=exp(-tm*.035);vec2 e=vec2(.03,0.);float m=mar(p.xz);',
    '  vec3 n=normalize(vec3((m-mar(p.xz+e.xy))*.10*s,.03,(m-mar(p.xz+e.yx))*.16*s));',
    '  vec3 r=reflect(d,n);r.y=abs(r.y)+.004;r=normalize(r);',
    '  float gr;vec4 ar=tracar(p,r,gr);',
    '  vec3 cr=mix(ceu(r),ar.rgb,ar.a)+coral*gr*(.35+.5*noite)*(1.-ar.a);',
    '  float f=.12+.88*pow(1.-max(dot(n,-d),0.),3.2);',
    '  c=mix(topo*.55+vec3(.0,.02,.022),cr,f);',
    '  c=mix(c,ceu(vec3(d.x,.002,d.z)),1.-exp(-max(tm-14.,0.)*.018));',
    '  vec3 pa=o+d*tm;if(a.a>.5&&pa.z<-6.)c=a.rgb;',
    '  if(a.a>.5){float ta=0.;for(int i=0;i<40;i++){float k=min(arco(o+d*ta),onda(o+d*ta));ta+=k;if(k<.003)break;}if(ta<tm)c=a.rgb;}',
    ' }else c=mix(ceu(d),a.rgb,a.a);',
    ' c+=coral*g*(.30+.55*noite)*(1.-a.a);',
    ' c+=(h21(gl_FragCoord.xy+fract(T))-.5)*.012;',
    ' gl_FragColor=vec4(c,1.);}'
  ].join('\n');

  var U = {};
  function monta() {
    var pr = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(function (x) {
      var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(pr, s);
    });
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p');
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['R', 'T', 'H', 'Z', 'S'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    return true;
  }
  if (!monta()) { cv.parentNode.classList.add('sem-cena'); window.cena.hora = function () {}; return; }

  // A resolução começa contida e cai sozinha em aparelhos lentos.
  var escala = 1, W = 0, Hh = 0;
  function mede() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5) * escala;
    W = Math.max(2, Math.round(r.width * dpr)); Hh = Math.max(2, Math.round(r.height * dpr));
    if (cv.width !== W || cv.height !== Hh) { cv.width = W; cv.height = Hh; }
    gl.viewport(0, 0, W, Hh);
    gl.uniform2f(U.R, W, Hh);
    if (r.width > 860) { gl.uniform2f(U.S, Math.min(.25 * r.width / r.height, .5), -.09); gl.uniform1f(U.Z, 0.70); }
    else { gl.uniform2f(U.S, 0, -.13); gl.uniform1f(U.Z, 1.42); }
    sujo = true;
  }

  var rodando = false, ultimo = 0, lentos = 0, medidos = 0, relogio = 0;
  function quadro(agora) {
    rodando = false;
    if (!visivel || document.hidden || perdida) return;
    var dt = Math.min(agora - ultimo, 100); ultimo = agora;
    if (dt > 0) atual += (alvo - atual) * (1 - Math.exp(-dt / 260));
    if (Math.abs(alvo - atual) < .002) atual = alvo;
    if (!parado.matches) relogio += dt / 1000;
    if (!parado.matches && medidos < 400) {
      medidos++; if (dt > 30) lentos++;
      if (lentos > 24 && escala > .4) { escala *= .75; lentos = 0; medidos = 0; mede(); }
    }
    gl.uniform1f(U.T, relogio + 3); gl.uniform1f(U.H, atual);
    gl.drawArrays(gl.TRIANGLES, 0, 3); sujo = false;
    if (!parado.matches || atual !== alvo) acorda();
  }
  function acorda() { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }

  new ResizeObserver(function () { mede(); acorda(); }).observe(cv);
  new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; if (visivel) { ultimo = performance.now(); acorda(); } }).observe(cv);
  document.addEventListener('visibilitychange', function () { ultimo = performance.now(); acorda(); });
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); perdida = true; });
  cv.addEventListener('webglcontextrestored', function () { perdida = false; monta(); mede(); acorda(); });
  mede(); acorda();
})();
