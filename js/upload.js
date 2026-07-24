/* ==========================================================
   CARNET DE BORD I&D — upload.js
========================================================== */

let selectedFile = null;

const tableSelect   = document.getElementById('table');
const prenomInput    = document.getElementById('prenom');
const fileInputCameraPhoto = document.getElementById('fileInputCameraPhoto');
const fileInputCameraVideo = document.getElementById('fileInputCameraVideo');
const fileInputGalleryPhoto = document.getElementById('fileInputGalleryPhoto');
const fileInputGalleryVideo = document.getElementById('fileInputGalleryVideo');
const btnCameraPhoto   = document.getElementById('btnCameraPhoto');
const btnCameraVideo   = document.getElementById('btnCameraVideo');
const btnGalleryPhoto = document.getElementById('btnGalleryPhoto');
const btnGalleryVideo = document.getElementById('btnGalleryVideo');
const uploadZoneInner= document.getElementById('uploadZoneInner');
const previewZone    = document.getElementById('previewZone');
const previewImg     = document.getElementById('previewImg');
const previewVideo   = document.getElementById('previewVideo');
const btnRemove      = document.getElementById('btnRemove');
const btnSend        = document.getElementById('btnSend');
const btnSendLabel   = document.getElementById('btnSendLabel');
const toast          = document.getElementById('toast');
const uploadCard     = document.getElementById('uploadCard');

/* --- Remplissage du select des tables --- */
TABLES.forEach(t => {
  const opt = document.createElement('option');
  opt.value = t.id;
  opt.textContent = t.label;
  tableSelect.appendChild(opt);
});

/* --- Restaurer le prénom/table si déjà saisis (confort invité) --- */
const savedPrenom = sessionStorage.getItem('cdb_prenom');
const savedTable  = sessionStorage.getItem('cdb_table');
if (savedPrenom) prenomInput.value = savedPrenom;
if (savedTable)  tableSelect.value = savedTable;

/* --- Sélection de fichier --- */
btnCameraPhoto.addEventListener('click', () => fileInputCameraPhoto.click());
btnCameraVideo.addEventListener('click', () => fileInputCameraVideo.click());
btnGalleryPhoto.addEventListener('click', () => fileInputGalleryPhoto.click());
btnGalleryVideo.addEventListener('click', () => fileInputGalleryVideo.click());

fileInputCameraPhoto.addEventListener('change', (e) => handleFileSelected(e.target.files[0]));
fileInputCameraVideo.addEventListener('change', (e) => handleFileSelected(e.target.files[0]));
fileInputGalleryPhoto.addEventListener('change', (e) => handleFileSelected(e.target.files[0]));
fileInputGalleryVideo.addEventListener('change', (e) => handleFileSelected(e.target.files[0]));

function handleFileSelected(file) {
  if (!file) return;

  if (file.size > MAX_FILE_SIZE) {
    showToast("Ce fichier dépasse 100 Mo. Essayez une vidéo plus courte ou une qualité standard.", true);
    fileInputCameraPhoto.value = '';
    fileInputCameraVideo.value = '';
    fileInputGalleryPhoto.value = '';
    fileInputGalleryVideo.value = '';
    return;
  }

  selectedFile = file;
  showPreview(file);
  updateSendButton();
}

function showPreview(file) {
  uploadZoneInner.classList.add('hidden');
  previewZone.classList.remove('hidden');

  const url = URL.createObjectURL(file);
  if (file.type.startsWith('video/')) {
    previewVideo.src = url;
    previewVideo.classList.remove('hidden');
    previewImg.classList.add('hidden');
  } else {
    previewImg.src = url;
    previewImg.classList.remove('hidden');
    previewVideo.classList.add('hidden');
  }
}

btnRemove.addEventListener('click', () => {
  selectedFile = null;
  fileInputCameraPhoto.value = '';
  fileInputCameraVideo.value = '';
  fileInputGalleryPhoto.value = '';
    fileInputGalleryVideo.value = '';
  previewZone.classList.add('hidden');
  uploadZoneInner.classList.remove('hidden');
  previewImg.src = '';
  previewVideo.src = '';
  updateSendButton();
});

function updateSendButton() {
  const ready = selectedFile && prenomInput.value.trim().length > 0 && tableSelect.value;
  btnSend.disabled = !ready;
}
prenomInput.addEventListener('input', updateSendButton);
tableSelect.addEventListener('change', updateSendButton);

/* --- Envoi vers Firebase --- */
btnSend.addEventListener('click', async () => {
  if (!selectedFile) return;

  const prenom = prenomInput.value.trim();
  const tableId = tableSelect.value;

  sessionStorage.setItem('cdb_prenom', prenom);
  sessionStorage.setItem('cdb_table', tableId);

  btnSend.disabled = true;
  btnSendLabel.innerHTML = '<span class="spinner"></span>';

  try {
    const mediaId = db.ref('medias').push().key;
    const ext = selectedFile.name.split('.').pop();
    const storagePath = `medias/${mediaId}.${ext}`;
    const storageRef = storage.ref(storagePath);

    const uploadTask = storageRef.put(selectedFile);

    uploadTask.on('state_changed', (snapshot) => {
      const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
      btnSendLabel.textContent = `Envoi… ${pct}%`;
    });

    await uploadTask;
    const downloadURL = await storageRef.getDownloadURL();
    const isVideo = selectedFile.type.startsWith('video/');

    await db.ref('medias/' + mediaId).set({
      id: mediaId,
      prenom: prenom,
      table: tableId,
      type: isVideo ? 'video' : 'photo',
      url: downloadURL,
      storagePath: storagePath,
      status: 'approved',
      createdAt: firebase.database.ServerValue.TIMESTAMP
    });

    showSuccessScreen();

  } catch (err) {
    console.error(err);
    showToast("Erreur lors de l'envoi. Vérifiez votre connexion et réessayez.", true);
    btnSend.disabled = false;
    btnSendLabel.textContent = 'Envoyer';
  }
});

function showSuccessScreen() {
  uploadCard.innerHTML = `
    <div class="success-screen">
      <div class="success-icon">🌴✈️</div>
      <h2>Merci !</h2>
      <p>Votre souvenir a bien été envoyé.<br>Il apparaîtra dans la galerie après validation.</p>
      <p class="success-reminder">📲 N'hésitez pas à revenir aussi souvent que vous voulez pendant la soirée !</p>
      <button class="btn btn-gold btn-block" id="btnAnother">Envoyer un autre souvenir</button>
    </div>
  `;
  document.getElementById('btnAnother').addEventListener('click', () => location.reload());
}

function showToast(msg, isError = false) {
  toast.textContent = msg;
  toast.classList.toggle('error', isError);
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}
