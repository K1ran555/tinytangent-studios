const API_KEY = "AIzaSyAJVe8OE6b6LDwcjDABcN1Sd4jalghNqf4";

// ── SECURITY HELPERS ──────────────────────────────────────────
// Escape any string before it goes into innerHTML / an attribute.
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
// A valid Google Drive ID is only these characters — reject anything else.
function validDriveId(s){ return /^[a-zA-Z0-9_-]{10,100}$/.test(s); }

const DRIVE_FOLDERS = {
  weddings:  "1SKxJmmXvVprGS0_USgkWlb8YM-DtXaWQ",
  birthdays: "1UdaP9e3uObF3Gqzsh3etSZ90WKAAk1av",
  property:  "1ukJQnkYOCz2lM8gLWOoKaZdvB-Vpt6mO",
};

const HERO_IMAGES = [
  { id: "1jcx3ij7_4c2zXPOA8YkJ1Nr94Xj9acf3", label: "Kitchen / Open Plan Living" },
  { id: "19RXrqzRDxIR76g4oWIoIViakNN2XNaQ9", label: "Lounge Extension" },
];

const PROPERTY_FALLBACK = [
  { id: "1jcx3ij7_4c2zXPOA8YkJ1Nr94Xj9acf3", label: "Kitchen / Open Plan Living" },
  { id: "19RXrqzRDxIR76g4oWIoIViakNN2XNaQ9", label: "Lounge Extension" },
  { id: "1Vk_NkNjZVY2YM5oAFsVzChPjFKA6gnhQ", label: "Exterior — Rear Garden" },
  { id: "1G4DufPkq_H1dLO9TTvIvulCe3gg6kFJ5", label: "Exterior — Orangery" },
  { id: "1-RSV1l-QzieLMYhLgeTeG5Jvww6s4Hff", label: "Home Office" },
  { id: "14y9DREhu4ziMbZORATtdluhoOHCxZpZs", label: "Home Office — Desk" },
  { id: "1Ll0gIAVYOoZSqMqs8ZNDsz01jncdIrkp", label: "Hallway & Staircase" },
  { id: "1T0LkOzTsMhvA4RtsmHLvYkPkZr74XEog", label: "WC / Cloakroom" },
];

const VIDEOS = {
  weddings:  [],
  birthdays: [],
  personal:  [],
};

function driveImg(id){
  const map = {
    "1jcx3ij7_4c2zXPOA8YkJ1Nr94Xj9acf3": "images/kitchen.jpg",
    "19RXrqzRDxIR76g4oWIoIViakNN2XNaQ9":  "images/lounge.jpg",
    "1Vk_NkNjZVY2YM5oAFsVzChPjFKA6gnhQ":  "images/ob1.jpg",
    "1G4DufPkq_H1dLO9TTvIvulCe3gg6kFJ5":  "images/ob2.jpg",
    "1-RSV1l-QzieLMYhLgeTeG5Jvww6s4Hff":  "images/office_1.jpg",
    "14y9DREhu4ziMbZORATtdluhoOHCxZpZs":  "images/office_2.jpg",
    "1Ll0gIAVYOoZSqMqs8ZNDsz01jncdIrkp":  "images/stairs.jpg",
    "1T0LkOzTsMhvA4RtsmHLvYkPkZr74XEog":  "images/toilet.jpg",
  };
  return map[id] || `https://drive.google.com/uc?export=view&id=${id}`;
}
function driveThumb(id){ return `https://drive.google.com/thumbnail?id=${id}&sz=w800`; }
function driveEmbed(id){ return `https://drive.google.com/file/d/${id}/preview`; }

async function driveList(folderId){
  const url = `https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+trashed=false&fields=files(id,name,mimeType)&orderBy=name&key=${API_KEY}`;
  const r = await fetch(url);
  const d = await r.json();
  return d.files || [];
}
async function getFolders(id){ const f=await driveList(id); return f.filter(x=>x.mimeType==='application/vnd.google-apps.folder'); }
async function getImages(id){ const f=await driveList(id); return f.filter(x=>x.mimeType&&x.mimeType.startsWith('image/')); }

async function buildPhotoPanel(panelId, folderId, enquiryType){
  const panel = document.getElementById(panelId);
  if(!panel) return;
  panel.innerHTML = '<div style="padding:3rem;text-align:center;color:var(--muted);font-size:0.8rem;letter-spacing:0.1em;text-transform:uppercase;">Loading gallery…</div>';
  try{
    const subs = await getFolders(folderId);
    let html = '';
    if(subs.length === 0){
      const imgs = await getImages(folderId);
      html = imgs.length ? buildSection('Gallery', imgs, enquiryType, 0) : buildEmpty(enquiryType);
    } else {
      for(let i=0;i<subs.length;i++){
        const imgs = await getImages(subs[i].id);
        if(imgs.length) html += buildSection(subs[i].name, imgs, enquiryType, i);
      }
      if(!html) html = buildEmpty(enquiryType);
    }
    panel.innerHTML = html;
  } catch(e){ panel.innerHTML = buildEmpty(enquiryType); }
}

function buildSection(title, images, enquiryType, idx){
  const ids = JSON.stringify(images.map(f=>f.id));
  const grid = images.map((f,i)=>`
    <div class="photo-item" onclick='openDriveLb(${i},${ids})'>
      <img src="${driveThumb(f.id)}" alt="${esc(f.name)}" loading="lazy">
      <div class="photo-overlay"><span class="photo-label">${esc(f.name.replace(/\.[^.]+$/,''))}</span></div>
    </div>`).join('');
  return `<div class="category-section">
    <div class="category-header">
      <span class="category-title">${esc(title)}</span>
      <span class="category-count">${images.length} photo${images.length!==1?'s':''}</span>
    </div>
    <div class="photo-grid">${grid}</div>
    <div class="enquire-strip">
      <div class="enquire-strip-text"><h4>Like what you see?</h4><p>Get in touch to discuss your project.</p></div>
      <button class="btn-enquire" onclick="openModal('${enquiryType}')">Enquire</button>
    </div>
  </div>`;
}

function buildEmpty(enquiryType){
  return `<div class="category-section">
    <div class="photo-placeholder" style="aspect-ratio:3/1;margin-bottom:1rem;">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg>
      <span>Photos coming soon</span>
    </div>
    <div class="enquire-strip">
      <div class="enquire-strip-text"><h4>Interested?</h4><p>Get in touch to discuss your project.</p></div>
      <button class="btn-enquire" onclick="openModal('${enquiryType}')">Enquire</button>
    </div>
  </div>`;
}

async function buildPropPortfolio(){
  const grid = document.getElementById('prop-portfolio-grid');
  if(!grid) return;
  useFallback(grid);
}
function useFallback(grid){
  window._propIds = PROPERTY_FALLBACK.map(p=>p.id);
  grid.innerHTML = PROPERTY_FALLBACK.map((p,i)=>`
    <div class="masonry-item" data-idx="${i}" data-src="${driveImg(p.id)}">
      <img src="${driveImg(p.id)}" alt="${p.label}" loading="lazy">
      <div class="masonry-overlay"><span class="masonry-label">${p.label}</span></div>
    </div>`).join('');
  grid.querySelectorAll('.masonry-item').forEach(el=>{
    el.addEventListener('click', function(){
      openDriveLb(parseInt(this.dataset.idx), window._propIds);
    });
  });
}