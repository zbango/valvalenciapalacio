'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
const sky=$('.sky'),portrait=$('.portrait'),title=$('h1'),mast=$('.mast'),clouds=$('.clouds');
const star=$('.star'),heart=$('.heart'),front=all('.hi,.explore,.rightnote,.wish-note,.glimmers');
const gold=sculpture($('#foilStar'),false),pink=sculpture($('#foilHeart'),true);
const preview=$('.clip video'),music=$('#music'),toggle=$('#audio');
let tx=0,ty=0,x=0,y=0,last=-100,alive=true,raf=0;
let wishStart=-3200;
let spinStart=-2000,turnFrom=0,turnTo=0,pose=0,lightFrom=0,lightTo=0,lightMix=0;
[[5,43,17],[28,67,12],[91,51,29],[70,40,22],[87,68,11],[8,56,10],[30,18,16],[78,68,13]].forEach(([l,t,w],i)=>{
  const s=document.createElement('span');
  s.innerHTML=icon('spark');
  s.firstChild.style.cssText='left:'+l+'%;top:'+t+'%;width:'+w+'px;animation-delay:-'+(i*.8)+'s';
  $('.glimmers').append(s);
});
function fit(){
  const scale=(sky.clientWidth*.918)/mast.offsetWidth;
  mast.style.transformOrigin='top left';
  mast.style.transform='scale('+scale+','+scale*clamp(sky.clientHeight/sky.clientWidth*1.7,.8,1.55)+')';
  mast.style.marginLeft='4.1%';
  title.style.setProperty('--signature',mast.offsetHeight*scale*clamp(sky.clientHeight/sky.clientWidth*1.7,.8,1.55)*.84+'px');
  draw(performance.now(),true);
}
function draw(now,force=false){
  if(!force)raf=0;
  const reduced=motion.matches;
  const time=reduced?0:now*.001, scroll=reduced?0:clamp(-$('.cover').getBoundingClientRect().top/sky.offsetHeight);
  x=reduced?0:x+(tx-x)*.075; y=reduced?0:y+(ty-y)*.075;
  const wave=Math.sin(time*1.12),a=scroll*1.6;
  title.style.transform='translate3d('+(-x*11)+'px,'+(-a*32-y*1.5)+'%,0) scale('+(1+scroll*.28)+')';
  portrait.style.transform='translate3d(calc(-50% + '+x*16+'px),'+(a*26+y*.48)+'%,0) scale('+(1+scroll*.12)+')';
  clouds.style.transform='translate3d('+(-x*.75)+'%,'+(-y*.8)+'%,0) scale('+(1+.2*scroll)+')';
  // Movimiento corto al tocar el corazón. La luz sigue el cambio de cielo.
  const step=reduced?1:clamp((now-spinStart)/1180);
  const ease=step*step*(3-2*step);
  const beat=Math.sin(step*Math.PI);
  const turn=turnFrom+(turnTo-turnFrom)*ease;
  lightMix=lightFrom+(lightTo-lightFrom)*ease;
  pose=turn;
  heart.style.transform='translate3d('+(x*17+a*190)+'px,'+(y*15+wave*6-a*260)+'px,0) rotate('+(wave*3+x*8+a*96-beat*9)+'deg) scale('+(1+.075*beat)+')';
  const wishProgress=reduced?1:clamp((now-wishStart)/1080);
  const roll=wishProgress===1?0:wishProgress*wishProgress*(3-2*wishProgress);
  const lift=Math.sin(Math.PI*wishProgress);
  star.style.transform='translate3d('+(-x*24-a*200)+'px,'+(-y*21-wave*8-a*150-9*beat-12*lift)+'px,0) rotate('+(x*8-wave*5-a*120+beat*17+roll*360)+'deg) scale('+(1+.17*lift)+')';
  front.forEach(o=>{o.style.opacity=clamp(1-scroll*3.1);o.style.visibility=scroll>.32?'hidden':'visible'});
  if(force||step<1||wishProgress<1||now-last>=22){
    pink(.19+.16*wave+x*.52+scroll*2+turn,-.12+y*.38+.105*Math.sin(time*.9)+beat*.21,lightMix);
    gold(-.24+.24*Math.sin(time*.86)-x*.54-.72*beat+.95*lift,.18-y*.42+.12*Math.sin(time*.74)-beat*.23-.53*lift,lightMix);
    last=now;
  }
  if(alive&&!reduced&&!raf)raf=requestAnimationFrame(t=>draw(t));
}
function resume(){
  alive=sky.getBoundingClientRect().bottom>0&&!document.hidden&&!document.querySelector('dialog[open]');
  if(alive&&!motion.matches){
    if(!preview.hasAttribute('src')&&!navigator.connection?.saveData)preview.src=media('reel.mp4');
    if(preview.hasAttribute('src'))preview.play().catch(()=>{});
  }else preview.pause();
  draw(performance.now(),true);
}
sky.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;
});
sky.onpointerleave=()=>{tx=ty=0};
document.fonts.ready.then(fit);
addEventListener('resize',fit);
motion.onchange=resume;
new IntersectionObserver(resume).observe(sky);
document.addEventListener('visibilitychange',resume);
fit();
// El paquete autónomo define VAL_ASSETS. El repositorio usa rutas relativas.
function media(path){
  const version = /^\d+\.mp4$/.test(path) && location.protocol !== 'file:' ? '?v=original' : '';
  return window.VAL_ASSETS?.[path] || 'media/'+path+version;
}
const videos=[
  [4,'Una noche en Sunset','Presentación en cámara','Val sonríe mientras sirven la cena en una terraza.',57],
  [3,'Escapada al campo','Turismo','Val extiende la mano junto a un estanque entre montañas.',22],
  [7,'Açaí en Pance','Reseña','Val prueba un helado de açaí con fruta.',38],
  [9,'Max y Pet Lop','Historia UGC','Val sonríe junto a Max, un perro negro.',36],
  [1,'¿Casa o apartamento?','Inmobiliaria','Val presenta un servicio de arriendo al aire libre.',15],
  [6,'Cómo llegar a Depilati','Guía','Val baja las escaleras del centro comercial.',49],
  [5,'La Sabrosita','Producto en tienda','Val empuja un carrito amarillo por el supermercado.',26],
  [8,'Aniversario LaSkin','Belleza','Val escoge un producto de cuidado facial.',18],
  [0,'Baby Botox','Experiencia personal','Val se graba frente al espejo antes del procedimiento.',44],
  [2,'Sunset desde arriba','Reseña','Val abre una empanada con vistas a Cali.',48]
];
const photos=[
  [12,'Un rato de sol','Estilo de vida','Val de gafas de sol y blusa fucsia en un balcón.'],
  [16,'Primer mordisco','Gastronomía','Val disfruta de una galleta a media tarde.'],
  [41,'Toque de color','Belleza','Val aplica rubor con una brocha.'],
  [47,'Una tarde con Max','Mascotas','Val abraza a Max entre los árboles.'],
  [23,'Al caer la noche','Retrato','Autorretrato de Val con flores blancas al fondo.'],
  [44,'Desde el balcón','Estilo de vida','Val en un balcón con las montañas de fondo.'],
  [53,'Recién hechas','Gastronomía','Val parte una empanada junto a la ventana.'],
  [21,'Del otro lado','Retrato','Val sostiene su celular en una feria al aire libre.']
];
const showreel=['reel','Val en 16 segundos','Reel','Una selección de momentos con Val en Cali.',16];
const formatList=[
  ['Video UGC','Una historia en primera persona que muestra cómo entra tu producto en mi día a día.'],
  ['Unboxing','Desde que llega la caja hasta la primera prueba. Muestro el empaque, el contenido y los detalles que me llaman la atención.'],
  ['Reseña','Pruebo tu producto o visito tu espacio y cuento qué encontré, qué me sorprendió y a quién se lo recomendaría.'],
  ['Presentación en cámara','Pongo voz y cara a tu lanzamiento. También puedo guiar un recorrido o explicar cómo funciona un servicio.'],
  ['Fotografía','Retratos y fotos de producto en uso, pensados para tu marca y sus redes.']
];
const stage=$('.stage'),track=$('.track'),dots=$('.dots'),tabs=all('.tabset button'),switcher=$('#switch');
const viewer=$('#viewer'),contact=$('#contact'),frame=$('figure');
let collection=videos, index=0, tiles=[],grid=false, drag=null,ignoreClick=false,transition=0;
const pad=n=>String(n).padStart(2,'0');
function wrap(n){return (n%collection.length+collection.length)%collection.length}
function layout(offset=0,live=false){
  if(!tiles.length||grid)return;
  const phone=innerWidth<=760, w=tiles[0].offsetWidth;
  const gap=w*(phone?1.04:1.075);
  tiles.forEach((tile,i)=>{
    const diff=wrap(i-index+collection.length/2)-collection.length/2;
    const d=diff+offset, far=Math.abs(d);
    const visible=far<3.7;
    const enter=transition;
    const xx=d*gap*(1-enter*.67), yy=Math.pow(far,1.53)*w*.047 + enter*(w*.45+far*32);
    const zz=-far*w*.35-enter*250;
    const prev=Number(tile.dataset.prev||0);
    tile.style.transition=(live||Math.abs(prev-d)>3)?'none':'';
    tile.dataset.prev=d;
    tile.style.transform='translate(-50%,-50%) translate3d('+xx+'px,'+yy+'px,'+zz+'px) rotateY('+(-clamp(d,-1.85,1.85)*18+enter*27)+'deg) rotateZ('+(d*(2+enter*10))+'deg)';
    tile.style.opacity=visible?1:0;
    tile.style.pointerEvents=visible?'auto':'none';
    tile.style.zIndex=10-Math.round(far);
  });
}
function current(n){
  index=wrap(n);
  tiles.forEach((tile,i)=>{
    tile.classList.toggle('active',index===i);
    tile.tabIndex=grid||index===i?0:-1;
    tile.setAttribute('aria-hidden',!grid&&index!==i?'true':'false');
    dots.children[i].setAttribute('aria-current',index===i?'true':'false');
  });
  $('#name').textContent=collection[index][1];
  $('#category').textContent=collection[index][2];
  layout();
}
function populate(n=0){
  stage.classList.toggle('grid',grid);
  stage.tabIndex=grid?-1:0;
  stage.setAttribute('aria-roledescription',grid?'cuadrícula':'carrusel');
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',(i===0)===(collection===videos)));
  const label=grid?'Ver carrusel':'Ver cuadrícula';
  switcher.title=label;switcher.setAttribute('aria-label',label);
  switcher.querySelector('path').setAttribute('d',grid?'M7 3h10v18H7zM3 6v12M21 6v12':'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z');
  dots.replaceChildren();
  tiles=collection.map(([id,name,type,alt,duration],i)=>{
    const tile=document.createElement('button'), dot=document.createElement('button');
    tile.className='tile';
    tile.setAttribute('aria-label',(duration?'Reproducir ':'Ampliar ')+name);
    tile.innerHTML='<img draggable="false" alt=""><span class="num">'+pad(i+1)+'</span><span class="circle">'+icon(duration?'play':'up')+'</span><span class="duration">'+(duration?'0:'+pad(duration):'')+'</span>';
    tile.firstChild.alt=alt;
    tile.firstChild.src=media(id+'.jpg');
    tile.onclick=e=>{
      if(ignoreClick && e.detail)return;
      if(grid||i===index)openPiece(collection,i);else current(i);
    };
    dot.setAttribute('aria-label','Mostrar '+name);
    dot.onclick=()=>current(i);
    dots.append(dot);
    return tile;
  });
  track.replaceChildren(...tiles);
  current(n);
}
populate();
tabs.forEach((b,i)=>b.onclick=()=>{collection=i?photos:videos;populate()});
switcher.onclick=()=>{grid=!grid;populate(index)};
$('.pager .prev').onclick=()=>current(index-1);
$('.pager .next').onclick=()=>current(index+1);
stage.onkeydown=e=>{
  if(grid||!['ArrowLeft','ArrowRight','Home','End','Enter'].includes(e.key))return;
  if(e.key==='Enter'&&e.target!==stage)return;
  e.preventDefault();
  if(e.key==='Enter'){openPiece(collection,index);return}
  current(({ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:collection.length-1})[e.key]);
  if(e.target!==stage)tiles[index].focus({preventScroll:true});
};
stage.addEventListener('pointerdown',e=>{
  ignoreClick=false;
  if(grid||e.button!==0||!e.isPrimary)return;
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,dx:0};
});
stage.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x;
  if(!ignoreClick&&Math.abs(dx)<8)return;
  if(!ignoreClick && Math.abs(dx)<Math.abs(e.clientY-drag.y)){drag=null;return}
  ignoreClick=true;
  stage.setPointerCapture(e.pointerId);
  drag.dx=clamp(dx/tiles[0].offsetWidth,-1.65,1.65);
  layout(drag.dx,true);
});
function drop(e){
  if(!drag||drag.id!==e.pointerId)return;
  const dx=drag.dx;
  drag=null;
  current(index-(Math.abs(dx)>.15&&e.type!=='pointercancel'?Math.sign(dx)*Math.max(1,Math.round(Math.abs(dx))):0));
}
window.addEventListener('pointerup',drop);
window.addEventListener('pointercancel',drop);
function enterStage(){
  const rect=stage.getBoundingClientRect();
  const next=motion.matches?0:clamp((rect.top/innerHeight-.37)/.72);
  if(next!==transition&&!drag){transition=next;layout(0,true)}
}
addEventListener('scroll',enterStage,{passive:true});
addEventListener('resize',()=>{layout();enterStage()});
motion.addEventListener('change',enterStage);
enterStage();

// Sonido y visor
let enabled=false, group=videos,position=0;
music.volume=.55;
function mix(){
  toggle.setAttribute('aria-pressed',enabled);
  toggle.title=enabled?'Pausar música':'Activar música';
  if(enabled&&!viewer.open&&!document.hidden){
    music.play().catch(()=>{if(enabled&&!viewer.open&&!document.hidden){enabled=false;mix()}});
  }else music.pause();
}
toggle.onclick=()=>{enabled=!enabled;mix()};
document.addEventListener('visibilitychange',()=>{mix();if(document.hidden)frame.querySelector('video')?.pause()});
const clearViewer=()=>{
  const v=frame.querySelector('video');
  if(v){v.pause();v.removeAttribute('src');v.load()}
  frame.replaceChildren();
};
function openPiece(list,n){
  closeMenu();clearViewer();
  group=list;position=(n+list.length)%list.length;
  const [id,name,type,alt,duration]=list[position];
  const el=document.createElement(duration?'video':'img');
  if(duration){
    el.controls=true;el.playsInline=true;el.poster=media(id+'.jpg');el.src=media(id+'.mp4');
    el.setAttribute('aria-label',name+(id==='reel'?' con música instrumental':' con audio original'));
  }else{el.src=media(id+'.jpg');el.alt=alt}
  frame.append(el);
  $('#pieceTitle').textContent=name;
  $('#counter').textContent=(list.length===1?'Reel':pad(position+1)+' / '+pad(list.length)+' · '+type);
  all('.viewerContent button').forEach(b=>b.hidden=list.length===1);
  if(!viewer.open)viewer.showModal();
  mix();resume();
  if(duration)el.play().catch(()=>{});
  if(list===collection)current(position);
}
$('#reel').onclick=()=>openPiece([showreel],0);
$('#viewer .prev').onclick=()=>openPiece(group,position-1);
$('#viewer .next').onclick=()=>openPiece(group,position+1);
viewer.onkeydown=e=>{
  if(group.length<2||e.target.tagName==='VIDEO')return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();openPiece(group,position+(e.key==='ArrowLeft'?-1:1));
  }
};
viewer.onclose=()=>{clearViewer();mix();resume()};
for(const modal of [viewer,contact,$('#review-viewer')]){
  modal.querySelector('.close').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
  });
}

// Solicitud local. La referencia se conserva al pasar del visor al formulario.
const form=$('form'),message=$('#message'),output=$('#message textarea'),ref=$('.ref'),feedback=$('[role=status]');
const format=form.elements.namedItem('format');
function edit(){
  message.hidden=true;form.hidden=false;feedback.textContent='';
  contact.scrollTop=0;
}
function brief(service,reference=''){
  closeMenu();edit();
  if(service!==undefined)format.selectedIndex=service;
  ref.hidden=!reference;
  ref.firstChild.textContent=reference?'Referencia: '+reference:'';
  contact.showModal();resume();
}
contact.onclose=resume;
$('.ref button').onclick=()=>{ref.hidden=true;ref.firstChild.textContent=''};
$('#similar').onclick=()=>{
  const [id,name,type]=group[position];
  const service=group===photos?4:type==='Reseña'?2:[1,4,6].includes(id)?3:0;
  viewer.close();brief(service,name);
};
formatList.forEach(([name,desc],i)=>{
  format.add(new Option(name,name));
  const row=document.createElement('details');
  row.innerHTML='<summary><small>'+pad(i+1)+'</small>'+name+'<span></span></summary><div><p>'+desc+'</p><button class="pill">Cotizar '+icon('up')+'</button></div>';
  row.querySelector('button').onclick=()=>brief(i);
  $('#formats').append(row);
});
all('[data-contact]').forEach(b=>b.onclick=()=>brief());
form.onsubmit=e=>{
  e.preventDefault();
  const d=Object.fromEntries(new FormData(form));
  output.value=['¡Hola, Val! Soy de '+d.brand.trim()+'. Me gustaría cotizar lo siguiente:',d.format+' · '+d.count+(d.count==='1'?' pieza':' piezas'),ref.hidden?'':ref.firstChild.textContent,'Uso: '+d.use,'Entrega: '+(d.deadline?d.deadline.split('-').reverse().join('/'):'por definir'),d.notes.trim(),'¡Gracias!'].filter(Boolean).join('\n');
  updateDrafts();form.hidden=true;message.hidden=false;contact.scrollTop=0;output.focus({preventScroll:true});
};
$('#message .edit').onclick=edit;
$('#copy').onclick=async()=>{
  let ok=false;
  try{await navigator.clipboard.writeText(output.value);ok=true}
  catch{output.focus();output.select();try{ok=document.execCommand('copy')}catch{}}
  feedback.textContent=ok?'Mensaje copiado.':'Selecciona el mensaje y cópialo.';
};
const stack=$('#stack');
stack.onclick=()=>{
  if(stack.classList.contains('flip'))return;
  stack.classList.add('flip');
  setTimeout(()=>{stack.prepend(stack.lastElementChild);stack.classList.remove('flip')},motion.matches?0:400);
};
const menu=$('#menu'),links=$('nav');
function closeMenu(){
  menu.setAttribute('aria-expanded','false');
  links.classList.remove('open');
}
menu.onclick=()=>{
  if(links.classList.contains('open'))closeMenu();
  else{links.classList.add('open');menu.setAttribute('aria-expanded','true');links.firstElementChild.focus({preventScroll:true})}
};
document.addEventListener('click',e=>{if(!menu.contains(e.target))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){closeMenu();menu.focus()}});
const clock=new Intl.DateTimeFormat('es-CO',{hour:'2-digit',minute:'2-digit',timeZone:'America/Bogota',hourCycle:'h23'});
function showTime(){$('time').textContent=clock.format(new Date())}
showTime();setInterval(showTime,20000);

// Cada estela tiene un punto medio dentro del cielo, un tamaño y un momento de salida.
const constellation=[
  [19,29,1.14,0],[67,12,.79,115],[86,37,1.3,240],[31,54,.85,310],
  [53,22,1.25,410],[9,45,.71,505],[78,54,.94,630],[39,10,.73,720],
  [95,26,.7,820],[26,39,1.21,950],[11,18,.89,1080],[71,31,1.06,1190],
  [48,47,.76,1300],[93,60,.84,1390],[15,61,1,1510],[82,16,1.16,1650]
];
const shower=$('.shower'), wishLabel=$('.wish-note span'), wishStatus=$('.wish-status');
let wishTimer=0;
function wish(){
  const now=performance.now();
  if(now-wishStart<1100)return;
  wishStart=now;
  clearTimeout(wishTimer);
  sky.classList.add('wishing');
  wishLabel.textContent='¡Que se cumpla!';
  wishStatus.textContent='¡Que se cumpla! El cielo se llena de estrellas.';
  const size=clamp(sky.clientWidth*.016,14,28);
  shower.replaceChildren(...constellation.map(([left,top,k,delay])=>{
    const trail=document.createElement('span');
    trail.style.cssText='left:'+left+'%;top:'+top+'%;font-size:'+size*k+'px;--speed:'+Math.round(980+340*k)+'ms;--delay:'+delay+'ms';
    trail.innerHTML='<i class="comet">'+icon('spark')+'<i></i></i>';
    return trail;
  }));
  wishTimer=setTimeout(()=>{
    sky.classList.remove('wishing');
    shower.replaceChildren();
    wishLabel.textContent='Pide un deseo';
    wishStatus.textContent='';
  },3150);
}
star.onclick=wish;

function switchLight(){
  const dusk=document.body.classList.toggle('evening');
  heart.setAttribute('aria-pressed',dusk);
  $('meta[name="theme-color"]').content=dusk?'#33104d':'#0753bf';
  spinStart=performance.now();
  lightFrom=lightMix;
  lightTo=dusk?1:0;
  turnFrom=pose;
  turnTo=Math.round(pose/(2*Math.PI)+1)*2*Math.PI;
  if(motion.matches){draw(spinStart,true);return}
  if($('#foilHeart').hidden){
    heart.animate([{scale:1},{scale:1.09},{scale:1}],{duration:580,easing:'ease-out'});
  }
  const box=heart.getBoundingClientRect(),sx=box.left+box.width*.5,sy=box.top+box.height*.5;
  $('.sunset').style.setProperty('--origin',sx+'px '+sy+'px');
  for(let i=0;i<26;i++){
    const a=i*Math.PI*2/26;
    const r=(.42+Math.random()*.84)*box.width;
    const el=document.createElement('span');
    el.className='dust';
    el.style.cssText='left:'+sx+'px;top:'+sy+'px;font-size:'+(7+18*Math.random())+'px';
    el.innerHTML=icon('spark');sky.append(el);
    el.animate([{transform:'translate(0,0) scale(.15)'},{opacity:1,offset:.44},{opacity:0,transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px) rotate(130deg) scale(.4)'}],{duration:650+Math.random()*650,easing:'cubic-bezier(.12,.67,.43,1)'}).onfinish=()=>el.remove();
  }
}
heart.onclick=switchLight;
$('.rightnote').onclick=switchLight;

// Las imágenes del mosaico y del visor son los mismos archivos originales.
const reviews=all('#quotes .review'), reviewViewer=$('#review-viewer');
const reviewFrame=$('.review-frame'), enlargedImage=$('.review-frame img'), zoom=$('#zoom-review');
let reviewIndex=0, startTouch=null;
function setReviewZoom(enlarged){
  reviewFrame.classList.toggle('enlarged',enlarged);
  zoom.textContent=enlarged?'Ajustar':'Acercar';
  reviewFrame.scrollLeft=reviewFrame.scrollTop=0;
}
function showReview(n){
  reviewIndex=(n+reviews.length)%reviews.length;
  const source=reviews[reviewIndex].querySelector('img');
  setReviewZoom(false);
  enlargedImage.src=source.src;
  enlargedImage.alt=source.alt;
  $('#review-title').textContent='Reseña '+pad(reviewIndex+1)+' / '+pad(reviews.length);
  if(!reviewViewer.open){reviewViewer.showModal();resume()}
}
reviews.forEach((button,i)=>button.onclick=()=>showReview(i));
reviewViewer.onclose=()=>{startTouch=null;resume()};
$('#review-viewer .prev').onclick=()=>showReview(reviewIndex-1);
$('#review-viewer .next').onclick=()=>showReview(reviewIndex+1);
zoom.onclick=()=>setReviewZoom(!reviewFrame.classList.contains('enlarged'));
let pan=null, moved=false;
reviewFrame.addEventListener('pointerdown',e=>{
  moved=false;
  if(e.pointerType!=='mouse'||e.button!==0||!reviewFrame.classList.contains('enlarged'))return;
  pan={x:e.clientX,y:e.clientY,left:reviewFrame.scrollLeft,top:reviewFrame.scrollTop};
  reviewFrame.setPointerCapture(e.pointerId);
});
reviewFrame.addEventListener('pointermove',e=>{
  if(!pan)return;
  const dx=e.clientX-pan.x,dy=e.clientY-pan.y;
  if(Math.abs(dx)+Math.abs(dy)>4)moved=true;
  if(moved)reviewFrame.scrollTo(pan.left-dx,pan.top-dy);
});
reviewFrame.addEventListener('lostpointercapture',()=>{pan=null});
reviewFrame.onclick=()=>{if(!moved)zoom.click()};
reviewViewer.onkeydown=e=>{
  if(e.target===reviewFrame&&reviewFrame.classList.contains('enlarged'))return;
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  showReview(reviewIndex+(e.key==='ArrowLeft'?-1:1));
};
reviewFrame.addEventListener('touchstart',e=>{
  startTouch=e.touches.length===1&&!reviewFrame.classList.contains('enlarged')?e.touches[0]:null;
},{passive:true});
reviewFrame.addEventListener('touchcancel',()=>{startTouch=null});
reviewFrame.addEventListener('touchend',e=>{
  if(!startTouch)return;
  const dx=e.changedTouches[0].clientX-startTouch.clientX;
  const dy=e.changedTouches[0].clientY-startTouch.clientY;
  startTouch=null;
  if(Math.abs(dx)>42&&Math.abs(dx)>1.4*Math.abs(dy))showReview(reviewIndex+(dx<0?1:-1));
},{passive:true});

// Los enlaces se preparan localmente. Solo se abren al elegir un canal.
function updateDrafts(){
  const body=encodeURIComponent(output.value);
  $('#email').href=$('#direct-email').href+'?subject='+encodeURIComponent('Solicitud de cotización UGC')+'&body='+body;
  $('#whatsapp').href=$('#direct-whatsapp').href+'?text='+body;
  feedback.textContent='';
}
output.addEventListener('input',updateDrafts);
