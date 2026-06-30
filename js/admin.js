/* ==========================================================
   CARNET DE BORD I&D — admin.js
========================================================== */

const pinScreen   = document.getElementById('pinScreen');
const adminScreen = document.getElementById('adminScreen');
const pinInput    = document.getElementById('pinInput');
const pinError    = document.getElementById('pinError');
const mediaList   = document.getElementById('mediaList');
const emptyState  = document.getElementById('emptyState');
const toast       = document.getElementById('toast');

let allMedias = {};
let currentTab = 'pending';

/* --- Authentification PIN (session locale uniquement) --- */
if (sessionStorage.getItem('cdb_admin_auth') === 'true') {
  unlockAdmin();
}

document.getElementById('btnPinValidate').addEventListener('click', checkPin);
pinInput.addEventListener('keyup', (e) => { if (e.key === 'Enter') checkPin(); });

function checkPin() {
  if (pinInput.value === ADMIN_PIN) {
    sessionStorage.setItem('cdb_admin_auth', 'true');
    unlockAdmin();
  } else {
    pinError.classList.remove('hidden');
    pinInput.value = '';
  }
}

function unlockAdmin() {
  pinScreen.classList.add('hidden');
  adminScreen.classList.remove('hidden');
  listenMedias();
}

document.getElementById('btnLogout').addEventListener('click', () => {
  sessionStorage.removeItem('cdb_admin_auth');
  location.reload();
});

/* --- Onglets --- */
document.querySelectorAll('.admin-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentTab = tab.dataset.tab;
    renderList();
  });
});

/* --- Écoute Firebase --- */
function listenMedias() {
  db.ref('medias').on('value', (snapshot) => {
    allMedias = snapshot.val() || {};
    renderList();
  });
}

function renderList() {
  const entries = Object.values(allMedias)
    .filter(m => (m.status || 'pending') === currentTab)
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  document.getElementById('countPending').textContent  = countByStatus('pending');
  document.getElementById('countApproved').textContent = countByStatus('approved');
  document.getElementById('countRejected').textContent = countByStatus('rejected');

  mediaList.innerHTML = '';

  if (entries.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');

  entries.forEach(m => mediaList.appendChild(buildMediaCard(m)));
}

function countByStatus(status) {
  return Object.values(allMedias).filter(m => (m.status || 'pending') === status).length;
}

function buildMediaCard(m) {
  const div = document.createElement('div');
  div.className = 'media-item';

  const tableInfo = TABLES.find(t => t.id === m.table);
  const tableLabel = tableInfo ? tableInfo.label : m.table;
  const date = m.createdAt ? new Date(m.createdAt).toLocaleString('fr-FR', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' }) : '';

  const mediaEl = m.type === 'video'
    ? `<video class="media-preview" src="${m.url}" controls></video>`
    : `<img class="media-preview" src="${m.url}" alt="">`;

  let actionsHtml = '';
  if (m.status === 'pending' || !m.status) {
    actionsHtml = `
      <div class="media-actions">
        <button class="btn-approve" data-action="approved" data-id="${m.id}">✓ Valider</button>
        <button class="btn-reject" data-action="rejected" data-id="${m.id}">✕ Rejeter</button>
      </div>`;
  } else if (m.status === 'approved') {
    actionsHtml = `
      <div class="media-actions">
        <button class="btn-undo" data-action="pending" data-id="${m.id}">↺ Annuler</button>
        <button class="btn-delete" data-action="delete" data-id="${m.id}">🗑 Supprimer</button>
      </div>`;
  } else if (m.status === 'rejected') {
    actionsHtml = `
      <div class="media-actions">
        <button class="btn-undo" data-action="pending" data-id="${m.id}">↺ Annuler</button>
        <button class="btn-delete" data-action="delete" data-id="${m.id}">🗑 Supprimer</button>
      </div>`;
  }

  div.innerHTML = `
    ${mediaEl}
    <div class="media-item-body">
      <div class="media-meta">
        <span class="table-badge" style="background:var(--table-${m.table})">${tableLabel}</span>
        <span class="media-date">${date}</span>
      </div>
      <div class="media-prenom" style="margin-bottom:10px;">Envoyé par ${escapeHtml(m.prenom || 'Invité')}</div>
      ${actionsHtml}
    </div>
  `;

  div.querySelectorAll('button[data-action]').forEach(btn => {
    btn.addEventListener('click', () => handleAction(btn.dataset.id, btn.dataset.action));
  });

  return div;
}

async function handleAction(id, action) {
  if (action === 'delete') {
    if (!confirm('Supprimer définitivement ce souvenir ?')) return;
    const media = allMedias[id];
    try {
      if (media && media.storagePath) {
        await storage.ref(media.storagePath).delete().catch(() => {});
      }
      await db.ref('medias/' + id).remove();
      showToast('Souvenir supprimé.');
    } catch (err) {
      console.error(err);
      showToast('Erreur lors de la suppression.', true);
    }
    return;
  }

  try {
    await db.ref('medias/' + id + '/status').set(action);
    showToast(action === 'approved' ? 'Publié dans la galerie ✓' :
              action === 'rejected' ? 'Souvenir rejeté' : 'Remis en attente');
  } catch (err) {
    console.error(err);
    showToast('Erreur, réessayez.', true);
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function showToast(msg, isError = false) {
  toast.textContent = msg;
  toast.classList.toggle('error', isError);
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}
