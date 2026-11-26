// Okumino öğretmen alanı. Öğrenci alanının (../ogrenci/js/uygulama.js) birebir aynısıdır:
// kitaplar, patika, oyun dolabı ve fidan/damla öğretmende de çalışır, öğretmen de okudukça
// fidanını büyütür. Bu dosya yalnız öğretmene özel ekranları ekler: TeachTech, Sınıflarım
// (Talent14'teki patika ödevi akışı), Öğrenciler. Veriler şimdilik bu cihazda (demo).
// Bu dosya uygulama.js'den ÖNCE yüklenir; $, esc, ikon, ekran gibi yardımcıları yalnız
// ekran çizilirken kullanır.

/* ---------- özgün kitap görselleri ogrenci/ klasörüne göreli ---------- */
(function yolDuzelt(o) {
  for (const k in o) {
    if (typeof o[k] === 'string' && o[k].startsWith('img/')) o[k] = '../ogrenci/' + o[k];
    else if (o[k] && typeof o[k] === 'object') yolDuzelt(o[k]);
  }
})(typeof OZGUN !== 'undefined' ? OZGUN : {});

/* ---------- kayıt ---------- */
const OD_ANAHTAR = 'okumino-ogrt-veri-v1';
const AD = ['Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Lucas', 'Mia', 'Jack', 'Grace', 'Leo', 'Chloe', 'Max', 'Lily', 'Owen', 'Ella', 'Henry', 'Zoe', 'Ben'];
const SOYAD = ['Smith', 'Brown', 'Taylor', 'Wilson', 'Clark', 'Walker', 'Harris', 'Lewis', 'Young', 'Hall', 'Wright', 'Carter'];
function ogrUret(sinifId, n, tohum) {
  return Array.from({length: n}, (_, i) => { const a = AD[(i * 7 + tohum) % AD.length], s = SOYAD[(i * 5 + tohum * 3) % SOYAD.length];
    return {id: `${sinifId}-o${i + 1}`, sinifId, ad: a, soyad: s, eposta: `${a}.${s}`.toLocaleLowerCase('en').replace(/[^a-z.]/g, '') + '@school.readmino.app'}; });
}
function tohumVeri() {
  const siniflar = [{id: 's2a', sinif: 2, sube: 'A'}, {id: 's3b', sinif: 3, sube: 'B'}, {id: 's4a', sinif: 4, sube: 'A'}, {id: 's6c', sinif: 6, sube: 'C'}];
  const ogrenciler = siniflar.flatMap((s, k) => ogrUret(s.id, [6, 7, 6, 5][k], k + 2));
  const gun = d => new Date(Date.now() - d * 864e5).toISOString();
  const odevler = [
    {id: 'od1', sinifId: 's3b', atama: 'tum', ogrenciler: [], kitap: 'pinokyo', bas: 1, son: 2, baslik: 'Pinocchio: the first two stops', aciklama: 'At every stop, predict first, then read. Don\'t skip the word game!', tarih: gun(3)},
    {id: 'od2', sinifId: 's2a', atama: 'tum', ogrenciler: [], kitap: 'heidi', bas: 1, son: 1, baslik: 'Heidi: The hut on the mountain', aciklama: 'Finish the first stop and water your sapling.', tarih: gun(1)},
    {id: 'od3', sinifId: 's6c', atama: 'tum', ogrenciler: [], kitap: 'kucuk-prens', bas: 1, son: 3, baslik: 'The Little Prince: a meeting in the desert', aciklama: 'The first three stops. Use your own sentences in the writing activity.', tarih: gun(5)}];
  return {siniflar, ogrenciler, odevler, secili: 's3b'};
}
function veri() {
  try { const v = JSON.parse(localStorage.getItem(OD_ANAHTAR)); if (v && v.siniflar) return v; } catch {}
  const v = tohumVeri(); kaydet(v); return v;
}
function kaydet(v) { try { localStorage.setItem(OD_ANAHTAR, JSON.stringify(v)); } catch {} }
const sinifAdi = s => `${s.sinif}-${s.sube}`;
const sinifBul = id => veri().siniflar.find(s => s.id === id);
const sinifOgrencileri = id => veri().ogrenciler.filter(o => o.sinifId === id);
const seciliSinif = () => { const v = veri(); return v.siniflar.find(s => s.id === v.secili) || v.siniflar[0]; };

/* ---------- öğrencinin ilerlemesi (demo: öğrenci + ödev kimliğinden sabit bir değer) ---------- */
function karma(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967295; }
function odevIlerleme(o, od) {
  const yas = (Date.now() - new Date(od.tarih)) / 864e5, r = karma(o.id + od.id);
  const p = yas < .02 ? 0 : Math.min(1, r * (0.55 + yas / 4));
  const toplam = (od.son - od.bas + 1) * 5, biten = Math.round(p * toplam);
  return {yuzde: Math.round(biten / toplam * 100), durum: biten >= toplam ? 'Completed' : biten ? 'Started' : 'Not started'};
}
function ogrOzet(o) {
  const r = karma(o.id), sayfa = Math.round(4 + r * 38), etk = Math.round(r * 12);
  return {sayfa, damla: sayfa + etk * 2, seri: Math.round(karma(o.id + 's') * 6), son: ['Today', 'Yesterday', '2 days ago', 'This week'][Math.floor(karma(o.id + 'g') * 4)]};
}
const odevAlicilar = od => od.atama === 'tum' ? sinifOgrencileri(od.sinifId) : sinifOgrencileri(od.sinifId).filter(o => od.ogrenciler.includes(o.id));

/* ---------- patika durakları (öğrenci alanıyla aynı bölme; sınıf düzeyine göre) ---------- */
function durakListesi(b, sinif) {
  const n = b.sayfalar.length, set = DURAKLAR[b.id] || [], boy0 = n <= 8 ? 2 : 3;
  const N = Math.max(1, Math.min(Math.min(sinif, 4) + 2, set.length || n, n));
  return Array.from({length: N}, (_, k) => { const bas = Math.round(k * n / N), son = Math.round((k + 1) * n / N) - 1;
    return {no: k + 1, bas, son, ad: b.sayfalar[bas].baslik || (DURAK_ADI[b.id] || [])[Math.floor(bas / boy0)] || `Pages ${bas + 1}–${son + 1}`}; });
}
const usta = ['beyaz-dis', 'define', 'oz', 'pollyanna'];
const kitapAdi = id => (KITAPLAR.find(b => b.id === id) || {}).ad || id;

/* ---------- TeachTech ---------- */
const TT = [
  {id: 'yz', ad: 'AI literacy', alt: 'Critical thinking with AI in reading lessons', sure: '12 min', resim: 'img/tt_yz.webp',
    madde: ['What AI is and what it isn\'t: explaining it in child-friendly language', 'Comparing AI-generated text with its source', 'Getting students to ask “Who wrote this, and how can I tell?”', 'Turning the AI-made pictures in Readmino into a discussion opportunity']},
  {id: 'okumino', ad: 'How to use Readmino effectively', alt: 'Building a reading habit with trails, drops and saplings', sure: '10 min', resim: 'img/tt_okumino.webp',
    madde: ['Choosing the right book for your class and setting a trail assignment', 'How a stop works: predict, read, word game, understand, write', 'Setting a daily reading goal with drops and the sapling', 'Reading progress on the Students screen and giving feedback']},
  {id: 'maarif', ad: 'The Maarif curriculum and reading', alt: 'Reading skills in the Maarif Model, Türkiye\'s national curriculum framework', sure: '15 min', resim: 'img/tt_maarif.webp',
    madde: ['What the Maarif Model is: Türkiye\'s national curriculum, built around skills, values and themes', 'Reading and comprehension outcomes in its language curriculum', 'Reading with values: matching a book to a curriculum theme', 'Planning before-, during- and after-reading activities', 'Fitting Readmino stops into your lessons']},
  {id: 'beceri', ad: 'The skill map and Readmino', alt: 'Where reading sits on the skill map of the AI-LA ecosystem', sure: '8 min', resim: 'img/tt_beceri.webp',
    madde: ['What is a skill map, and how does it show a student\'s growth?', 'Reading comprehension, inference and writing skills', 'How Readmino activities feed the skill map', 'Sharing skill growth with parents']}];
const ttBitti = id => typeof Journal !== 'undefined' && Journal.has('teachtech', 'task', id);
function ttKart(d) { return `<a class="ttKart" href="#ders/${d.id}"><span class="ttResim"><img src="${d.resim}" alt="">${ttBitti(d.id) ? '<em class="ttTamam">✓ Watched</em>' : `<em>${d.sure}</em>`}</span><b>${esc(d.ad)}</b><small>${esc(d.alt)}</small></a>`; }
function teachtechEkrani() {
  const biten = TT.filter(d => ttBitti(d.id)).length;
  ekran.innerHTML = `<div class="bas"><div><h1>TeachTech</h1><p class="alt">Short lessons for teachers from Readmino and the AI-LA ecosystem. Each lesson gives your sapling 2 drops.</p></div></div>
  <p class="ttSayac">${ikon('madalya')}<b>${biten}/${TT.length}</b> lessons completed</p>
  <div class="ttIzgara">${TT.map(ttKart).join('')}</div>`;
}
function dersEkrani(id) {
  const d = TT.find(x => x.id === id) || TT[0], bitti = ttBitti(d.id);
  ekran.innerHTML = `<div class="bas"><div><a class="geri" href="#teachtech">← TeachTech</a></div></div>
  <article class="ttDers"><img class="ttBuyuk" src="${d.resim}" alt=""><div class="ttMetin"><p class="ust">TeachTech · ${d.sure}</p><h1>${esc(d.ad)}</h1><p class="alt">${esc(d.alt)}</p>
   <h2>In this lesson</h2><ol class="ttMaddeler">${d.madde.map(m => `<li>${esc(m)}</li>`).join('')}</ol>
   <div class="ttVideo">${ikon('kumsaati')}<span><b>Lesson video coming soon</b><small>For now, read through the points and press “I've finished”.</small></span></div>
   <div class="dugmeler"><button type="button" class="dugme ana" data-tamam ${bitti ? 'disabled' : ''}>${bitti ? '✓ Completed' : 'I\'ve finished (+2 drops)'}</button><a class="dugme" href="#teachtech">Other lessons</a></div></div></article>`;
  $('[data-tamam]').onclick = () => { if (Journal.record('teachtech', 'task', d.id, 'TeachTech · ' + d.ad)) damlaKazan(2, 'You finished a TeachTech lesson'); dersEkrani(d.id); };
}

/* ---------- Sınıflarım ---------- */
let acikSinif = null;
function siniflarEkrani() {
  const v = veri(); acikSinif = acikSinif || v.secili;
  ekran.innerHTML = `<div class="bas"><div><h1>My Classes</h1><p class="alt">Manage your students, set trail assignments and see where everyone is.</p></div><button type="button" class="dugme" data-yeni>+ New class</button></div>
  <div class="sinifListe">${v.siniflar.map(s => { const og = sinifOgrencileri(s.id), od = v.odevler.filter(x => x.sinifId === s.id), acik = s.id === acikSinif;
    return `<section class="sinifKart${acik ? ' acik' : ''}"><button type="button" class="sinifBas" data-ac="${s.id}" aria-expanded="${acik}"><span class="sinifNo">${s.sinif}<small>${s.sube}</small></span><span><b>Class ${sinifAdi(s)}</b><small>${og.length ? og.length + (og.length === 1 ? ' student' : ' students') : 'No students'} · ${od.length} ${od.length === 1 ? 'trail assignment' : 'trail assignments'}</small></span><i aria-hidden="true">▾</i></button>
     ${acik ? `<div class="sinifIc"><div class="sinifAraclar"><div class="dugmeler"><a class="dugme ana" href="#odev-ver/${s.id}">Set a trail assignment</a><a class="dugme" href="#odevler/${s.id}">Assignments (${od.length})</a><a class="dugme" href="#rapor/${s.id}">Class report</a></div>
       <label class="ogrAra"><span class="gizli">Search students</span><input type="search" placeholder="Search students…" data-ara></label></div>
      <div class="bolumBas"><h3>Students</h3></div>
      <ul class="ogrListe">${og.map(o => { const z = ogrOzet(o); return `<li data-ad="${esc((o.ad + ' ' + o.soyad + ' ' + o.eposta).toLocaleLowerCase('en'))}"><span class="ogrAd"><b>${esc(o.ad + ' ' + o.soyad)}</b><small>${esc(o.eposta)}</small></span>
        <span class="ogrDamla" title="Total drops">${ikon('damla')}${z.damla}</span><span class="ogrIslem"><button type="button" data-ogr-odev="${o.id}" title="Assignments" aria-label="${esc(o.ad)}: assignments">${ikon('defter')}</button><button type="button" data-ogr-rapor="${o.id}" title="Report" aria-label="${esc(o.ad)}: report">${ikon('buyutec')}</button><button type="button" data-ogr-sifre="${o.id}" title="Reset password" aria-label="${esc(o.ad)}: reset password">${ikon('kilit')}</button></span></li>`; }).join('') || '<li class="bos">No students have been added to this class yet.</li>'}</ul><p class="bos" data-bulunamadi hidden>No students match your search.</p></div>` : ''}</section>`; }).join('')}</div>`;
  $$('[data-ac]').forEach(b => b.onclick = () => { acikSinif = acikSinif === b.dataset.ac ? '-' : b.dataset.ac; siniflarEkrani(); });
  $('[data-yeni]').onclick = yeniSinif;
  const ara = $('[data-ara]');
  if (ara) ara.oninput = () => { const q = ara.value.trim().toLocaleLowerCase('en'); let n = 0;
    $$('.ogrListe li[data-ad]').forEach(li => { const g = !q || li.dataset.ad.includes(q); li.hidden = !g; n += g; }); $('[data-bulunamadi]').hidden = n > 0; };
  const ogr = id => veri().ogrenciler.find(o => o.id === id);
  $$('[data-ogr-odev]').forEach(b => b.onclick = () => { const o = ogr(b.dataset.ogrOdev), list = veri().odevler.filter(od => odevAlicilar(od).some(x => x.id === o.id));
    kutu(`<h2>${esc(o.ad + ' ' + o.soyad)}</h2><p class="alt">Trail assignments</p><ul class="ilerlemeListe">${list.map(od => { const p = odevIlerleme(o, od); return `<li><b>${esc(od.baslik)}<small>${esc(kitapAdi(od.kitap))}</small></b><em class="durum d${p.durum === 'Completed' ? 3 : p.durum === 'Started' ? 2 : 1}">${p.durum}</em><span class="mini"><i style="width:${p.yuzde}%"></i></span><small>${p.yuzde}%</small></li>`; }).join('') || '<li class="bos">This student has no assignments yet.</li>'}</ul><div class="formAlt"><button type="button" class="dugme" data-kapat>Close</button></div>`); });
  $$('[data-ogr-rapor]').forEach(b => b.onclick = () => { const o = ogr(b.dataset.ogrRapor), z = ogrOzet(o);
    kutu(`<h2>${esc(o.ad + ' ' + o.soyad)}</h2><p class="alt">${esc(o.eposta)} · last read: ${z.son}</p><div class="raporSayi">${[['kitap', z.sayfa, 'pages'], ['damla', z.damla, 'drops'], ['alev', z.seri, 'day streak'], ['harita', veri().odevler.filter(od => odevAlicilar(od).some(x => x.id === o.id) && odevIlerleme(o, od).durum === 'Completed').length, 'trails finished']].map(([ik, n, a]) => `<span>${ikon(ik)}<b>${n}</b><small>${a}</small></span>`).join('')}</div><div class="formAlt"><button type="button" class="dugme" data-kapat>Close</button></div>`); });
  // Talent14'teki "Yeni Şifre Oluştur" penceresi: öğretmen öğrencinin şifresini kendisi belirler.
  $$('[data-ogr-sifre]').forEach(b => b.onclick = () => { const o = ogr(b.dataset.ogrSifre);
    kutu(`<form method="dialog" class="sifreForm" novalidate><div class="kutuBas"><h2>Create a new password ${ikon('kilit')}</h2><button type="button" class="kutuKapat" data-kapat aria-label="Close">✕</button></div>
      <p class="alt">${esc(o.ad + ' ' + o.soyad)} · ${esc(o.eposta)}</p>
      <div class="alanlar"><label class="alan genis"><span>Password</span><input type="password" name="yeni" autocomplete="new-password" minlength="6" required></label><label class="alan genis"><span>Confirm password</span><input type="password" name="tekrar" autocomplete="new-password" required></label></div>
      <p class="formNot kotu" role="status" aria-live="polite"></p><div class="formAlt sag"><button class="dugme ana" value="ok">✓ Save</button></div></form>`, d => {
      const f = d.querySelector('form'), not = d.querySelector('.formNot'); f.yeni.focus();
      f.onsubmit = e => { const y = f.yeni.value, t = f.tekrar.value;
        if (y.length < 6) { e.preventDefault(); not.textContent = 'The password must be at least 6 characters.'; return; }
        if (y !== t) { e.preventDefault(); not.textContent = 'The two passwords don\'t match.'; return; }
        tost(`${ikon('kilit')}<b>Password saved</b><span>${esc(o.ad)} can now sign in with the new password (demo)</span>`); }; }); });
}
function kutu(icerik, kur) {
  const d = document.createElement('dialog'); d.className = 'ogrKutu'; d.innerHTML = icerik; document.body.append(d);
  d.addEventListener('close', () => d.remove()); d.querySelectorAll('[data-kapat]').forEach(x => x.onclick = () => d.close());
  if (kur) kur(d); d.showModal(); return d;
}
function yeniSinif() {
  kutu(`<form method="dialog"><h2>New class</h2><div class="alanlar"><label class="alan"><span>Grade</span><select name="sinif">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option value="${n}">Grade ${n}</option>`).join('')}</select></label>
    <label class="alan"><span>Section</span><select name="sube">${'ABCDEFGH'.split('').map(x => `<option>${x}</option>`).join('')}</select></label></div>
    <div class="formAlt"><button type="button" class="metinDugme" data-kapat>Cancel</button><button class="dugme ana" value="ok">Create class</button></div></form>`, d => {
    d.querySelector('form').onsubmit = e => { const f = e.target, v = veri(), id = 's' + Date.now().toString(36);
      v.siniflar.push({id, sinif: Number(f.sinif.value), sube: f.sube.value}); v.secili = id; kaydet(v); acikSinif = id; sinifSecimiDoldur(); setTimeout(siniflarEkrani); };
  });
}

/* ---------- patika ödevi ver (Talent14 akışı: kime → kitap patikası → duraklar → başlık) ---------- */
let sihir = null;
function odevVerEkrani(sinifId) {
  const s = sinifBul(sinifId) || seciliSinif();
  if (!sihir || sihir.sinifId !== s.id) sihir = {sinifId: s.id, adim: 1, atama: 'tum', ogrenciler: [], kitap: null, bas: null, son: null, baslik: '', aciklama: ''};
  const A = ['Who', 'Book trail', 'Stops', 'Title and description'], og = sinifOgrencileri(s.id), x = sihir;
  const kitaplar = KITAPLAR.filter(b => b.siniflar.includes(s.sinif));
  let govde = '';
  if (x.adim === 1) govde = `<h2>Who is this assignment for?</h2><div class="secimIkili">${[['tum', 'Whole class', `All ${og.length} students`], ['belirli', 'Selected students', 'Choose from the list']].map(([k, a, alt]) => `<label class="secimKart"><input type="radio" name="atama" value="${k}" ${x.atama === k ? 'checked' : ''}><span><b>${a}</b><small>${alt}</small></span></label>`).join('')}</div>
    ${x.atama === 'belirli' ? `<ul class="ogrSec">${og.map(o => `<li><label><input type="checkbox" value="${o.id}" ${x.ogrenciler.includes(o.id) ? 'checked' : ''}>${esc(o.ad + ' ' + o.soyad)}</label></li>`).join('')}</ul>` : ''}
    <p class="ipucu">In Readmino, every assignment is a <b>trail assignment</b>: at each stop you choose, the student completes predict, read, word game, understand and write.</p>`;
  else if (x.adim === 2) govde = `<h2>Which book's trail?</h2><p class="ipucu">Book trails suited to Grade ${s.sinif}.</p><ul class="kitapSec">${kitaplar.map(b => `<li><button type="button" class="kitapSecKart${x.kitap === b.id ? ' secili' : ''}${b.siniflar.includes(s.sinif) ? '' : ' digerSinif'}" data-kitap="${b.id}"><img src="${b.kapak}" alt=""><b>${esc(b.ad)}</b><small>Grade ${aralik(b)}${b.siniflar.includes(s.sinif) ? '' : ' · different level'}</small>${x.kitap === b.id ? '<em>✓ Selected</em>' : ''}</button></li>`).join('')}
    ${s.sinif >= 4 ? usta.map(id => `<li><div class="kitapSecKart yakinda"><img src="../img/covers/${id}.webp" alt=""><b>${{'beyaz-dis': 'White Fang', define: 'Treasure Island', oz: 'The Wizard of Oz', pollyanna: 'Pollyanna'}[id]}</b><small>Coming soon</small></div></li>`).join('') : ''}</ul>`;
  else if (x.adim === 3) { const b = KITAPLAR.find(k => k.id === x.kitap), ds = durakListesi(b, s.sinif);
    govde = `<h2>Which stops?</h2><div class="ipucu sari">Choose a start stop and an end stop. For a single stop, pick the same stop for both.${x.bas ? ` <b>Selected: stop ${x.bas} → stop ${x.son || '?'}</b>` : ''}</div>
    <ol class="durakSec">${ds.map(d => { const ic = x.bas && x.son && d.no >= x.bas && d.no <= x.son; return `<li class="${ic ? 'icinde' : ''}"><span class="dNo">${d.no}</span><span><b>${esc(d.ad)}</b><small>Pages ${d.bas + 1}–${d.son + 1} · 5 activities</small></span><button type="button" class="kucukDugme${x.bas === d.no ? ' on' : ''}" data-bas="${d.no}">Start</button><button type="button" class="kucukDugme${x.son === d.no ? ' on' : ''}" data-son="${d.no}">End</button></li>`; }).join('')}</ol>`; }
  else { const t = new Date().toLocaleDateString('en-US', {day: 'numeric', month: 'long', year: 'numeric'});
    x.baslik = x.baslik || `Trail assignment, ${t}`; x.aciklama = x.aciklama || `${kitapAdi(x.kitap)}: ${x.bas === x.son ? 'stop ' + x.bas : 'stops ' + x.bas + '–' + x.son}.`;
    govde = `<h2>Assignment details</h2><div class="alanlar"><label class="alan genis"><span>Title *</span><input name="baslik" maxlength="80" value="${esc(x.baslik)}"></label><label class="alan genis"><span>Description *</span><textarea name="aciklama" rows="4" maxlength="400">${esc(x.aciklama)}</textarea></label></div>
    <div class="ozetSerit"><span>${ikon('arkadaslar')}${x.atama === 'tum' ? 'Whole class' : x.ogrenciler.length + (x.ogrenciler.length === 1 ? ' student' : ' students')}</span><span>${ikon('kitap')}${esc(kitapAdi(x.kitap))}</span><span>${ikon('harita')}${x.bas === x.son ? 'Stop ' + x.bas : 'Stops ' + x.bas + '–' + x.son}</span></div>`; }
  ekran.innerHTML = `<div class="bas"><div><a class="geri" href="#siniflar">← My Classes</a><h1>Trail assignment · ${sinifAdi(s)}</h1></div></div>
  <section class="sihirbaz"><ol class="adimCizgi">${A.map((a, i) => `<li class="${i + 1 < x.adim ? 'bitti' : i + 1 === x.adim ? 'su' : ''}"><i>${i + 1 < x.adim ? '✓' : i + 1}</i>${a}</li>`).join('')}</ol>
   <div class="sihirGovde">${govde}<p class="formNot kotu" role="status" aria-live="polite"></p></div>
   <div class="formAlt"><a class="metinDugme" href="#siniflar" data-iptal>Cancel</a>${x.adim > 1 ? '<button type="button" class="dugme" data-geri>← Back</button>' : ''}<button type="button" class="dugme ana" data-ileri>${x.adim === 4 ? 'Send assignment' : 'Next →'}</button></div></section>`;
  const not = $('.formNot'), yeniden = () => odevVerEkrani(s.id);
  $('[data-iptal]').onclick = () => { sihir = null; };
  $$('[name=atama]').forEach(r => r.onchange = () => { x.atama = r.value; yeniden(); });
  $$('.ogrSec input').forEach(c => c.onchange = () => { x.ogrenciler = $$('.ogrSec input:checked').map(i => i.value); });
  $$('[data-kitap]').forEach(b => b.onclick = () => { if (x.kitap !== b.dataset.kitap) { x.kitap = b.dataset.kitap; x.bas = x.son = null; } yeniden(); });
  $$('[data-bas]').forEach(b => b.onclick = () => { x.bas = Number(b.dataset.bas); if (x.son && x.son < x.bas) x.son = null; yeniden(); });
  $$('[data-son]').forEach(b => b.onclick = () => { const n = Number(b.dataset.son); if (!x.bas || n < x.bas) { x.bas = n; } x.son = n; yeniden(); });
  const geri = $('[data-geri]'); if (geri) geri.onclick = () => { x.adim--; yeniden(); };
  $('[data-ileri]').onclick = () => {
    if (x.adim === 1 && x.atama === 'belirli' && !x.ogrenciler.length) return (not.textContent = 'Choose at least one student.');
    if (x.adim === 1 && !og.length) return (not.textContent = 'This class has no students yet. Students are added to classes by the school administration.');
    if (x.adim === 2 && !x.kitap) return (not.textContent = 'Choose a book.');
    if (x.adim === 3 && !(x.bas && x.son)) return (not.textContent = 'Choose a start stop and an end stop.');
    if (x.adim === 4) { x.baslik = $('[name=baslik]').value.trim(); x.aciklama = $('[name=aciklama]').value.trim();
      if (!x.baslik || !x.aciklama) return (not.textContent = 'Title and description can\'t be empty.');
      const v = veri(); v.odevler.unshift({id: 'od' + Date.now().toString(36), sinifId: s.id, atama: x.atama, ogrenciler: x.ogrenciler, kitap: x.kitap, bas: x.bas, son: x.son, baslik: x.baslik, aciklama: x.aciklama, tarih: new Date().toISOString()}); kaydet(v);
      sihir = null; location.hash = `odevler/${s.id}`; setTimeout(() => tost(`${ikon('harita')}<b>Assignment sent</b><span>Added to Class ${esc(sinifAdi(s))}'s trail</span>`), 50); return; }
    x.adim++; yeniden(); };
}

/* ---------- ödevler ---------- */
function odevlerEkrani(sinifId) {
  const s = sinifBul(sinifId) || seciliSinif(), v = veri(), list = v.odevler.filter(x => x.sinifId === s.id);
  ekran.innerHTML = `<div class="bas"><div><a class="geri" href="#siniflar">← My Classes</a><h1>${sinifAdi(s)} · Assignments</h1></div><a class="dugme ana" href="#odev-ver/${s.id}">+ Set a trail assignment</a></div>
  <section class="tablo"><div class="tSatir tBas"><span>Title</span><span>Book · stops</span><span>Set on</span><span>Completion</span><span></span></div>
  ${list.map(od => { const al = odevAlicilar(od), ok = al.filter(o => odevIlerleme(o, od).durum === 'Completed').length;
    return `<div class="tSatir"><span><b>${esc(od.baslik)}</b><small>${od.atama === 'tum' ? 'Whole class' : al.length + (al.length === 1 ? ' student' : ' students')}</small></span><span><em class="etiket">Trail assignment</em> ${esc(kitapAdi(od.kitap))} · ${od.bas === od.son ? 'stop ' + od.bas : 'stops ' + od.bas + '–' + od.son}</span><span>${new Date(od.tarih).toLocaleDateString('en-US', {day: 'numeric', month: 'short'})}</span>
     <span><span class="mini"><i style="width:${al.length ? ok / al.length * 100 : 0}%"></i></span><small>${ok}/${al.length} completed</small></span><span class="tIslem"><button type="button" class="kucukDugme" data-ilerleme="${od.id}">Progress</button><button type="button" class="kucukDugme sil" data-sil="${od.id}" aria-label="Delete assignment">Delete</button></span></div>`; }).join('') || `<p class="bos">Class ${sinifAdi(s)} has no trail assignments yet.</p>`}</section>`;
  $$('[data-ilerleme]').forEach(b => b.onclick = () => { const od = v.odevler.find(x => x.id === b.dataset.ilerleme);
    kutu(`<h2>${esc(od.baslik)}</h2><p class="alt">Student progress · ${esc(kitapAdi(od.kitap))}</p><ul class="ilerlemeListe">${odevAlicilar(od).map(o => { const p = odevIlerleme(o, od); return `<li><b>${esc(o.ad + ' ' + o.soyad)}</b><em class="durum d${p.durum === 'Completed' ? 3 : p.durum === 'Started' ? 2 : 1}">${p.durum}</em><span class="mini"><i style="width:${p.yuzde}%"></i></span><small>${p.yuzde}%</small></li>`; }).join('')}</ul><div class="formAlt"><button type="button" class="dugme" data-kapat>Close</button></div>`); });
  $$('[data-sil]').forEach(b => b.onclick = () => kutu(`<h2>Delete this assignment?</h2><p>It will also be removed from your students' trails. This can't be undone.</p><div class="formAlt"><button type="button" class="metinDugme" data-kapat>Cancel</button><button type="button" class="dugme kirmizi" data-evet>Delete</button></div>`, d => {
    d.querySelector('[data-evet]').onclick = () => { const w = veri(); w.odevler = w.odevler.filter(x => x.id !== b.dataset.sil); kaydet(w); d.close(); odevlerEkrani(s.id); }; }));
}

/* ---------- sınıf raporu (Sınıflarım içinden) ---------- */
function raporEkrani(sinifId) {
  const v = veri(), s = sinifBul(sinifId) || seciliSinif(), og = sinifOgrencileri(s.id), od = v.odevler.filter(x => x.sinifId === s.id)[0];
  ekran.innerHTML = `<div class="bas"><div><a class="geri" href="#siniflar">← My Classes</a><h1>${sinifAdi(s)} · Class report</h1><p class="alt">${og.length} ${og.length === 1 ? 'student' : 'students'}${od ? ` · latest assignment: ${esc(od.baslik)}` : ''}</p></div></div>
  <section class="tablo ogrTablo"><div class="tSatir tBas"><span>Student</span><span>Pages read</span><span>Drops</span><span>Streak</span><span>${od ? 'Latest assignment' : 'Assignment'}</span><span>Last read</span></div>
  ${og.map(o => { const z = ogrOzet(o), p = od && odevIlerleme(o, od); return `<div class="tSatir"><span><b>${esc(o.ad + ' ' + o.soyad)}</b><small>${esc(o.eposta)}</small></span><span>${z.sayfa}</span><span class="ogrDamla">${ikon('damla')}${z.damla}</span><span>${ikon('alev')}${z.seri} ${z.seri === 1 ? 'day' : 'days'}</span><span>${p ? `<em class="durum d${p.durum === 'Completed' ? 3 : p.durum === 'Started' ? 2 : 1}">${p.durum}</em> ${p.yuzde}%` : '—'}</span><span>${z.son}</span></div>`; }).join('') || '<p class="bos">This class has no students yet.</p>'}</section>`;
}

/* ---------- öğretmen ana sayfası: canlı vitrin + küçük fidan + sınıfların durumu ---------- */
// Vitrin, BİLGİN web ve AI-LA öğretmen panelindeki haftalık karuselin Okumino sürümü:
// 4,5 sn'de bir döner, üstüne gelince durur, noktalar ve oklarla gezilir.
function sinifDurumu(s) {
  const og = sinifOgrencileri(s.id), od = veri().odevler.filter(x => x.sinifId === s.id);
  let biten = 0, toplam = 0, bitenOdev = 0;
  od.forEach(x => { const al = odevAlicilar(x), ok = al.filter(o => odevIlerleme(o, x).durum === 'Completed').length; biten += ok; toplam += al.length; if (al.length && ok === al.length) bitenOdev++; });
  const sayfa = og.reduce((t, o) => t + ogrOzet(o).sayfa, 0);
  return {og, od, biten, toplam, bitenOdev, sayfa, oran: toplam ? biten / toplam : 0};
}
function vitrinHtml() {
  const v = veri(), [soz, kim] = gununSozu();
  const yeniKitap = KITAPLAR.filter(b => b.ozgun);
  const enIyi = v.siniflar.map(s => ({s, d: sinifDurumu(s)})).filter(x => x.d.toplam).sort((a, b) => b.d.oran - a.d.oran)[0];
  const tt = TT.find(d => !ttBitti(d.id)) || TT[0];
  const slaytlar = [
    {etiket: 'Announcement', ton: 'lavanta', resim: 'img/tt_okumino.webp', metin: `<p class="ust">Announcement · Teachers' room</p><h2>Set your class a trail assignment</h2><p>Pick the book and the stops; at every stop your students predict, read, play a word game, check their understanding and write.</p><a class="dugme ana" href="#siniflar">Go to My Classes →</a>`},
    {etiket: 'New books', ton: 'altin', kapaklar: yeniKitap.map(b => b.kapak), metin: `<p class="ust">New on the shelf</p><h2>${yeniKitap.map(b => esc(b.ad)).join(' and ')}</h2><p>These Readmino originals have been proofread and their trails are ready. Treasure Island is up next.</p><a class="dugme ana" href="#kitaplar">Browse books →</a>`},
    {etiket: 'Quote of the day', ton: 'nane', resim: '../img/mino_selam.webp', mino: true, metin: `<p class="ust">Quote of the day</p><blockquote><p>“${esc(soz)}”</p><footer>${esc(kim)}</footer></blockquote>`},
    {etiket: 'TeachTech', ton: 'petrol', resim: tt.resim, metin: `<p class="ust">TeachTech · ${tt.sure}</p><h2>${esc(tt.ad)}</h2><p>${esc(tt.alt)}. Finish the lesson and your sapling gets 2 drops.</p><a class="dugme ana" href="#ders/${tt.id}">Start the lesson →</a>`},
    ...(enIyi ? [{etiket: 'Class of the week', ton: 'mandalina', resim: '../mobil/assets/ikon/kupa.png', ikonResim: true, metin: `<p class="ust">Class of the week</p><h2>Class ${sinifAdi(enIyi.s)} is in the lead!</h2><p>${enIyi.d.biten}/${enIyi.d.toplam} assignment trails completed (${Math.round(enIyi.d.oran * 100)}%). They read ${enIyi.d.sayfa} pages this week.</p><a class="dugme ana" href="#odevler/${enIyi.s.id}">See assignments →</a>`}] : [])];
  return vitrin(slaytlar);
}
function ogretmenAna() {
  const v = veri(), h = hesap(), s = Journal.summary(), kalan = Math.max(0, s.goal - s.todayDrops);
  const durum = v.siniflar.map(x => ({x, d: sinifDurumu(x)}));
  const top = durum.reduce((t, {d}) => ({og: t.og + d.og.length, od: t.od + d.od.length, biten: t.biten + d.biten, sayfa: t.sayfa + d.sayfa}), {og: 0, od: 0, biten: 0, sayfa: 0});
  ekran.innerHTML = `<div class="bas"><div><h1>Hello, ${esc(h.ad)}!</h1><p class="alt">Your ${top.og} students read ${top.sayfa} pages this week. ${kalan ? `Read ${kalan} more ${kalan === 1 ? 'drop' : 'drops'} yourself and watch your sapling grow.` : 'You\'ve reached today\'s reading goal!'}</p></div></div>
  <div class="ogrtAna">
   ${vitrinHtml()}
   ${fidanMini(s)}
   <section class="sinifDurum"><div class="bolumBas"><h2>My classes at a glance</h2><a href="#siniflar">My Classes →</a></div>
    <div class="sdOzet">${[['arkadaslar', top.og, 'students'], ['harita', top.od, 'trail assignments'], ['kupa', top.biten, 'trails finished'], ['kitap', top.sayfa, 'pages this week']].map(([ik, n, a]) => `<span>${ikon(ik)}<b>${n}</b><small>${a}</small></span>`).join('')}</div>
    <div class="sdIzgara">${durum.map(({x, d}) => `<a class="sdKart" href="#odevler/${x.id}"><span class="sinifNo">${x.sinif}<small>${x.sube}</small></span><div class="sdMetin"><b>Class ${sinifAdi(x)}</b><small>${d.og.length} ${d.og.length === 1 ? 'student' : 'students'} · ${d.od.length} ${d.od.length === 1 ? 'assignment' : 'assignments'} · ${d.sayfa} pages</small>
      <span class="sdCubuk" aria-label="Trail completion ${Math.round(d.oran * 100)} percent"><i style="width:${d.oran * 100}%"></i></span><em>${d.toplam ? `<strong>${d.biten}/${d.toplam}</strong> trails finished${d.bitenOdev ? ` · ${d.bitenOdev} ${d.bitenOdev === 1 ? 'assignment' : 'assignments'} complete` : ''}` : 'No assignments yet · set a trail assignment'}</em></div></a>`).join('')}</div></section>
  </div>`;
  vitrinBagla($('.vitrin'));
}
window.EK_ANA = ogretmenAna;

/* ---------- bildirimler ---------- */
window.OGRT_BILDIRIM = () => {
  const v = veri(), s = Journal.summary(), kalan = Math.max(0, s.goal - s.todayDrops), list = [];
  list.push(kalan ? {id: 'ogrt-gun-' + new Date().toDateString(), ik: 'fidan', zaman: 'Today', baslik: 'Your sapling is thirsty too', metin: `${kalan} more ${kalan === 1 ? 'drop' : 'drops'} today. Read along with your students!`, link: '#kitaplar'}
    : {id: 'ogrt-tamam-' + new Date().toDateString(), ik: 'agac', zaman: 'Today', baslik: 'You\'ve reached today\'s reading goal', metin: 'You\'ve set a great example for your students.', link: '#profil'});
  v.odevler.slice(0, 3).forEach(od => { const al = odevAlicilar(od), ok = al.filter(o => odevIlerleme(o, od).durum === 'Completed').length, sn = sinifBul(od.sinifId);
    if (sn) list.push({id: `odev-${od.id}-${ok}`, ik: 'harita', zaman: sinifAdi(sn), baslik: `${ok}/${al.length} students finished the assignment`, metin: od.baslik, link: `#odevler/${od.sinifId}`}); });
  const yeni = TT.find(d => !ttBitti(d.id)); if (yeni) list.push({id: 'tt-' + yeni.id, ik: 'dusunce', zaman: 'TeachTech', baslik: 'New lesson: ' + yeni.ad, metin: yeni.alt, link: '#ders/' + yeni.id});
  return list;
};

/* ---------- sağ üst sınıf seçimi ---------- */
function sinifSecimiDoldur() {
  const v = veri(), sel = document.getElementById('sinif'), s = seciliSinif();
  sel.innerHTML = v.siniflar.map(x => `<option value="${x.id}">${sinifAdi(x)} · Grade ${x.sinif}</option>`).join('');
  sel.value = s.id; try { localStorage.setItem('okumino-ogrt-sinif', String(s.sinif)); } catch {}
}
sinifSecimiDoldur();
document.getElementById('sinif').onchange = e => {
  const v = veri(); v.secili = e.target.value; kaydet(v); acikSinif = v.secili; sinifSecimiDoldur();
  const [s0] = location.hash.slice(1).split('/');
  location.hash = ['kitap', 'oku', 'bitti', 'durak', 'patika'].includes(s0) ? 'patika' : ['odevler', 'odev-ver', 'rapor'].includes(s0) ? 'siniflar' : (s0 || 'ana');
  goster();
};

/* ---------- yönlendirme ---------- */
window.EK_SEKME = {teachtech: 'teachtech', ders: 'teachtech', siniflar: 'siniflar', 'odev-ver': 'siniflar', odevler: 'siniflar', rapor: 'siniflar', ogrenciler: 'siniflar'};
window.EK_EKRAN = {teachtech: teachtechEkrani, ders: dersEkrani, siniflar: siniflarEkrani, 'odev-ver': odevVerEkrani, odevler: odevlerEkrani, rapor: raporEkrani, ogrenciler: () => { location.hash = 'siniflar'; }};
