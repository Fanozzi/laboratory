/* ===== VANTA STUDIO — shared interactions ===== */

/* mobile navigation */
(function(){
  const toggle=document.querySelector('.menu-toggle'),menu=document.querySelector('.nav-links');
  if(!toggle||!menu)return;
  const close=()=>{toggle.setAttribute('aria-expanded','false');menu.classList.remove('open');};
  toggle.addEventListener('click',()=>{
    const open=toggle.getAttribute('aria-expanded')==='true';
    toggle.setAttribute('aria-expanded',String(!open));
    menu.classList.toggle('open',!open);
  });
  menu.querySelectorAll('a').forEach(link=>link.addEventListener('click',close));
  addEventListener('keydown',event=>{if(event.key==='Escape'){close();toggle.focus();}});
})();

/* cursor */
(function(){
  const dot=document.querySelector('.cursor'),ring=document.querySelector('.cursor-ring');
  if(!dot)return;
  let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
  addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;dot.style.left=mx+'px';dot.style.top=my+'px';});
  (function r(){rx+=(mx-rx)*.18;ry+=(my-ry)*.18;ring.style.left=rx+'px';ring.style.top=ry+'px';requestAnimationFrame(r);})();
  function bind(){document.querySelectorAll('[data-hover]').forEach(el=>{
    if(el._b)return;el._b=1;
    el.addEventListener('mouseenter',()=>ring.classList.add('grow'));
    el.addEventListener('mouseleave',()=>ring.classList.remove('grow'));
  });}
  bind();window._vantaBindHover=bind;
})();

/* reveal */
(function(){
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)en.target.classList.add('in')}),{threshold:.12});
  document.querySelectorAll('.rv').forEach(el=>io.observe(el));
})();

/* magnetic elements */
function vantaMagnet(sel){
  document.querySelectorAll(sel).forEach(m=>{
    const t=m.querySelector('.mag-t')||m.firstElementChild;
    m.addEventListener('mousemove',e=>{
      const r=m.getBoundingClientRect();
      const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
      t.style.transform=`translate(${x*.35}px,${y*.45}px)`;
    });
    m.addEventListener('mouseleave',()=>t.style.transform='');
  });
}

/* card tilt */
function vantaTilt(sel,amt){
  amt=amt||9;
  document.querySelectorAll(sel).forEach(card=>{
    card.addEventListener('mousemove',e=>{
      const r=card.getBoundingClientRect();
      const px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
      card.style.transform=`perspective(1000px) rotateY(${px*amt}deg) rotateX(${-py*amt}deg) translateZ(8px)`;
    });
    card.addEventListener('mouseleave',()=>card.style.transform='');
  });
}

/* ===== depth parallax: elements with [data-depth] drift with the mouse =====
   higher data-depth = closer to camera = moves more. */
function vantaParallax(){
  const els=[...document.querySelectorAll('[data-depth]')].map(el=>({el,d:parseFloat(el.dataset.depth)||0}));
  if(!els.length)return;
  let mx=0,my=0,cx=0,cy=0;
  addEventListener('mousemove',e=>{mx=(e.clientX/innerWidth-.5);my=(e.clientY/innerHeight-.5);});
  (function loop(){
    cx+=(mx-cx)*.06;cy+=(my-cy)*.06;
    els.forEach(o=>{o.el.style.transform=`translate3d(${-cx*o.d*60}px,${-cy*o.d*60}px,0)`;});
    requestAnimationFrame(loop);
  })();
}

/* ===== hero 3D centerpiece — big glowing focal object with mouse parallax ===== */
function vantaHero(canvasId,opts){
  opts=opts||{};
  if(!window.THREE)return;
  const canvas=document.getElementById(canvasId);if(!canvas)return;
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,100);camera.position.z=9;

  const color=opts.color||0x8f6bff,accent=opts.accent||0xc8ff4d;

  /* glow texture */
  const tc=document.createElement('canvas');tc.width=tc.height=128;
  const tg=tc.getContext('2d');const gr=tg.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.22,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');
  tg.fillStyle=gr;tg.fillRect(0,0,128,128);const halo=new THREE.CanvasTexture(tc);

  function neonMat(c){
    return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      uniforms:{uColor:{value:new THREE.Color(c)}},
      vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vec4 wp=modelViewMatrix*vec4(position,1.0);'+
        'vN=normalize(normalMatrix*normal);vV=normalize(-wp.xyz);gl_Position=projectionMatrix*wp;}',
      fragmentShader:'uniform vec3 uColor;varying vec3 vN;varying vec3 vV;void main(){'+
        'float f=pow(1.0-abs(dot(vN,vV)),2.2);vec3 col=uColor*(0.12+f*1.8);gl_FragColor=vec4(col,0.18+f*0.82);}'});
  }

  const obj=new THREE.Group();scene.add(obj);
  const geo=new THREE.TorusKnotGeometry(1.45,.42,260,40,2,3);
  obj.add(new THREE.Mesh(geo,neonMat(color)));
  const wire=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:accent,wireframe:true,
    transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false}));
  wire.scale.setScalar(1.04);obj.add(wire);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color,transparent:true,opacity:.55,
    blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.setScalar(9);obj.add(sp);

  let mx=0,my=0,tx=0,ty=0,scrollY=0;
  addEventListener('mousemove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;});
  addEventListener('scroll',()=>scrollY=window.scrollY);
  const clock=new THREE.Clock();
  (function loop(){
    const t=clock.getElapsedTime();
    tx+=(mx-tx)*.05;ty+=(my-ty)*.05;
    obj.rotation.y=t*.3+tx*.9;
    obj.rotation.x=t*.12+ty*.9;
    obj.position.x=tx*1.4;
    obj.position.y=-ty*1.0-scrollY*.004;
    camera.position.z=7+scrollY*.004;
    renderer.render(scene,camera);
    requestAnimationFrame(loop);
  })();
  addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
}

/* shared Three.js bg — neon fresnel-glow shapes with halos (fake bloom) */
function vantaBG(opts){
  opts=opts||{};
  if(!window.THREE)return;
  const canvas=document.getElementById('bg3d');if(!canvas)return;
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
  const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x060608,.055);
  const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,100);camera.position.z=13;

  const neon=opts.palette||[0x5b5bff,0x8f6bff,0xc8ff4d,0xff5c7a,0x19e3ff];

  /* soft radial glow texture (for halos + dust) */
  function glowTex(){
    const c=document.createElement('canvas');c.width=c.height=128;
    const g=c.getContext('2d');
    const grd=g.createRadialGradient(64,64,0,64,64,64);
    grd.addColorStop(0,'rgba(255,255,255,1)');
    grd.addColorStop(.22,'rgba(255,255,255,.55)');
    grd.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=grd;g.fillRect(0,0,128,128);
    return new THREE.CanvasTexture(c);
  }
  const halo=glowTex();

  /* fresnel neon material — bright glowing rim, dark core */
  function neonMat(color){
    return new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      uniforms:{uColor:{value:new THREE.Color(color)}},
      vertexShader:'varying vec3 vN;varying vec3 vV;'+
        'void main(){vec4 wp=modelViewMatrix*vec4(position,1.0);'+
        'vN=normalize(normalMatrix*normal);vV=normalize(-wp.xyz);'+
        'gl_Position=projectionMatrix*wp;}',
      fragmentShader:'uniform vec3 uColor;varying vec3 vN;varying vec3 vV;'+
        'void main(){float f=pow(1.0-abs(dot(vN,vV)),2.4);'+
        'vec3 col=uColor*(0.12+f*1.7);'+
        'gl_FragColor=vec4(col,0.20+f*0.80);}'
    });
  }

  const group=new THREE.Group();scene.add(group);
  const geoms=[
    new THREE.IcosahedronGeometry(1.5,1),
    new THREE.TorusGeometry(1.05,.34,28,140),
    new THREE.TorusKnotGeometry(.85,.26,180,26),
    new THREE.OctahedronGeometry(1.6,0),
    new THREE.DodecahedronGeometry(1.45,0)
  ];
  /* ===== система координат: фигуры стоят на фиксированных местах,
     ВСЕ в глубине (z<0) и по краям, мимо центральной колонки с текстом ===== */
  const coords=[
    {x:-6.4,y: 3.2,z:-5.5,s:.62},
    {x: 6.8,y: 2.6,z:-6.5,s:.70},
    {x:-7.2,y:-3.4,z:-7.5,s:.78},
    {x: 7.2,y:-2.8,z:-5.5,s:.60},
    {x:-0.2,y: 6.0,z:-9.5,s:.82},
    {x: 0.4,y:-6.0,z:-9.5,s:.80}
  ];
  const items=[];
  const count=Math.min(opts.count||5,coords.length);
  for(let i=0;i<count;i++){
    const color=neon[i%neon.length];
    const g=geoms[i%geoms.length];
    const c=coords[i];
    const o=new THREE.Group();
    o.add(new THREE.Mesh(g,neonMat(color)));                                   // glowing body
    const wire=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color,wireframe:true, // neon edges (dimmer)
      transparent:true,opacity:.30,blending:THREE.AdditiveBlending,depthWrite:false}));
    wire.scale.setScalar(1.006);o.add(wire);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color,           // soft bloom halo (dimmer)
      transparent:true,opacity:.32,blending:THREE.AdditiveBlending,depthWrite:false}));
    sp.scale.setScalar(6);o.add(sp);

    o.position.set(c.x,c.y,c.z);
    o.scale.setScalar(c.s);
    o.userData={rx:(Math.random()*.003+.0008),ry:(Math.random()*.003+.0008),fy:Math.random()*Math.PI*2,baseY:c.y};
    group.add(o);items.push(o);
  }

  /* glowing dust */
  const N=420,pos=new Float32Array(N*3);
  for(let i=0;i<N*3;i++)pos[i]=(Math.random()-.5)*46;
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const pts=new THREE.Points(pg,new THREE.PointsMaterial({map:halo,color:0xaab0ff,size:.5,
    transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false}));
  scene.add(pts);

  let tx=0,ty=0,mx=0,my=0,scrollY=0;
  addEventListener('mousemove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;});
  addEventListener('scroll',()=>scrollY=window.scrollY);
  const clock=new THREE.Clock();
  (function loop(){
    const t=clock.getElapsedTime();
    tx+=(mx-tx)*.045;ty+=(my-ty)*.045;
    group.rotation.y=tx*.22;group.rotation.x=ty*.16;
    items.forEach(o=>{o.rotation.x+=o.userData.rx;o.rotation.y+=o.userData.ry;
      o.position.y=o.userData.baseY+Math.sin(t*.6+o.userData.fy)*.4;});
    pts.rotation.y=t*.02;
    camera.position.y=-scrollY*.0015;
    renderer.render(scene,camera);
    requestAnimationFrame(loop);
  })();
  addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
}
