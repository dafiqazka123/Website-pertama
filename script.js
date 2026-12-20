const firebaseConfig = {
  apiKey: "AIzaSyBFoHd1TyIzU-1KW_kTUCQiJe4K0mSzzBg",
  authDomain: "asrama-mtsn1-pasuruan.firebaseapp.com",
  databaseURL: "https://asrama-mtsn1-pasuruan-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "asrama-mtsn1-pasuruan",
  storageBucket: "asrama-mtsn1-pasuruan.firebasestorage.app",
  messagingSenderId: "358074049433",
  appId: "1:358074049433:web:cf7f25a951d466f8c2a908",
  measurementId: "G-80M6MT09H1"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

const initial = {
  news: ['Selamat datang di Portal Asrama Siswa MTsN 1 Pasuruan.', 'Mohon seluruh santri mengikuti kegiatan sesuai jadwal asrama.'],
  organization: { caretaker: 'Belum ditentukan', supervisor: 'Belum ditentukan', chair: 'Belum ditentukan', vice: 'Belum ditentukan', secretary: 'Belum ditentukan', treasurer: 'Belum ditentukan', humas: 'Belum ditentukan', religion: 'Belum ditentukan' },
  welcomeTitle: 'Selamat datang di Asrama Siswa!',
  welcomeText: 'Portal informasi dan perkembangan santri Asrama Siswa MTsN 1 Pasuruan.',
  schedule: [
    { time: '04.00', activity: 'Bangun dan persiapan' },
    { time: '04.30', activity: 'Salat Subuh dan mengaji' },
    { time: '06.00', activity: 'Piket dan sarapan' },
    { time: '19.30', activity: 'Belajar malam' }
  ],
  accounts: [
    { username: 'wali', password: 'wali123', guardian: 'Wali Santri Demo', child: 'Ahmad Fikri', className: 'VIII A', status: 'Aktif', madin: { level: 'Wustha', attendance: 'Baik', grade: 'Baik', note: 'Terus tingkatkan belajar.' }, health: { status: 'Baik', date: '', note: 'Tidak ada catatan khusus.' } }
  ]
};
initial.achievements = [
  { title: 'Santri Teladan Bulan Ini', name: 'Belum ditentukan', category: 'akhlak', period: 'Periode berjalan' },
  { title: 'Hafalan Terbaik', name: 'Belum ditentukan', category: 'ibadah', period: 'Periode berjalan' },
  { title: 'Kamar Terbersih', name: 'Belum ditentukan', category: 'kebersihan', period: 'Periode berjalan' }
];
initial.events = [
  { title: 'Pengajian Rutin Santri Asrama', date: '', tag: 'Acara Asrama', desc: 'Contoh acara: ganti dengan acara asli melalui menu Acara & Berita pada akun administrator.', image: '' },
  { title: 'Kerja Bakti dan Kebersihan Asrama', date: '', tag: 'Acara Asrama', desc: 'Contoh acara: santri bersama-sama menjaga kebersihan lingkungan asrama.', image: '' },
  { title: 'Lomba Antar Kamar', date: '', tag: 'Lomba', desc: 'Contoh acara: ganti atau hapus sesuai kegiatan sebenarnya.', image: '' }
];

const STATUS_PENDING = 'Menunggu verifikasi', STATUS_REJECTED = 'Ditolak';
const ACH_CAT = { akhlak: ['★', 'Akhlak & Teladan'], ibadah: ['۞', 'Ibadah & Hafalan'], akademik: ['📖', 'Akademik'], kebersihan: ['✦', 'Kebersihan & Disiplin'], lomba: ['🏆', 'Lomba'] };

let store = JSON.parse(JSON.stringify(initial));
const admin = { username: 'admin', password: 'admin123', guardian: 'Administrator' };
let current = null;

const menuAdmin = [
  ['dashboard', '▦', 'Dashboard'],
  ['accounts', '♙', 'Kelola Akun Wali'],
  ['verify', '✔', 'Verifikasi Akun'],
  ['student', '👥', 'Data Santri'],
  ['madin', '📖', 'Perkembangan Madin'],
  ['health', '♡', 'Informasi Kesehatan'],
  ['kelola', '⚙', 'Pengaturan Dashboard'],
  ['adminAccount', '🔐', 'Akun Administrator'],
  ['schedule', '▦', 'Jadwal Kegiatan'],
  ['organization', '♧', 'Struktur Organisasi'],
  ['achievements', '🏆', 'Prestasi Santri'],
  ['events', '📅', 'Acara & Berita'],
  ['news', '📢', 'Pengumuman']
];
const menuWali = [
  ['dashboard', '▦', 'Dashboard Anak'],
  ['madin', '📖', 'Informasi Madin'],
  ['health', '♡', 'Informasi Kesehatan'],
  ['schedule', '▦', 'Jadwal Kegiatan'],
  ['news', '📢', 'Pengumuman']
];
const titleMap = {
  dashboard: 'Dashboard', accounts: 'Kelola Akun Wali', verify: 'Verifikasi Akun Wali',
  achievements: 'Prestasi Santri', events: 'Acara & Berita', student: 'Data Santri',
  madin: 'Perkembangan Madin', health: 'Informasi Kesehatan', kelola: 'Pengaturan Dashboard',
  adminAccount: 'Akun Administrator', schedule: 'Jadwal Kegiatan', organization: 'Struktur Organisasi', news: 'Pengumuman'
};

function save() {
  try {
    db.ref('portalData').set(store).catch(e => console.error('Gagal menyimpan ke Firebase:', e));
    return true;
  } catch (e) {
    console.warn('Database tidak tersedia.', e);
    return false;
  }
}

// Sinkronisasi Real-Time dengan Firebase
db.ref('portalData').on('value', (snapshot) => {
  const data = snapshot.val();
  if (data) {
    store = data;
    if (!Array.isArray(store.accounts)) store.accounts = [];
    if (!Array.isArray(store.news)) store.news = [];
    if (!Array.isArray(store.schedule)) store.schedule = [];
    if (!Array.isArray(store.scheduleHistory)) store.scheduleHistory = [];
    if (!store.organization) store.organization = { ...initial.organization };
    if (!Array.isArray(store.events)) store.events = [];
    if (!Array.isArray(store.achievements)) store.achievements = [];
    if (store.admin?.username) admin.username = store.admin.username;
    if (store.admin?.password) admin.password = store.admin.password;
  } else {
    store = JSON.parse(JSON.stringify(initial));
    save();
  }
  renderPublicHome();
  if (current) render();
});

function esc(v) { return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function setFields(form, obj) { for (const [k, v] of Object.entries(obj || {})) { if (form.elements[k]) form.elements[k].value = v ?? ''; } }
function getFields(form) { return Object.fromEntries(new FormData(form).entries()); }
function selectedAccount(id) { return store.accounts.find(a => a.username === document.getElementById(id).value); }
function fillSelect(id) { const el = document.getElementById(id), old = el.value; el.innerHTML = store.accounts.map(a => `<option value="${esc(a.username)}">${esc(a.guardian)} — ${esc(a.child)}</option>`).join(''); if (store.accounts.some(a => a.username === old)) el.value = old; }
function showPage(id) { if (current?.role === 'wali' && !['dashboard', 'madin', 'health', 'schedule', 'news'].includes(id)) id = 'dashboard'; document.querySelectorAll('.page').forEach(x => x.classList.toggle('active', x.id === id)); document.querySelectorAll('#nav button').forEach(x => x.classList.toggle('active', x.dataset.page === id)); document.getElementById('pageTitle').textContent = titleMap[id] || 'Dashboard'; if (id === 'dashboard' && current?.role === 'admin') runCountUp(); }

function enter(user, role) {
  current = { ...user, role };
  document.getElementById('publicHome').classList.add('hidden');
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('registerScreen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  document.getElementById('displayName').textContent = role === 'admin' ? 'Administrator' : user.guardian;
  document.getElementById('roleName').textContent = role === 'admin' ? 'Administrator' : 'Wali Santri';
  document.getElementById('avatar').textContent = role === 'admin' ? 'A' : 'W';
  document.getElementById('nav').innerHTML = (role === 'admin' ? menuAdmin : menuWali).map(([id, ico, label]) => `<button data-page="${id}" class="${id === 'dashboard' ? 'active' : ''}"><span>${ico}</span><span class="navtext">${label}</span>${id === 'verify' ? '<em class="nav-badge hidden" id="verifyBadge"></em>' : ''}</button>`).join('');
  document.querySelectorAll('#nav button').forEach(b => b.addEventListener('click', () => showPage(b.dataset.page)));
  document.getElementById('adminDash').classList.toggle('hidden', role !== 'admin');
  document.getElementById('parentDash').classList.toggle('hidden', role !== 'wali');
  render();
  showPage('dashboard');
}

function render() {
  document.getElementById('welcomeTitle').textContent = store.welcomeTitle;
  document.getElementById('welcomeText').textContent = store.welcomeText;
  const news = store.news.map(n => `<div class="item"><b>${esc(n)}</b><p>Informasi Asrama Siswa</p></div>`).join('') || '<div class="empty">Belum ada pengumuman.</div>';
  ['newsList', 'pNews'].forEach(id => document.getElementById(id).innerHTML = news);
  document.getElementById('statWali').textContent = store.accounts.length;
  document.getElementById('statNews').textContent = store.news.length;
  document.getElementById('statKids').textContent = store.accounts.length;
  renderPublicHome();

  if (current.role === 'wali') {
    const a = store.accounts.find(x => x.username === current.username) || current;
    document.getElementById('pChild').textContent = a.child;
    document.getElementById('pClass').textContent = a.className;
    document.getElementById('pStatus').textContent = a.status || 'Aktif';
    const mad = a.madin || {}, hel = a.health || {};
    const madinHtml = `<div class="cards"><div class="mini"><small>Kelas/tingkat Madin</small><strong>${esc(mad.level || 'Belum diisi')}</strong></div><div class="mini"><small>Kehadiran</small><strong>${esc(mad.attendance || 'Belum diisi')}</strong></div><div class="mini"><small>Perkembangan/nilai</small><strong>${esc(mad.grade || 'Belum diisi')}</strong></div></div><div class="item"><b>Catatan pengajar</b><p>${esc(mad.note || 'Belum ada catatan.')}</p></div>`;
    const healthHtml = `<div class="cards"><div class="mini"><small>Status umum</small><strong>${esc(hel.status || 'Belum diisi')}</strong></div><div class="mini"><small>Tanggal pembaruan</small><strong>${esc(hel.date || '-')}</strong></div></div><div class="item"><b>Catatan kesehatan</b><p>${esc(hel.note || 'Belum ada catatan.')}</p></div>`;
    document.getElementById('pMadin').innerHTML = madinHtml;
    document.getElementById('pHealth').innerHTML = healthHtml;
    document.getElementById('madinAdminControls').classList.add('hidden');
    document.getElementById('madinReadOnly').classList.remove('hidden');
    document.getElementById('madinReadOnly').innerHTML = madinHtml;
        document.getElementById('healthAdminControls').classList.add('hidden');
    document.getElementById('healthReadOnly').classList.remove('hidden');
    document.getElementById('healthReadOnly').innerHTML = healthHtml;
  } else {
    document.getElementById('madinAdminControls').classList.remove('hidden');
    document.getElementById('madinReadOnly').classList.add('hidden');
    document.getElementById('healthAdminControls').classList.remove('hidden');
    document.getElementById('healthReadOnly').classList.add('hidden');
  }

  renderSchedule();
  if (current.role === 'admin') {
    setFields(document.getElementById('dashForm'), { welcomeTitle: store.welcomeTitle, welcomeText: store.welcomeText });
    fillSelect('studentAccount');
    fillSelect('madinAccount');
    fillSelect('healthAccount');
    renderAccountTable();
    loadSelectedForms();
    if (document.getElementById('organizationForm')) setFields(document.getElementById('organizationForm'), store.organization || initial.organization);
    renderAnnouncementAdmin();
    renderAdminNews();
    renderVerify();
    renderAchievementAdmin();
    renderEventAdmin();
  }
}

function renderSchedule() {
  const isAdmin = current?.role === 'admin';
  const ss = document.getElementById('statSchedule'); if (ss) ss.textContent = (store.schedule || []).length;
  renderPublicHome();
  document.getElementById('scheduleAdminControls').classList.toggle('hidden', !isAdmin);
  const rows = (store.schedule || []).map((item, i) => isAdmin
    ? `<tr><td><input id="scheduleTime${i}" value="${esc(item.time)}" aria-label="Waktu kegiatan" style="width:100px;padding:6px;border:1px solid #ddd;border-radius:6px"></td><td><input id="scheduleActivity${i}" value="${esc(item.activity)}" aria-label="Nama kegiatan" style="width: min(360px, 100%);padding:6px;border:1px solid #ddd;border-radius:6px"></td><td><button class="btn danger" type="button" onclick="deleteSchedule(${i})">Hapus</button></td></tr>`
    : `<tr><td>${esc(item.time)}</td><td>${esc(item.activity)}</td></tr>`).join('');
  document.getElementById('scheduleTable').innerHTML = rows
    ? `<table><thead><tr><th>Waktu</th><th>Kegiatan</th>${isAdmin ? '<th>Aksi</th>' : ''}</tr></thead><tbody>${rows}</tbody></table>${isAdmin ? '<div style="margin-top:12px"><button class="btn" type="button" onclick="saveScheduleEdits()">Simpan Perubahan</button></div>' : ''}`
    : '<div class="empty">Belum ada jadwal kegiatan.</div>';
  if (isAdmin && Array.isArray(store.scheduleHistory)) store.scheduleHistory = store.scheduleHistory.filter(item => item.title !== 'Kegiatan dihapus');
  const history = isAdmin ? (store.scheduleHistory || []).slice().reverse() : [];
  document.getElementById('scheduleHistory').innerHTML = isAdmin
    ? (history.length
      ? history.map(item => `<article class="history-entry"><span class="history-mark">✓</span><div class="history-body"><b>${esc(item.title)}</b><p>${esc(item.detail)}</p><time>${esc(item.date)}</time></div></article>`).join('')
      : '<div class="history-empty">Belum ada pembaruan jadwal.</div>')
    : '<div class="history-empty">Riwayat perubahan dikelola oleh administrator.</div>';
}

function addScheduleHistory(title, detail) {
  const date = new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
  store.scheduleHistory = store.scheduleHistory || [];
  store.scheduleHistory.push({ title, detail, date });
}

function saveScheduleEdits() {
  if (current?.role !== 'admin') return;
  const updated = store.schedule.map((item, i) => ({ time: document.getElementById('scheduleTime' + i).value.trim(), activity: document.getElementById('scheduleActivity' + i).value.trim() }));
  if (updated.some(x => !x.time || !x.activity)) { document.getElementById('scheduleMsg').innerHTML = '<div class="error">Waktu dan nama kegiatan wajib diisi.</div>'; return; }
  const previous = store.schedule.map(x => ({ ...x })), oldHistory = (store.scheduleHistory || []).slice();
  const changes = [];
  updated.forEach((item, i) => { const old = previous[i]; if (old.time !== item.time || old.activity !== item.activity) changes.push(`${old.activity} (${old.time}) menjadi ${item.activity} (${item.time})`); });
  if (!changes.length) { document.getElementById('scheduleMsg').innerHTML = '<div class="success">Tidak ada perubahan pada jadwal.</div>'; return; }
  store.schedule = updated; addScheduleHistory('Jadwal kegiatan diperbarui', changes.join('; '));
  if (!save()) { store.schedule = previous; store.scheduleHistory = oldHistory; document.getElementById('scheduleMsg').innerHTML = '<div class="error">Jadwal gagal disimpan ke database.</div>'; return; }
  renderSchedule(); document.getElementById('scheduleMsg').innerHTML = '<div class="success">Perubahan jadwal tersimpan online.</div>';
}

function deleteSchedule(i) {
  if (current?.role !== 'admin' || !confirm('Hapus kegiatan ini dari jadwal?')) return;
  const removed = store.schedule[i], oldHistory = (store.scheduleHistory || []).slice();
  store.schedule.splice(i, 1);
  if (!save()) { store.schedule.splice(i, 0, removed); store.scheduleHistory = oldHistory; alert('Jadwal gagal disimpan.'); return; }
  renderSchedule(); document.getElementById('scheduleMsg').innerHTML = '<div class="success">Kegiatan berhasil dihapus.</div>';
}

document.getElementById('scheduleForm').addEventListener('submit', e => {
  e.preventDefault(); if (current?.role !== 'admin') return;
  const f = getFields(e.target), time = f.time.trim(), activity = f.activity.trim();
  if (!time || !activity) return;
  store.schedule.push({ time, activity }); const oldHistory = (store.scheduleHistory || []).slice(); addScheduleHistory('Kegiatan baru ditambahkan', `${activity} (${time}) ditambahkan ke jadwal.`);
  if (!save()) { store.schedule.pop(); store.scheduleHistory = oldHistory; document.getElementById('scheduleMsg').innerHTML = '<div class="error">Kegiatan gagal disimpan ke database.</div>'; return; }
  e.target.reset(); renderSchedule(); document.getElementById('scheduleMsg').innerHTML = '<div class="success">Kegiatan ditambahkan ke database.</div>';
});

function renderAccountTable() { document.getElementById('accountTable').innerHTML = '<table><thead><tr><th>Wali</th><th>Santri</th><th>Username</th><th>Password baru</th><th>Aksi</th></tr></thead><tbody>' + store.accounts.map((a, i) => `<tr><td>${esc(a.guardian)}</td><td>${esc(a.child)} (${esc(a.className)})</td><td><input aria-label="Username baru" id="u${i}" value="${esc(a.username)}" style="width:110px;padding:6px;border:1px solid #ddd;border-radius:6px"></td><td><input aria-label="Password baru" id="pw${i}" placeholder="Isi jika ingin ganti" type="password" style="width:120px;padding:6px;border:1px solid #ddd;border-radius:6px"></td><td><div class="actions"><button class="btn secondary" onclick="updateAccount(${i})">Simpan</button><button class="btn danger" onclick="deleteAccount(${i})">Hapus</button></div></td></tr>`).join('') + '</tbody></table>'; installPasswordToggles(); }
function updateAccount(i) { const a = store.accounts[i], u = document.getElementById('u' + i).value.trim(), pw = document.getElementById('pw' + i).value; if (u.length < 4) { alert('Username minimal 4 karakter.'); return; } if (store.accounts.some((x, j) => j !== i && x.username.toLowerCase() === u.toLowerCase()) || u.toLowerCase() === 'admin') { alert('Username sudah digunakan.'); return; } a.username = u; if (pw) { if (pw.length < 6) { alert('Password minimal 6 karakter.'); return; } a.password = pw; } save(); render(); document.getElementById('accountMsg').innerHTML = '<div class="success">Akun berhasil diperbarui.</div>'; }
function deleteAccount(i) { if (!confirm('Hapus akun wali santri ini?')) return; store.accounts.splice(i, 1); save(); render(); document.getElementById('accountMsg').innerHTML = '<div class="success">Akun dihapus.</div>'; }
function loadSelectedForms() { let a = selectedAccount('studentAccount'); if (a) setFields(document.getElementById('studentForm'), { child: a.child, className: a.className, status: a.status || 'Aktif' }); a = selectedAccount('madinAccount'); if (a) setFields(document.getElementById('madinForm'), a.madin || {}); a = selectedAccount('healthAccount'); if (a) setFields(document.getElementById('healthForm'), a.health || {}); }

function renderPublicHome() {
  const org = store.organization || initial.organization;
  const roles = [['Pengasuh Asrama', org.caretaker], ['Pembina Asrama', org.supervisor], ['Ketua Santri', org.chair]];
  const lower = [['Wakil Ketua', org.vice], ['Sekretaris', org.secretary], ['Bendahara', org.treasurer], ['Bidang Humas', org.humas], ['Bidang Keperibadatan', org.religion]];
  const root = document.getElementById('publicOrganization');
  if (root) root.innerHTML = `<div class="org-top">${roles.map((r, i) => `<div class="org-person ${i === 0 ? 'org-primary' : ''}"><span>${r[0]}</span><b>${esc(r[1] || 'Belum ditentukan')}</b></div>`).join('')}</div><div class="org-branches">${lower.map(r => `<div class="org-person"><span>${r[0]}</span><b>${esc(r[1] || 'Belum ditentukan')}</b></div>`).join('')}</div>`;
  const ach = document.getElementById('publicAchievements');
  if (ach) ach.innerHTML = (store.achievements || []).length ? (store.achievements || []).map(a => { const c = ACH_CAT[a.category] || ACH_CAT.akhlak; return `<article class="achievement-card" data-cat="${esc(a.category)}"><div class="achievement-medal">${c[0]}</div><span class="achievement-cat">${esc(c[1])}</span><h3>${esc(a.title)}</h3><b class="achievement-name">${esc(a.name)}</b>${a.period ? `<span class="achievement-period">${esc(a.period)}</span>` : ''}</article>`; }).join('') : '<div class="public-empty">Belum ada penghargaan yang dipublikasikan.</div>';
  const st = document.getElementById('publicStats');
  if (st) {
    const items = [
      ['🎓', store.accounts.filter(a => a.status === 'Aktif').length, 'Santri Aktif'],
      ['🏆', (store.achievements || []).length, 'Prestasi'],
      ['📅', (store.events || []).length, 'Rangkaian Acara'],
      ['🕌', (store.schedule || []).length, 'Kegiatan Harian']
    ];
    st.innerHTML = items.map(x => `<div class="stat-card"><div class="stat-icon">${x[0]}</div><strong data-count="${x[1]}">${x[1]}</strong><span>${x[2]}</span></div>`).join('');
  }
  const ev = document.getElementById('publicEvents');
  if (ev) ev.innerHTML = (store.events || []).length ? (store.events || []).map(e => `<article class="event-card"><div class="event-img">${e.image ? `<img src="${esc(e.image)}" alt="${esc(e.title)}" loading="lazy">` : '<span>🕌</span>'}</div><div class="event-body"><span class="event-tag">🏷 ${esc(e.tag || 'Acara Asrama')}</span><h3>${esc(e.title)}</h3>${e.date ? `<time class="event-date">${esc(fmtDate(e.date))}</time>` : ''}<p>${esc(e.desc || '')}</p></div></article>`).join('') : '<div class="public-empty">Belum ada acara yang dipublikasikan.</div>';
  const sch = document.getElementById('publicSchedule');
  if (sch) sch.innerHTML = (store.schedule || []).length ? (store.schedule || []).map(x => `<div><b>${esc(x.time)}</b><strong>${esc(x.activity)}</strong><span>Jadwal harian asrama</span></div>`).join('') : '<div class="public-empty">Jadwal kegiatan belum tersedia.</div>';
  const cards = document.getElementById('publicAnnouncements');
  if (cards) cards.innerHTML = (store.news || []).length ? (store.news || []).map(n => `<article class="public-announcement"><span class="announcement-tag">INFORMASI ASRAMA</span><h3>${esc(n)}</h3><span class="announcement-date">Pengumuman Asrama Siswa</span></article>`).join('') : '<div class="public-empty">Belum ada pengumuman terbaru.</div>';
}

function fmtDate(d) {
  const t = new Date(d + 'T00:00:00');
  return isNaN(t) ? d : t.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

let editingAnnouncement = -1;
function renderAnnouncementAdmin() {
  const list = document.getElementById('announcementAdminList');
  if (!list) return;
  list.innerHTML = (store.news || []).map((n, i) => `<div class="announcement-admin-row"><div><b>${esc(n)}</b><small>Ditampilkan pada halaman pengunjung</small></div><div class="actions"><button class="btn secondary" type="button" onclick="editAnnouncement(${i})">Edit</button><button class="btn danger" type="button" onclick="deleteAnnouncement(${i})">Hapus</button></div></div>`).join('') || '<div class="empty">Belum ada pengumuman.</div>';
}

function editAnnouncement(i) {
  if (current?.role !== 'admin') return;
  editingAnnouncement = i;
  const form = document.getElementById('announcementForm');
  form.elements.text.value = store.news[i] || '';
  document.getElementById('announcementSubmit').textContent = 'Simpan Perubahan';
  document.getElementById('announcementCancel').classList.remove('hidden');
}

function resetAnnouncementEditor() {
  editingAnnouncement = -1;
  document.getElementById('announcementForm')?.reset();
  const submit = document.getElementById('announcementSubmit');
  if (submit) submit.textContent = 'Terbitkan Pengumuman';
  document.getElementById('announcementCancel')?.classList.add('hidden');
}

function deleteAnnouncement(i) {
  if (current?.role !== 'admin' || !confirm('Hapus pengumuman ini?')) return;
  store.news.splice(i, 1);
  save();
  render();
  renderAnnouncementAdmin();
  document.getElementById('announcementMsg').innerHTML = '<div class="success">Pengumuman dihapus.</div>';
}

function loginNow(event) {
  if (event) event.preventDefault();
  const role = document.getElementById('role').value, u = document.getElementById('username').value.trim(), p = document.getElementById('password').value.trim(), err = document.getElementById('loginError');
  let found = null;
  try {
    if (role === 'admin' && u.toLowerCase() === admin.username.toLowerCase() && p === admin.password) found = { ...admin };
    else if (role === 'wali') found = store.accounts.find(a => String(a.username || '').trim().toLowerCase() === u.toLowerCase() && String(a.password || '').trim() === p);
  } catch (ex) {
    err.textContent = 'Data akun bermasalah. Muat ulang halaman lalu coba lagi.';
    err.classList.remove('hidden');
    return;
  }
  if (!found) {
    err.textContent = 'Username atau password salah. Periksa kembali data akun Anda.';
    err.classList.remove('hidden');
    document.getElementById('password').style.borderColor = '#d22';
    document.getElementById('username').style.borderColor = '#d22';
    return;
  }
  if (role === 'wali' && found.status === STATUS_PENDING) {
    err.textContent = 'Akun Anda masih menunggu verifikasi administrator asrama. Silakan coba masuk kembali setelah akun disetujui.';
    err.classList.remove('hidden');
    return;
  }
  if (role === 'wali' && found.status === STATUS_REJECTED) {
    err.textContent = 'Pendaftaran akun Anda belum disetujui. Silakan hubungi administrator asrama.';
    err.classList.remove('hidden');
    return;
  }
  err.classList.add('hidden');
  document.getElementById('password').style.borderColor = '';
  document.getElementById('username').style.borderColor = '';
  try {
    enter(found, role);
  } catch (ex) {
    console.error(ex);
    err.textContent = 'Login berhasil, tetapi dashboard gagal dimuat. Muat ulang halaman dan coba kembali.';
    err.classList.remove('hidden');
    document.getElementById('app').classList.add('hidden');
    document.getElementById('publicHome').classList.add('hidden');
    document.getElementById('loginScreen').classList.remove('hidden');
  }
}

document.getElementById('adminAccountForm').addEventListener('submit', e => {
  e.preventDefault();
  if (current?.role !== 'admin') return;
  const f = getFields(e.target), msg = document.getElementById('adminAccountMsg'), newUsername = f.newUsername.trim(), newPassword = f.newPassword, confirmPassword = f.confirmPassword;
  if (f.currentPassword !== admin.password) { msg.innerHTML = '<div class="error">Password saat ini tidak sesuai.</div>'; return; }
  if (newUsername.length < 4) { msg.innerHTML = '<div class="error">Username minimal 4 karakter.</div>'; return; }
  if (newPassword || confirmPassword) {
    if (newPassword.length < 6) { msg.innerHTML = '<div class="error">Password baru minimal 6 karakter.</div>'; return; }
    if (newPassword !== confirmPassword) { msg.innerHTML = '<div class="error">Konfirmasi password tidak sama.</div>'; return; }
  }
  if (store.accounts.some(a => String(a.username).toLowerCase() === newUsername.toLowerCase())) {
    msg.innerHTML = '<div class="error">Username tersebut sudah digunakan akun wali.</div>';
    return;
  }
  const oldUsername = admin.username, oldPassword = admin.password, oldStoreAdmin = store.admin;
  admin.username = newUsername;
  if (newPassword) admin.password = newPassword;
  store.admin = { username: admin.username, password: admin.password };
  if (!save()) {
    admin.username = oldUsername;
    admin.password = oldPassword;
    store.admin = oldStoreAdmin;
    msg.innerHTML = '<div class="error">Perubahan akun gagal disimpan ke database.</div>';
    return;
  }
  e.target.reset();
  msg.innerHTML = '<div class="success">Akun administrator berhasil diperbarui dan tersimpan di database.' + (newPassword ? ' Password juga berhasil diganti.' : '') + '</div>';
});

document.getElementById('loginForm').addEventListener('submit', loginNow);
document.getElementById('logout').addEventListener('click', () => {
  current = null;
  document.getElementById('app').classList.add('hidden');
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('publicHome').classList.remove('hidden');
  document.getElementById('loginForm').reset();
  showLogin();
});

function showLogin() {
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('registerScreen').classList.add('hidden');
  document.getElementById('publicHome').classList.remove('hidden');
}

document.getElementById('openRegister').addEventListener('click', () => {
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('registerScreen').classList.remove('hidden');
});
document.getElementById('backLogin').addEventListener('click', showLogin);

document.getElementById('registerForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = getFields(e.target), err = document.getElementById('registerError');
  if (f.username.toLowerCase() === 'admin' || store.accounts.some(a => a.username.toLowerCase() === f.username.trim().toLowerCase())) {
    err.textContent = 'Username sudah digunakan. Silakan pilih username lain.';
    err.classList.remove('hidden');
    return;
  }
  if (f.username.trim().length < 4 || f.password.length < 6) {
    err.textContent = 'Username minimal 4 karakter dan password minimal 6 karakter.';
    err.classList.remove('hidden');
    return;
  }
  store.accounts.push({
    username: f.username.trim(),
    password: f.password,
    guardian: f.guardian,
    child: f.child,
    className: f.className,
    status: STATUS_PENDING,
    registeredAt: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
    madin: { level: 'Belum diisi', attendance: 'Belum diisi', grade: 'Belum diisi', note: 'Belum ada catatan.' },
    health: { status: 'Belum diisi', date: '', note: 'Belum ada catatan.' }
  });
  save();
  alert('Pendaftaran berhasil dikirim ke database! Akun dapat digunakan untuk masuk setelah diverifikasi oleh administrator asrama.');
  e.target.reset();
  showLogin();
});

document.getElementById('accountForm').addEventListener('submit', e => {
  e.preventDefault();
  if (current?.role !== 'admin') {
    document.getElementById('accountMsg').innerHTML = '<div class="error">Silakan masuk sebagai Administrator untuk membuat akun.</div>';
    return;
  }
  const f = getFields(e.target), username = String(f.username || '').trim(), password = String(f.password || '').trim(), msg = document.getElementById('accountMsg');
  if (username.length < 4 || password.length < 6) {
    msg.innerHTML = '<div class="error">Username minimal 4 karakter dan password minimal 6 karakter.</div>';
    return;
  }
  if (username.toLowerCase() === 'admin' || store.accounts.some(a => String(a.username || '').trim().toLowerCase() === username.toLowerCase())) {
    msg.innerHTML = '<div class="error">Username sudah digunakan. Gunakan username lain.</div>';
    return;
  }
  const account = {
    username,
    password,
    guardian: String(f.guardian || '').trim(),
    child: String(f.child || '').trim(),
    className: String(f.className || '').trim(),
    status: 'Aktif',
    madin: { level: 'Belum diisi', attendance: 'Belum diisi', grade: 'Belum diisi', note: '' },
    health: { status: 'Belum diisi', date: '', note: '' }
  };
  store.accounts.push(account);
  if (!save()) {
    store.accounts.pop();
    msg.innerHTML = '<div class="error">Akun belum tersimpan di database.</div>';
    return;
  }
  e.target.reset();
  render();
  msg.innerHTML = '<div class="success">Akun berhasil dibuat dan tersimpan di database!</div>';
});

document.getElementById('dashForm').addEventListener('submit', e => {
  e.preventDefault();
  if (current?.role !== 'admin') return;
  const f = getFields(e.target);
  store.welcomeTitle = f.welcomeTitle;
  store.welcomeText = f.welcomeText;
  if (f.news.trim()) store.news.unshift(f.news.trim());
  save();
  render();
  document.getElementById('dashMsg').innerHTML = '<div class="success">Dashboard berhasil diperbarui.</div>';
});

['student', 'madin', 'health'].forEach(kind => {
  const form = document.getElementById(kind + 'Form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (current?.role !== 'admin') return;
    const selector = kind === 'student' ? 'studentAccount' : kind + 'Account', a = selectedAccount(selector), f = getFields(form);
    if (!a) return;
    if (kind === 'student') {
      a.child = f.child;
      a.className = f.className;
      if (a.status !== STATUS_PENDING && a.status !== STATUS_REJECTED) a.status = f.status;
    } else {
      a[kind === 'madin' ? 'madin' : 'health'] = f;
    }
    save();
    render();
    document.getElementById(kind + 'Msg').innerHTML = '<div class="success">Data berhasil disimpan ke database.</div>';
  });
});

['studentAccount', 'madinAccount', 'healthAccount'].forEach(id => document.getElementById(id).addEventListener('change', loadSelectedForms));

function installPasswordToggles() {
  document.querySelectorAll('input[type="password"]').forEach((input) => {
    if (input.dataset.visibilityReady === '1') return;
    input.dataset.visibilityReady = '1';
    const wrap = document.createElement('div');
    wrap.className = 'password-wrap';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'password-toggle';
    toggle.textContent = 'Lihat';
    toggle.setAttribute('aria-label', 'Lihat password');
    toggle.addEventListener('click', () => {
      const showing = input.type === 'password';
      input.type = showing ? 'text' : 'password';
      toggle.textContent = showing ? 'Tutup' : 'Lihat';
      toggle.setAttribute('aria-label', showing ? 'Tutup password' : 'Lihat password');
    });
    wrap.appendChild(toggle);
  });
}
installPasswordToggles();

document.getElementById('publicLogin')?.addEventListener('click', () => {
  document.getElementById('publicHome').classList.add('hidden');
  document.getElementById('loginScreen').classList.remove('hidden');
});

document.getElementById('organizationForm')?.addEventListener('submit', e => {
  e.preventDefault();
  if (current?.role !== 'admin') return;
  store.organization = getFields(e.target);
  if (!save()) {
    document.getElementById('organizationMsg').innerHTML = '<div class="error">Struktur gagal disimpan.</div>';
    return;
  }
  renderPublicHome();
  document.getElementById('organizationMsg').innerHTML = '<div class="success">Struktur organisasi berhasil diperbarui di database.</div>';
});

document.getElementById('announcementForm')?.addEventListener('submit', e => {
  e.preventDefault();
  if (current?.role !== 'admin') return;
  const value = e.target.elements.text.value.trim();
  if (!value) return;
  if (editingAnnouncement >= 0) store.news[editingAnnouncement] = value;
  else store.news.unshift(value);
  if (!save()) {
    document.getElementById('announcementMsg').innerHTML = '<div class="error">Pengumuman gagal disimpan.</div>';
    return;
  }
  resetAnnouncementEditor();
  render();
  renderAnnouncementAdmin();
  document.getElementById('announcementMsg').innerHTML = '<div class="success">Pengumuman berhasil diperbarui di database.</div>';
});
document.getElementById('announcementCancel')?.addEventListener('click', resetAnnouncementEditor);

renderPublicHome();

(function setupPublicAnimations() {
  const sections = [...document.querySelectorAll('#publicHome .public-section')];
  if (!sections.length) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) { sections.forEach(s => s.classList.add('is-visible')); return; }
  sections.forEach(s => s.classList.add('reveal-ready'));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: .12, rootMargin: '0px 0px -35px 0px' });
  sections.forEach(s => observer.observe(s));
})();

(function initPortalMotion() {
  const start = () => {
    const targets = document.querySelectorAll('.public-section,.section-heading,.org-chart,.division-card,.activity-strip>div,.achievement-card,.event-card,.public-announcement,.public-footer');
    targets.forEach((el, index) => {
      if (el.classList.contains('reveal-on-scroll')) return;
      el.classList.add('reveal-on-scroll');
      el.dataset.revealDelay = String(index % 4);
    });
    if (!('IntersectionObserver' in window)) { targets.forEach(el => el.classList.add('is-visible')); return; }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    targets.forEach(el => observer.observe(el));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();

function renderAdminNews() {
  const el = document.getElementById('adminNews');
  if (!el) return;
  el.innerHTML = (store.news || []).map((n, i) => `<div class="item news-row"><div><b>${esc(n)}</b><p>Informasi Asrama Siswa</p></div><button class="btn danger" type="button" onclick="quickDeleteAnnouncement(${i})" aria-label="Hapus pengumuman">Hapus</button></div>`).join('') || '<div class="empty">Belum ada pengumuman.</div>';
}

document.getElementById('quickAnnouncementForm')?.addEventListener('submit', e => {
  e.preventDefault();
  if (current?.role !== 'admin') return;
  const msg = document.getElementById('quickAnnouncementMsg'), value = e.target.elements.text.value.trim();
  if (!value) return;
  store.news.unshift(value);
  if (!save()) { store.news.shift(); msg.innerHTML = '<div class="error">Pengumuman gagal disimpan.</div>'; return; }
  e.target.reset();
  render();
  const first = document.getElementById('adminNews').firstElementChild;
  if (first) first.classList.add('just-added');
  msg.innerHTML = '<div class="success">Pengumuman ditambahkan ke database dan langsung tampil di halaman utama.</div>';
});

function quickDeleteAnnouncement(i) {
  if (current?.role !== 'admin' || !confirm('Hapus pengumuman ini?')) return;
  const msg = document.getElementById('quickAnnouncementMsg'), row = document.getElementById('adminNews').children[i];
  const finish = () => {
    const removed = store.news[i];
    store.news.splice(i, 1);
    if (!save()) { store.news.splice(i, 0, removed); render(); msg.innerHTML = '<div class="error">Pengumuman gagal dihapus.</div>'; return; }
    render();
    msg.innerHTML = '<div class="success">Pengumuman dihapus dari database.</div>';
  };
  if (row) { row.classList.add('removing'); setTimeout(finish, 280); } else finish();
}

function pendingAccounts() { return store.accounts.map((a, i) => ({ a, i })).filter(x => x.a.status === STATUS_PENDING); }
function renderVerify() {
  const pending = pendingAccounts(), rejected = store.accounts.map((a, i) => ({ a, i })).filter(x => x.a.status === STATUS_REJECTED);
  const card = (x, isPending) => `<article class="verify-card"><div class="verify-info"><b>${esc(x.a.guardian)}</b><span>Santri: ${esc(x.a.child)} · Kelas ${esc(x.a.className)}</span><small>Username: ${esc(x.a.username)}${x.a.registeredAt ? ' · Mendaftar ' + esc(x.a.registeredAt) : ''}</small></div><div class="actions"><button class="btn" type="button" onclick="verifyAccount(${x.i})">✔ Verifikasi</button>${isPending ? `<button class="btn danger" type="button" onclick="rejectAccount(${x.i})">Tolak</button>` : `<button class="btn danger" type="button" onclick="deleteRejectedAccount(${x.i})">Hapus</button>`}</div></article>`;
  const p = document.getElementById('verifyPending'), r = document.getElementById('verifyRejected');
  if (p) p.innerHTML = pending.map(x => card(x, true)).join('') || '<div class="empty">Tidak ada pendaftaran yang menunggu verifikasi.</div>';
  if (r) r.innerHTML = rejected.map(x => card(x, false)).join('') || '<div class="empty">Tidak ada pendaftaran yang ditolak.</div>';
  const pc = document.getElementById('pendingCount');
  if (pc) pc.textContent = pending.length;
  const badge = document.getElementById('verifyBadge');
  if (badge) { badge.textContent = pending.length; badge.classList.toggle('hidden', !pending.length); }
  const alertBox = document.getElementById('verifyAlert');
  if (alertBox) {
    alertBox.classList.toggle('hidden', !pending.length);
    alertBox.innerHTML = pending.length ? `<span class="pulse-dot"></span><div><b>${pending.length} akun wali santri menunggu verifikasi</b><small>Akun belum dapat masuk ke portal sebelum disetujui.</small></div><button class="btn" type="button" onclick="showPage('verify')">Tinjau Sekarang</button>` : '';
  }
}

function verifyAccount(i) {
  if (current?.role !== 'admin') return;
  const a = store.accounts[i];
  if (!a) return;
  const prev = a.status;
  a.status = 'Aktif';
  if (!save()) { a.status = prev; document.getElementById('verifyMsg').innerHTML = '<div class="error">Verifikasi gagal disimpan.</div>'; return; }
  render();
  document.getElementById('verifyMsg').innerHTML = `<div class="success">Akun <b>${esc(a.username)}</b> (${esc(a.guardian)}) berhasil diverifikasi dan sekarang dapat masuk ke portal.</div>`;
}

function rejectAccount(i) {
  if (current?.role !== 'admin') return;
  const a = store.accounts[i];
  if (!a || !confirm('Tolak pendaftaran akun ini?')) return;
  const prev = a.status;
  a.status = STATUS_REJECTED;
  if (!save()) { a.status = prev; document.getElementById('verifyMsg').innerHTML = '<div class="error">Perubahan gagal disimpan.</div>'; return; }
  render();
  document.getElementById('verifyMsg').innerHTML = `<div class="success">Pendaftaran akun <b>${esc(a.username)}</b> ditolak.</div>`;
}

function deleteRejectedAccount(i) {
  if (current?.role !== 'admin' || !confirm('Hapus akun yang ditolak ini secara permanen?')) return;
  const removed = store.accounts[i];
  store.accounts.splice(i, 1);
  if (!save()) { store.accounts.splice(i, 0, removed); document.getElementById('verifyMsg').innerHTML = '<div class="error">Akun gagal dihapus.</div>'; return; }
  render();
  document.getElementById('verifyMsg').innerHTML = '<div class="success">Akun yang ditolak telah dihapus.</div>';
}

function renderAchievementAdmin() {
  const list = document.getElementById('achievementAdminList');
  if (!list) return;
  list.innerHTML = (store.achievements || []).map((a, i) => {
    const c = ACH_CAT[a.category] || ACH_CAT.akhlak;
    return `<div class="announcement-admin-row"><div><b>${c[0]} ${esc(a.title)} — ${esc(a.name)}</b><small>${esc(c[1])}${a.period ? ' · ' + esc(a.period) : ''}</small></div><div class="actions"><button class="btn secondary" type="button" onclick="editAchievement(${i})">Edit</button><button class="btn danger" type="button" onclick="deleteAchievement(${i})">Hapus</button></div></div>`;
  }).join('') || '<div class="empty">Belum ada penghargaan.</div>';
}

let editingAchievement = -1;
function resetAchievementEditor() {
  editingAchievement = -1;
  document.getElementById('achievementForm')?.reset();
  const sb = document.getElementById('achievementSubmit');
  if (sb) sb.textContent = 'Tambah Penghargaan';
  document.getElementById('achievementCancel')?.classList.add('hidden');
}

function editAchievement(i) {
  if (current?.role !== 'admin') return;
  const a = store.achievements[i];
  if (!a) return;
  editingAchievement = i;
  const f = document.getElementById('achievementForm');
  setFields(f, { title: a.title, name: a.name, category: a.category, period: a.period || '' });
  document.getElementById('achievementSubmit').textContent = 'Simpan Perubahan';
  document.getElementById('achievementCancel').classList.remove('hidden');
  f.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

document.getElementById('achievementCancel')?.addEventListener('click', resetAchievementEditor);
document.getElementById('achievementForm')?.addEventListener('submit', e => {
  e.preventDefault();
  if (current?.role !== 'admin') return;
  const f = getFields(e.target), msg = document.getElementById('achievementMsg'), title = f.title.trim(), name = f.name.trim();
  if (!title || !name) return;
  const item = { title, name, category: f.category, period: (f.period || '').trim() }, editing = editingAchievement >= 0, old = editing ? store.achievements[editingAchievement] : null;
  if (editing) store.achievements[editingAchievement] = item;
  else store.achievements.unshift(item);
  if (!save()) {
    if (editing) store.achievements[editingAchievement] = old;
    else store.achievements.shift();
    msg.innerHTML = '<div class="error">Penghargaan gagal disimpan.</div>';
    return;
  }
  resetAchievementEditor();
  render();
  msg.innerHTML = `<div class="success">Penghargaan ${editing ? 'diperbarui' : 'ditambahkan'} ke database.</div>`;
});

function deleteAchievement(i) {
  if (current?.role !== 'admin' || !confirm('Hapus penghargaan ini?')) return;
  resetAchievementEditor();
  const removed = store.achievements[i];
  store.achievements.splice(i, 1);
  if (!save()) { store.achievements.splice(i, 0, removed); document.getElementById('achievementMsg').innerHTML = '<div class="error">Penghargaan gagal dihapus.</div>'; return; }
  render();
  document.getElementById('achievementMsg').innerHTML = '<div class="success">Penghargaan dihapus.</div>';
}

function runCountUp() {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('#adminDash .stat strong').forEach(el => {
    const to = parseInt(el.textContent, 10);
    if (isNaN(to) || to <= 0) return;
    const t0 = performance.now(), dur = 750;
    (function tick(t) {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = k < 1 ? Math.round(to * (1 - Math.pow(1 - k, 3))) : to;
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  });
}

function renderEventAdmin() {
  const list = document.getElementById('eventAdminList');
  if (!list) return;
  list.innerHTML = (store.events || []).map((e, i) => `<div class="announcement-admin-row"><div><b>${esc(e.title)}</b><small>${esc(e.tag || 'Acara Asrama')}${e.date ? ' · ' + esc(fmtDate(e.date)) : ''}${e.image ? ' · berfoto' : ''}</small></div><div class="actions"><button class="btn secondary" type="button" onclick="editEvent(${i})">Edit</button><button class="btn danger" type="button" onclick="deleteEvent(${i})">Hapus</button></div></div>`).join('') || '<div class="empty">Belum ada acara.</div>';
}

function shrinkImage(file, max = 720) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = () => rej();
    r.onload = () => {
      const img = new Image();
      img.onerror = () => rej();
      img.onload = () => {
        const k = Math.min(1, max / img.width), c = document.createElement('canvas');
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', .72));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

let editingEvent = -1;
function resetEventEditor() {
  editingEvent = -1;
  document.getElementById('eventForm')?.reset();
  const sb = document.getElementById('eventSubmit');
  if (sb) sb.textContent = 'Tambah Acara';
  document.getElementById('eventCancel')?.classList.add('hidden');
  document.getElementById('eventRemovePhotoField')?.classList.add('hidden');
}

function editEvent(i) {
  if (current?.role !== 'admin') return;
  const ev = store.events[i];
  if (!ev) return;
  editingEvent = i;
  const f = document.getElementById('eventForm');
  f.reset();
  setFields(f, { title: ev.title, date: ev.date || '', tag: ev.tag || '', desc: ev.desc || '' });
  document.getElementById('eventSubmit').textContent = 'Simpan Perubahan';
  document.getElementById('eventCancel').classList.remove('hidden');
  document.getElementById('eventRemovePhotoField').classList.toggle('hidden', !ev.image);
  f.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

document.getElementById('eventCancel')?.addEventListener('click', resetEventEditor);
document.getElementById('eventForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  if (current?.role !== 'admin') return;
  const form = e.target, msg = document.getElementById('eventMsg'), f = getFields(form), file = form.elements.photo.files[0];
  const editing = editingEvent >= 0, idx = editingEvent, old = editing ? store.events[idx] : null;
  let image = old ? old.image || '' : '';
  if (form.elements.removePhoto?.checked) image = '';
  if (file) {
    try { image = await shrinkImage(file); } catch (x) { msg.innerHTML = '<div class="error">Foto tidak dapat dibaca. Gunakan berkas gambar lain.</div>'; return; }
  }
  const item = { title: f.title.trim(), date: f.date || '', tag: (f.tag || '').trim() || 'Acara Asrama', desc: (f.desc || '').trim(), image };
  if (editing) store.events[idx] = item;
  else store.events.unshift(item);
  if (!save()) {
    if (editing) store.events[idx] = old;
    else store.events.shift();
    msg.innerHTML = '<div class="error">Acara gagal disimpan ke database. Coba foto yang lebih kecil.</div>';
    return;
  }
  resetEventEditor();
  render();
  msg.innerHTML = `<div class="success">Acara ${editing ? 'diperbarui' : 'ditambahkan'} ke database.</div>`;
});

function deleteEvent(i) {
  if (current?.role !== 'admin' || !confirm('Hapus acara ini?')) return;
  resetEventEditor();
  const removed = store.events[i];
  store.events.splice(i, 1);
  if (!save()) { store.events.splice(i, 0, removed); document.getElementById('eventMsg').innerHTML = '<div class="error">Acara gagal dihapus.</div>'; return; }
  render();
  document.getElementById('eventMsg').innerHTML = 'Acara dihapus.';
}

(function publicStatsCount() {
  const box = document.getElementById('publicStats');
  if (!box || !('IntersectionObserver' in window) || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver(en => {
    if (!en[0].isIntersecting) return;
    io.disconnect();
    box.querySelectorAll('[data-count]').forEach(el => {
      const to = +el.dataset.count;
      if (!to) return;
      const t0 = performance.now();
      (function tick(t) {
        const k = Math.min(1, (t - t0) / 1000);
        el.textContent = k < 1 ? Math.round(to * (1 - Math.pow(1 - k, 3))) : to;
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: .4 });
  io.observe(box);
})();
