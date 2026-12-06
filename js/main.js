const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Safari and every iOS browser (WebKit) ignore WebM transparency and would show the kite on a black box: drop it there
const ua=navigator.userAgent,webkitOnly=/iP(hone|ad|od)/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||/^((?!chrome|chromium|crios|fxios|edg|android).)*safari/i.test(ua);
if(webkitOnly)document.querySelectorAll('.kite').forEach(k=>k.remove());

// intro: short loader; shows at least ~1.6s, finishes when the page has loaded (4s cap)
const intro=$('#intro'),t0=performance.now();let ended=false;
function endIntro(){if(ended)return;ended=true;intro.classList.add('done');setTimeout(()=>intro.classList.add('out'),calm?0:380);setTimeout(()=>intro.remove(),calm?400:1250)}
function ready(){setTimeout(endIntro,calm?0:Math.max(0,1600-(performance.now()-t0)))}
document.readyState==='complete'?ready():addEventListener('load',ready);setTimeout(endIntro,4000);

// entry <-> industry
// ENTRY switch: false = skip the two-door screen and open the portfolio straight away (AI showcase not launched yet).
// Set to true to bring back the two doors, Home-returns-to-doors and the "Back to selection" button.
const ENTRY=false;
let inited=false;
function enter(){$('#entry').hidden=true;$('#industry').hidden=false;scrollTo(0,0);if(!inited){inited=true;if(window.gsap)animate()}else if(window.ScrollTrigger)ScrollTrigger.refresh()}
$('#goInd').onclick=e=>{e.preventDefault();enter()};
function toEntry(e){e&&e.preventDefault();if(!ENTRY){scrollTo({top:0,behavior:calm?'auto':'smooth'});return}$('#industry').hidden=true;$('#entry').hidden=false;scrollTo(0,0)}
$$('.toEntry').forEach(b=>b.onclick=toEntry);
if(!ENTRY){$$('.contact .back').forEach(b=>b.style.display='none');enter()}

// reveal on scroll
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.rv').forEach((el,i)=>{if(calm)el.classList.add('in');else{if(el.closest('.hero'))el.style.transitionDelay=(i*.12)+'s';io.observe(el)}});

function animate(){
  gsap.registerPlugin(ScrollTrigger);if(calm)return;
  if($('.contact .kite'))gsap.from('.contact .kite',{scrollTrigger:{trigger:'#contact',start:'top 75%'},x:-120,y:60,opacity:0,duration:1.6,ease:'power3.out'});
  gsap.from('.xl .ln',{scaleY:0,ease:'none',scrollTrigger:{trigger:'.xl',start:'top 70%',end:'bottom 70%',scrub:.5}});
  gsap.from('.xr',{scrollTrigger:{trigger:'.xl',start:'top 80%'},y:30,opacity:0,stagger:.12,duration:.8,ease:'power3.out'});
  gsap.from('.xr .dot',{scrollTrigger:{trigger:'.xl',start:'top 80%'},scale:0,stagger:.12,duration:.5,ease:'back.out(3)'});
  gsap.set('.tq',{transition:'none'});gsap.from('.tq',{scrollTrigger:{trigger:'.tq-grid',start:'top 85%'},y:50,opacity:0,stagger:.1,duration:.9,ease:'power3.out',clearProps:'transform,opacity,transition'});
  gsap.from('a.big',{scrollTrigger:{trigger:'#contact',start:'top 70%'},y:40,opacity:0,duration:1,ease:'power3.out'});
}

// nav: smooth scroll to the section (sticky header offset comes from scroll-margin-top); Home returns to the two doors
function go(sel){const t=$(sel);if(t)t.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})}
$$('.nav a,.cta').forEach(a=>a.onclick=e=>{e.preventDefault();if(a.id==='navHome')return toEntry();go(a.getAttribute('href'))});
$('#toTop').onclick=e=>{e.preventDefault();scrollTo({top:0,behavior:calm?'auto':'smooth'})};

// drawers + phone (entrance once, then shell + loop)
const st=$('#pstage'),pe=$('.pe'),pl=$('.pl');let phase='idle',seen=false,motionOpen=true;
function showLoop(){pl.currentTime=0;const ok=()=>st.classList.add('live');const p=pl.play();p&&p.then?p.then(ok,ok):ok();phase='loop'}
function phoneUpdate(){
  if(!(seen&&motionOpen)){pe.pause();pl.pause();return}
  if(phase==='idle'){st.classList.remove('live');if(calm){showLoop();return}phase='entrance';pe.currentTime=0;const p=pe.play();p&&p.catch&&p.catch(showLoop)}
  else if(phase==='entrance')pe.play();else pl.play()}
pe.addEventListener('ended',showLoop);
new IntersectionObserver(([e])=>{seen=e.isIntersecting;phoneUpdate()},{threshold:.6}).observe(st);
$$('.dr').forEach(d=>d.addEventListener('click',()=>{if(d.classList.contains('on'))return;$$('.dr').forEach(x=>x.classList.remove('on'));d.classList.add('on');
  motionOpen=d.classList.contains('m');if(!motionOpen){phase='idle';pe.pause();pl.pause()}phoneUpdate()}));

// click-to-enlarge (slides + graphics), with prev/next within the same drawer
const zm=$('#zoom'),zImg=$('#zoom img'),zVid=$('#zoom video'),zCap=$('#zoom .zc'),zIdx=$('#zoom .zi');let zSet=[],zAt=0,zFrom=null;
function zShow(i){zAt=(i+zSet.length)%zSet.length;const b=zSet[zAt];const t=b.querySelector('img');const tw=t&&(+t.getAttribute('width')||t.naturalWidth),th=t&&(+t.getAttribute('height')||t.naturalHeight);zm.classList.toggle('tall',!!tw&&th/tw>1.8);zm.scrollTop=0;const isV=/\.mp4$/.test(b.dataset.full);zImg.hidden=isV;zVid.hidden=!isV;if(isV){zImg.removeAttribute('src');zVid.src=b.dataset.full;zVid.play().catch(()=>{})}else{zVid.pause();zVid.removeAttribute('src');zImg.src=b.dataset.full}zImg.alt=b.querySelector('img')?.alt||'';zCap.textContent=b.dataset.cap||'';zIdx.textContent=String(zAt+1).padStart(2,'0')+' / '+String(zSet.length).padStart(2,'0');
  const many=zSet.length>1;$('#zoom .zp').hidden=!many;$('#zoom .zn').hidden=!many;
  const nx=zSet[(zAt+1)%zSet.length];if(nx&&!/\.mp4$/.test(nx.dataset.full))new Image().src=nx.dataset.full}
function zOpen(b){zFrom=b;zSet=[...b.closest('.db').querySelectorAll('[data-full]')];zShow(zSet.indexOf(b));zm.hidden=false;document.documentElement.style.overflow='hidden';requestAnimationFrame(()=>zm.classList.add('in'));$('#zoom .zx').focus()}
function zClose(){zm.classList.remove('in');document.documentElement.style.overflow='';zVid.pause();setTimeout(()=>{zm.hidden=true;zImg.removeAttribute('src');zVid.removeAttribute('src')},300);zFrom&&zFrom.focus({preventScroll:true})}
$$('[data-full]').forEach(b=>{b.addEventListener('click',e=>{if(!b.closest('.dr.on'))return;e.stopPropagation();zOpen(b)});if(b.getAttribute('role')==='button')b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click()}})});
$('#zoom .zx').onclick=zClose;$('#zoom .zp').onclick=()=>zShow(zAt-1);$('#zoom .zn').onclick=()=>zShow(zAt+1);
zm.addEventListener('click',e=>{if(e.target===zm||e.target.tagName==='FIGURE')zClose()});
document.addEventListener('keydown',e=>{if(zm.hidden)return;if(e.key==='Escape')zClose();else if(e.key==='ArrowRight')zShow(zAt+1);else if(e.key==='ArrowLeft')zShow(zAt-1)});
let zx0=null;zm.addEventListener('touchstart',e=>{zx0=e.touches[0].clientX},{passive:true});
zm.addEventListener('touchend',e=>{if(zx0===null)return;const d=e.changedTouches[0].clientX-zx0;if(Math.abs(d)>50)zShow(zAt+(d<0?1:-1));zx0=null});

// experience accordion + cloud (tap on touch)
$$('.xr').forEach(r=>{const t=()=>{$$('.xr').forEach(x=>x!==r&&x.classList.remove('open'));r.classList.toggle('open')};r.onclick=t;r.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}}});
$$('.tq').forEach(s=>s.onclick=()=>{$$('.tq').forEach(x=>x!==s&&x.classList.remove('hot'));s.classList.toggle('hot')});

// scroll spy
const links=[...$$('.nav a'),$('.cta')];
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(l=>l.classList.toggle('on',l.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
$$('#industry > section').forEach(s=>spy.observe(s));

// mobile: header slides away while scrolling down, returns on any scroll up (and near the top)
const hdr=$('.top'),narrow=matchMedia('(max-width:800px)');let lastY=scrollY;
addEventListener('scroll',()=>{const y=scrollY,d=y-lastY;if(!narrow.matches||y<120)hdr.classList.remove('hide');else if(d>6)hdr.classList.add('hide');else if(d<-6)hdr.classList.remove('hide');if(Math.abs(d)>6||y<120)lastY=y},{passive:true});
narrow.addEventListener('change',()=>hdr.classList.remove('hide'));
