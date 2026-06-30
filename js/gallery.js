/* ==========================================================
   CARNET DE BORD I&D — gallery.js
========================================================== */

const filterBar   = document.getElementById('filterBar');
const galleryGrid = document.getElementById('galleryGrid');
const emptyState  = document.getElementById('emptyState');
const lightbox        = document.getElementById('lightbox');
const lightboxContent = document.getElementById('lightboxContent');
const lightboxDownload= document.getElementById('lightboxDownload');
const lightboxClose   = document.getElementById('lightboxClose');

let allMedias = {};
let currentFilter = 'all';

/* --- Construction des filtres par table --- */
TABLES.forEach(t => {
  const chip = document.createElement('button');
  chip.className = 'filter-chip';
  chip.dataset.filter = t.id;
  chip.textContent = t.label;
  filterBar.appendChild(chip);
});

filterBar.addEventListener('click', (e) => {
  const chip = e.target.closest('.filter-chip');
  if (!chip) return;
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  currentFilter = chip.dataset.filter;
  renderGrid();
});

/* --- Écoute Firebase (uniquement les médias approuvés) --- */
db.ref('medias').on('value', (snapshot) => {
  allMedias = snapshot.val() || {};
  renderGrid();
});

function renderGrid() {
  let entries = Object.values(allMedias).filter(m => m.status === 'approved');

  if (currentFilter !== 'all') {
    entries = entries.filter(m => m.table === currentFilter);
  }

  entries.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  galleryGrid.innerHTML = '';

  if (entries.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');

  entries.forEach(m => galleryGrid.appendChild(buildGalleryItem(m)));
}

function buildGalleryItem(m) {
  const div = document.createElement('div');
  div.className = 'gallery-item';

  const mediaEl = m.type === 'video'
    ? `<video src="${m.url}#t=0.1" muted preload="metadata"></video><span class="video-icon">▶</span>`
    : `<img src="${m.url}" alt="" loading="lazy">`;

  div.innerHTML = `
    ${mediaEl}
    <span class="item-prenom">${escapeHtml(m.prenom || 'Invité')}</span>
  `;

  div.addEventListener('click', () => openLightbox(m));
  return div;
}

function openLightbox(m) {
  lightboxContent.innerHTML = m.type === 'video'
    ? `<video src="${m.url}" controls autoplay></video>`
    : `<img src="${m.url}" alt="">`;
  lightboxDownload.href = m.url;
  lightboxDownload.setAttribute('download', `carnet-de-bord-${m.id}.${m.type === 'video' ? 'mp4' : 'jpg'}`);
  lightbox.classList.remove('hidden');
}

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

function closeLightbox() {
  lightbox.classList.add('hidden');
  lightboxContent.innerHTML = '';
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
