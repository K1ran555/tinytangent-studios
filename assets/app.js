// ── CURSOR ────────────────────────────────────────────────────
const cur = document.getElementById('cursor');
const curF = document.getElementById('cursor-follower');
let mx=0,my=0,fx=0,fy=0;
document.addEventListener('mousemove',e=>{
  mx=e.clientX;my=e.clientY;
  cur.style.left=mx+'px';cur.style.top=my+'px';
});
function animFollower(){
  fx+=(mx-fx)*0.12;fy+=(my-fy)*0.12;
  curF.style.left=fx+'px';curF.style.top=fy+'px';
  requestAnimationFrame(animFollower);
}
animFollower();

function attachCursorEffects(){
  document.querySelectorAll('a,button,.photo-item,.masonry-item,.video-thumb,.service-card,.package-card').forEach(el=>{
    if(el._cursorAttached) return;
    el._cursorAttached = true;
    el.addEventListener('mouseenter',()=>{cur.style.transform='translate(-50%,-50%) scale(2.5)';cur.style.background='transparent';cur.style.border='1px solid var(--gold)';curF.style.opacity='0';});
    el.addEventListener('mouseleave',()=>{cur.style.transform='translate(-50%,-50%) scale(1)';cur.style.background='var(--gold)';cur.style.border='none';curF.style.opacity='0.5';});
  });
}

// Re-attach cursor effects when Drive photos load dynamically
const cursorObserver = new MutationObserver(()=>attachCursorEffects());
cursorObserver.observe(document.body,{childList:true,subtree:true});

// ── MOBILE NAV ────────────────────────────────────────────────
function toggleNav(){
  const links=document.getElementById('nav-links');
  const btn=document.getElementById('hamburger');
  links.classList.toggle('open');
  btn.classList.toggle('open');
  document.body.style.overflow=links.classList.contains('open')?'hidden':'';
}
function closeNav(){
  document.getElementById('nav-links').classList.remove('open');
  document.getElementById('hamburger').classList.remove('open');
  document.body.style.overflow='';
}

// ── NAV SCROLL ────────────────────────────────────────────────
window.addEventListener('scroll',()=>{
  document.getElementById('main-nav').classList.toggle('scrolled',window.scrollY>60);
});

// ── PAGE SWITCHING ────────────────────────────────────────────

function scrollToSection(id){
  setTimeout(()=>{
    const el=document.getElementById(id);
    if(el) el.scrollIntoView({behavior:'smooth'});
  },50);
}

// ── WORK TABS ─────────────────────────────────────────────────
function switchWorkTab(btn,type){
  document.querySelectorAll('.work-tab').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.work-panel').forEach(p=>p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('wpanel-'+type).classList.add('active');
}

// ── VIDEO RENDER ──────────────────────────────────────────────
function renderVideos(list,gridId,countId){
  const g=document.getElementById(gridId);
  const c=document.getElementById(countId);
  if(!g) return;
  if(!list.length){
    g.innerHTML=`<div class="video-card"><div class="video-placeholder"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><polygon points="23,7 16,12 23,17 23,7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg><span>Videos coming soon</span></div><div class="video-info"><p class="video-title" style="color:var(--muted)">Add videos in the config above</p></div></div>`;
    if(c) c.textContent=''; return;
  }
  if(c) c.textContent=list.length+' film'+(list.length!==1?'s':'');
  g.innerHTML=list.map(v=>{
    const thumb=v.type==='youtube'?`https://img.youtube.com/vi/${v.id}/maxresdefault.jpg`:driveThumb(v.id);
    const url=v.type==='youtube'?`https://www.youtube.com/embed/${v.id}?autoplay=1`:driveEmbed(v.id);
    return `<div class="video-card"><div class="video-thumb" onclick="playVideo('${encodeURIComponent(url)}')"><img src="${thumb}" alt="${esc(v.title)}" loading="lazy"><div class="play-overlay"><div class="play-btn"><svg width="17" height="17" viewBox="0 0 24 24" fill="white"><polygon points="5,3 19,12 5,21"/></svg></div></div></div><div class="video-info"><p class="video-title">${esc(v.title)}</p><p class="video-meta">${esc(v.meta)}</p></div></div>`;
  }).join('');
}

// ── VIDEO PLAYER ──────────────────────────────────────────────
function playVideo(url){
  url=decodeURIComponent(url);
  const o=document.createElement('div');
  o.style.cssText='position:fixed;inset:0;z-index:900;background:rgba(0,0,0,0.97);display:flex;align-items:center;justify-content:center;';
  o.innerHTML=`<button onclick="this.parentNode.remove()" style="position:absolute;top:1.5rem;right:1.5rem;background:none;border:none;color:rgba(255,255,255,0.4);font-size:2rem;cursor:pointer;">×</button><iframe src="${url}" width="90%" height="80%" style="border:none;max-width:1100px;" allowfullscreen allow="autoplay"></iframe>`;
  o.addEventListener('click',e=>{if(e.target===o)o.remove();});
  document.body.appendChild(o);
}

// ── LIGHTBOX ──────────────────────────────────────────────────
let lbIds=[],lbIdx=0;
function openDriveLb(i,ids){
  lbSrcs=null;lbCaps=null;lbIds=ids;lbIdx=i;setLbCap('');
  document.getElementById('lb-img').src=driveImg(ids[i]);
  document.getElementById('lightbox').classList.add('open');
  document.body.style.overflow='hidden';
}
function closeLb(e){
  // Called directly (no event) from × button, or from overlay click
  if(e&&e.target&&e.target!==document.getElementById('lightbox')) return;
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow='';
}
// Separate handler for the × button to avoid event issues
document.addEventListener('DOMContentLoaded',()=>{
  const lbc=document.querySelector('.lb-close'); if(!lbc) return;
  lbc.addEventListener('click',()=>{
    document.getElementById('lightbox').classList.remove('open');
    document.body.style.overflow='';
  });
});
function lbNav(dir){
  const arr = lbSrcs || lbIds;
  if(!arr||!arr.length) return;
  lbIdx=(lbIdx+dir+arr.length)%arr.length;
  document.getElementById('lb-img').src = lbSrcs ? lbSrcs[lbIdx] : driveImg(lbIds[lbIdx]);
  setLbCap(lbCaps?lbCaps[lbIdx]:'');
}
document.addEventListener('keydown',e=>{
  if(!document.getElementById('lightbox').classList.contains('open')) return;
  if(e.key==='ArrowRight') lbNav(1);
  if(e.key==='ArrowLeft') lbNav(-1);
  if(e.key==='Escape'){document.getElementById('lightbox').classList.remove('open');document.body.style.overflow='';}
});

// ── MODAL ─────────────────────────────────────────────────────
function openModal(type){
  document.getElementById('modal-type').textContent=type;
  document.getElementById('modal-enquiry-type').value=type;
  document.getElementById('enquiry-modal').classList.add('open');
  document.body.style.overflow='hidden';
}
function closeModal(e){
  const m=document.getElementById('enquiry-modal');
  if(e&&e.type==='click'&&e.target!==m&&!e.target.closest('.modal-close')) return;
  m.classList.remove('open');
  document.body.style.overflow='';
}
function handleModalSubmit(e){
  e.preventDefault();
  const btn=document.getElementById('modal-submit-btn');
  btn.textContent='Sending…';btn.disabled=true;
  fetch('https://formspree.io/f/mkoadgja',{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(e.target)).toString()})
  .then(r=>r.ok?r:Promise.reject())
  .then(()=>{btn.textContent='Sent ✓';btn.style.background='#4a7c5c';e.target.reset();})
  .catch(()=>{btn.textContent='Error — try again';btn.style.background='#8c3a3a';btn.disabled=false;});
}
function handlePropSubmit(e){
  e.preventDefault();
  const btn=document.getElementById('prop-submit-btn');
  btn.textContent='Sending…';btn.disabled=true;
  fetch('https://formspree.io/f/mkoadgja',{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(e.target)).toString()})
  .then(r=>r.ok?r:Promise.reject())
  .then(()=>{btn.textContent='Enquiry sent ✓';btn.style.background='#4a7c5c';document.getElementById('phone-reveal').style.display='block';e.target.reset();})
  .catch(()=>{btn.textContent='Error — try again';btn.style.background='#8c3a3a';btn.disabled=false;});
}

// ── GALLERY ───────────────────────────────────────────────────
function openGallery(){
  const code=document.getElementById('gallery-code').value.trim();
  if(!code) return;
  let id=code;
  const m=code.match(/folders\/([a-zA-Z0-9_-]+)/);
  if(m) id=m[1];
  if(!validDriveId(id)){ return; }
  document.getElementById('gallery-iframe').src=`https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(id)}#grid`;
  const f=document.getElementById('gallery-frame');
  f.classList.add('open');
  f.scrollIntoView({behavior:'smooth'});
}

// ── SCROLL REVEAL ─────────────────────────────────────────────
function initReveals(){
  const obs=new IntersectionObserver(entries=>{
    entries.forEach((e,i)=>{
      if(e.isIntersecting) setTimeout(()=>e.target.classList.add('visible'),i*80);
    });
  },{threshold:0.08});
  document.querySelectorAll('.reveal:not(.visible),.reveal-left:not(.visible),.reveal-right:not(.visible)').forEach(r=>obs.observe(r));
}

// ── INIT ──────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded',()=>{
  // Hero images
  const top=document.getElementById('hero-img-top');
  const bot=document.getElementById('hero-img-bottom');
  if(top&&bot&&HERO_IMAGES.length>=2){
    top.innerHTML=`<img src="${driveImg(HERO_IMAGES[0].id)}" alt="${esc(HERO_IMAGES[0].label)}" loading="eager">`;
    bot.innerHTML=`<img src="${driveImg(HERO_IMAGES[1].id)}" alt="${esc(HERO_IMAGES[1].label)}" loading="eager">`;
  }

  // Property hero
  const pg=document.getElementById('prop-hero-grid');
  if(pg&&HERO_IMAGES.length>=2){
    pg.innerHTML=HERO_IMAGES.slice(0,2).map(img=>`<div class="prop-img-cell"><img src="${driveImg(img.id)}" alt="${img.label}" loading="eager"></div>`).join('');
  }

  // Videos
  renderVideos(VIDEOS.weddings,'grid-vid-wed','cnt-vid-wed');
  renderVideos(VIDEOS.birthdays,'grid-vid-bday','cnt-vid-bday');
  renderVideos(VIDEOS.personal,'grid-vid-personal','cnt-vid-personal');

  // Drive photo panels
  buildPhotoPanel('drive-panel-weddings',DRIVE_FOLDERS.weddings,'Wedding Photography');
  buildPhotoPanel('drive-panel-birthdays',DRIVE_FOLDERS.birthdays,'Event Photography');
  buildPropPortfolio();

  // Gallery hash
  const hash=window.location.hash;
  if(hash.startsWith('#gallery/')){
    const code=hash.replace('#gallery/','');
    const m=code.match(/folders\/([a-zA-Z0-9_-]+)/);
    const id=m?m[1]:code;
    if(validDriveId(id)){
      document.getElementById('gallery-code').value=code;
      scrollToSection('client-gallery');
      openGallery();
    }
  }

  initReveals();
});

function toggleDark(){
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  localStorage.setItem('tts-theme', isDark ? 'light' : 'dark');
}
// Restore theme on load
(function(){
  const saved = localStorage.getItem('tts-theme');
  if(saved === 'dark') document.documentElement.setAttribute('data-theme','dark');
})();

// Review portal submission
async function submitReview(){
  const email = document.getElementById('rv-email').value.trim();
  const name = document.getElementById('rv-name').value.trim();
  const body = document.getElementById('rv-body').value.trim();
  const stars = document.getElementById('rv-stars').value;
  const msg = document.getElementById('rv-msg');
  if(!email||!name||!body){msg.style.color='#c0392b';msg.textContent='Please fill in all fields.';return;}
  msg.style.color='var(--muted)';msg.textContent='Sending...';
  try{
    const res = await fetch('https://formspree.io/f/mkoadgja',{
      method:'POST',
      headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify({email,name,review:body,stars,_subject:'New TTS Review — '+name})
    });
    if(res.ok){
      msg.style.color='#27ae60';
      msg.textContent='Thanks! Your review will appear once verified.';
      document.getElementById('rv-email').value='';
      document.getElementById('rv-name').value='';
      document.getElementById('rv-body').value='';
    } else {
      msg.style.color='#c0392b';msg.textContent='Something went wrong. Try again or email kiran@tinytangentstudios.co.uk.';
    }
  }catch(e){msg.style.color='#c0392b';msg.textContent='Network error. Please try again.';}
}

// ── AUTOMOTIVE GALLERY (reuses the existing lightbox) ─────────
var lbSrcs=null, lbCaps=null;
function setLbCap(t){ var c=document.getElementById('lb-cap'); if(c) c.textContent=t||''; }
function openUrlLb(i,urls,caps){
  lbIds=[];lbSrcs=urls;lbCaps=caps;lbIdx=i;
  document.getElementById('lb-img').src=urls[i];
  setLbCap(caps?caps[i]:'');
  document.getElementById('lightbox').classList.add('open');
  document.body.style.overflow='hidden';
}
document.addEventListener('click',function(e){
  var img=e.target.closest('.auto-item img'); if(!img) return;
  var grid=img.closest('.auto-grid'); if(!grid) return;
  var imgs=[].slice.call(grid.querySelectorAll('.auto-item img'));
  var urls=imgs.map(function(x){return x.currentSrc||x.src;});
  var caps=imgs.map(function(x){
    var f=x.closest('figure'), t=f&&f.querySelector('.auto-cap-t'), l=f&&f.querySelector('.auto-cap-l');
    return [t&&t.textContent,l&&l.textContent].filter(Boolean).join(' \u00b7 ');
  });
  openUrlLb(imgs.indexOf(img),urls,caps);
});
document.addEventListener('keydown',function(e){
  var lb=document.getElementById('lightbox');
  if(!lb||!lb.classList.contains('open'))return;
  if(e.key==='Escape')closeLb();
  else if(e.key==='ArrowLeft')lbNav(-1);
  else if(e.key==='ArrowRight')lbNav(1);
});
