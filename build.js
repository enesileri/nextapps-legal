// Builds the NextApps legal pages (GitHub Pages) from each app's store/*.md files.
// Usage: node build.js   (run from this folder; needs `marked`, resolved from C:\dev\legal-tools)
const fs = require('fs');
const path = require('path');
const { marked } = require(process.env.MARKED_PATH || 'C:/dev/legal-tools/node_modules/marked');

const ROOT = path.resolve(__dirname, '../../apps');
const SUPPORT_EMAIL = 'support.nextapps@gmail.com';
const OUT = path.join(__dirname, 'docs');

const APPS = [
  { dir: 'altmis-alti-gunde', slug: 'altmisaltigunde', name: '66 Günde' },
  { dir: 'hudhud', slug: 'hudhud', name: 'Hüdhüd' },
  { dir: 'ilac-saati', slug: 'ilacsaati', name: 'İlaç Saati (Pill Time)' },
  { dir: 'kasada-sok-olma', slug: 'kasadasokolma', name: 'Kasada Şok Olma' },
  { dir: 'kelime-avi', slug: 'kelimeavi', name: 'Kelime Avı' },
  { dir: 'kombinle', slug: 'kombinle', name: 'Kombinle' },
  { dir: 'koro', slug: 'koro', name: 'Koro' },
  { dir: 'lisan', slug: 'lisan', name: 'Lisan' },
  { dir: 'yanindayim', slug: 'yanindayim', name: 'Yanındayım', aliases: ['yaninda'] },
  { dir: 'kumbara', slug: 'kumbara', name: 'Kumbara' },
  { dir: 'piyasa', slug: 'piyasa', name: 'Piyasa' },
  { dir: 'pikap', slug: 'pikap', name: 'Pikap' },
  { dir: 'bilye-rayi', slug: 'bilyerayi', name: 'Bilye Rayı' },
  { dir: 'mulakat-provasi', slug: 'mulakatprovasi', name: 'Mülakat Provası' },
  { dir: 'cita', slug: 'cita', name: 'Çıta / Raise the Bar', aliases: ['calisthenicspath'] },
  { dir: 'zihin', slug: 'zihin', name: 'Zihin' },
  { dir: 'karekod', slug: 'karekod', name: 'Karekod' },
  { dir: 'netlik', slug: 'netlik', name: 'Netlik' },
  { dir: 'mutlu-gun', slug: 'mutlugun', name: 'Mutlu Gün' },
  { dir: 'yorunge', slug: 'yorunge', name: 'Yörünge' },
  { dir: 'dolu-dolu', slug: 'doludolu', name: 'Dolu Dolu' },
  { dir: 'tas-avi', slug: 'tasavi', name: 'Taş Avı' },
  { dir: 'apartimiz', slug: 'apartimiz', name: 'Apartımız' },
  { dir: 'damla-zinciri', slug: 'damlazinciri', name: 'Damla Zinciri' },
  { dir: 'next-akademi', slug: 'nextacademy', name: 'Next Academy' },
  { dir: 'minik-adimlar', slug: 'minikadimlar', name: 'Minik Adımlar' },
  // Mağaza dosyaları henüz uygulama klasöründe yok: kaynak bu repoda (src/).
  { dir: 'pastane-defteri', slug: 'pastanedefteri', name: 'Pastane Defteri', src: 'src' },
  { dir: 'cv-hazir', slug: 'cvhazir', name: 'CV Hazır', src: 'src' },
];

// store file -> sub path under /<slug>/
const PAGES = [
  { file: 'privacy_policy.md', sub: '', title: 'Gizlilik Politikası' },
  { file: 'account_deletion.md', sub: 'hesap-silme', title: 'Hesap ve Veri Silme' },
  { file: 'terms.md', sub: 'kullanim-kosullari', title: 'Kullanım Koşulları' },
  { file: 'child_safety.md', sub: 'cocuk-guvenligi', title: 'Çocuk Güvenliği Standartları' },
];

// NextApps Sahne: gece zemini + mor-pembe ışık, Unbounded başlık + Manrope gövde.
// Uzun metin okunurluğu için gövde düz zeminde, kontrast AA'nın üstünde.
const CSS = `
:root{--bg:#0B0816;--card:rgba(255,255,255,.04);--fg:#ECE8F7;--muted:#B4ABD0;--link:#C4B5FD;--line:rgba(255,255,255,.12);--acc1:#8B5CF6;--acc2:#EC4899}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.7 Manrope,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
body::before{content:"";position:fixed;inset:-20vh -20vw auto -20vw;height:70vh;pointer-events:none;z-index:-1;
 background:radial-gradient(40% 60% at 15% 10%,rgba(139,92,246,.35),transparent 70%),radial-gradient(35% 50% at 90% 15%,rgba(236,72,153,.22),transparent 70%)}
main{max-width:780px;margin:0 auto;padding:40px 16px 72px}
a{color:var(--link);text-underline-offset:3px}a:hover{color:#fff}
h1,h2,h3{font-family:Unbounded,Manrope,system-ui,sans-serif;letter-spacing:-.3px;color:#fff}
h1{font-size:clamp(1.6rem,4.5vw,2.2rem);line-height:1.2;margin:.2em 0 .8em}
h2{font-size:1.25rem;margin-top:2.2rem;border-top:1px solid var(--line);padding-top:1.2rem}
h3{font-size:1.02rem;margin-top:1.6rem}
strong{color:#fff}
blockquote{margin:1.2em 0;padding:12px 16px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--muted)}
table{border-collapse:collapse;width:100%;display:block;overflow-x:auto;border-radius:12px}td,th{border:1px solid var(--line);padding:8px 10px;text-align:left}th{background:var(--card)}
hr{border:0;border-top:1px solid var(--line);margin:2rem 0}
nav{font-size:.9rem;color:var(--muted);margin-bottom:28px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
nav .mk{display:inline-flex;align-items:center;gap:8px;font-family:Unbounded,sans-serif;font-weight:700;color:#fff;text-decoration:none}
nav .mk img{width:24px;height:24px;border-radius:7px;display:inline-block} nav .mk b{color:#8b85f7;font-weight:800}
footer{margin-top:56px;padding-top:20px;border-top:1px solid var(--line);color:var(--muted);font-size:.85rem}
.idx h2{border:0;margin-top:1.4rem;padding:0}.idx p{margin:.3rem 0 0}
.idx section{padding:16px 18px;border:1px solid var(--line);border-radius:18px;background:var(--card);margin-top:12px}`;

const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
  + '<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@600;700&family=Manrope:wght@400;600;700;800&display=swap" rel="stylesheet">';

const EFFECTIVE_DATE_TR = '2 Aralık 2026';
const EFFECTIVE_DATE_EN_US = 'December 2, 2026';
const EFFECTIVE_DATE_EN_UK = '2 December 2026';

function insertBefore(md, headingRegex, block) {
  const m = md.match(headingRegex);
  return m ? md.slice(0, m.index) + '\n' + block.trim() + '\n' + md.slice(m.index) : md + '\n\n' + block.trim();
}

// Guarded per-app supplements when upstream store/privacy_policy.md lags behind data_safety.md
// or lacks an English translation for recently added sections.
const PRIVACY_SUPPLEMENTS = {
  'altmis-alti-gunde': (md) => {
    if (/arkadaş/i.test(md)) return md;
    md = insertBefore(md, /\n## 2\. Bildirimler\b/, `### 1a. Arkadaşlar (isteğe bağlı)
"Arkadaşları aç" seçeneğini etkinleştirirseniz cihazınız için **anonim bir Firebase kimliği** oluşturulur (isterseniz Google hesabınızla bağlayabilirsiniz) ve Google Cloud Firestore'da yalnızca görünen adınız (en fazla 30 karakter), avatar emojiniz, seviyeniz, seriniz, tamamlanan gün sayınız, hedef emojiniz, 6 haneli arkadaş kodunuz ve karşılıklı eklediğiniz arkadaş kimlik listesi saklanır. Hedef metniniz, notlarınız ve akşam yansıtmalarınız buluta gönderilmez. **Arkadaşlar → Kapat ve bulut verisini sil** ile bulut kaydınızı istediğiniz an silebilirsiniz.`);
    return insertBefore(md, /\n## 2\. Notifications\b/, `### 1a. Friends (optional)
If you enable "Turn on Friends", an **anonymous Firebase account** is created for your device (which you can optionally link with Google) and Google Cloud Firestore stores only your display name (up to 30 characters), avatar emoji, level, streak, completed days, goal emoji, 6-character friend code, and mutual friend IDs. Your goal text, notes, and evening reflections are never uploaded. You can delete your cloud data at any time via **Friends → Turn off and delete cloud data**.`);
  },
  koro: (md) => {
    if (/concerts near me/i.test(md)) return md;
    md = md.replace(
      'Koro ("the App") requires no account. We operate no server and receive none of your data.',
      'Koro ("the App") requires no account for core features. If you use "Concerts near me", an anonymous Firebase account is created (with optional Google sign-in).'
    );
    return insertBefore(md, /\n## Bildirimler \/ Notifications\b/, `## Concerts near me (1.3.0)
- **Account:** Anonymous account via Firebase Authentication; optional Google sign-in (name, email and profile photo URL from Google).
- **Shared content:** Concerts you add (artist, venue, city, date, ticket link), your "Going / Not going" status, display name/avatar, and follow list are stored in Cloud Firestore; your display name and attendance are visible to other users.
- **Location (optional):** Approximate location is used only on your device to find the nearest city; coordinates are not uploaded.
- **Moderation:** You can report inappropriate entries; reports are used solely for moderation.
- **Deletion:** Email ${SUPPORT_EMAIL} to delete your account and content.`);
  },
  karekod: (md) => {
    if (/openfoodfacts/i.test(md)) return md;
    md = insertBefore(md, /\n### 2\. Reklamlar\b/, `**Ürün barkodu sorgusu (isteğe bağlı):** Bir ürün barkodundan ürün adı/detayı getirilirken **yalnızca barkod numarası** (kişisel veri olmadan) açık kaynaklı Open Food Facts veritabanına (\`world.openfoodfacts.org\`) gönderilir.`);
    return insertBefore(md, /\n### 2\. Advertising\b/, `**Product barcode lookup (optional):** When fetching product details for a barcode, **only the barcode number** (with no personal data) is sent to the open-source Open Food Facts database (\`world.openfoodfacts.org\`).`);
  },
  kumbara: (md) => {
    if (/open\.er-api/i.test(md)) return md;
    md = insertBefore(md, /\n### 2\. Reklamlar\b/, `**Fiş tarama ve döviz kurları (isteğe bağlı):** Fiş fotoğrafı seçtiğinizde sistem seçicisi kullanılır (kamera izni istenmez) ve metin Google ML Kit ile yalnızca cihazda okunur; görsel hiçbir sunucuya gönderilmez. Çoklu para birimi ve yatırımlar için günlük döviz kurları, yalnızca ana para birimi koduyla \`open.er-api.com\` kaynağından anonim olarak alınır.`);
    return insertBefore(md, /\n### 2\. Advertising\b/, `**Receipt scanning and FX rates (optional):** When you pick a receipt photo, the system picker is used (no camera permission requested) and text is read on-device via Google ML Kit; images are never uploaded. Daily exchange rates for multi-currency wallets and investments are fetched anonymously from \`open.er-api.com\` using only the base currency code.`);
  },
  pikap: (md) => {
    if (/spotify/i.test(md)) return md;
    md = insertBefore(md, /\n### 2\. Reklamlar\b/, `### 1b. Spotify bağlantısı (isteğe bağlı)
Spotify hesabınızı bağlamayı seçerseniz giriş Spotify'ın kendi sayfasında (PKCE) yapılır. Uygulama yalnızca erişim/yenileme jetonlarını **cihazınızda** saklar; parça arama istekleri doğrudan Spotify'a gider ve NextApps sunucusuna kişisel veri gönderilmez.`);
    return insertBefore(md, /\n### 2\. Advertising\b/, `### 1b. Spotify connection (optional)
If you choose to connect your Spotify account, sign-in happens on Spotify's own page (PKCE). The App stores access/refresh tokens **only on your device**; track search requests go directly to Spotify and no personal data is sent to any NextApps server.`);
  },
  'dolu-dolu': (md) => {
    if (/topluluk/i.test(md)) return md;
    md = insertBefore(md, /\n### 2\. Reklamlar\b/, `**Topluluk sayacı:** İsteğe bağlı ortak hedef sayacına (\`community/global\`) yalnızca tamamlanan bardak artış sayısı anonim olarak Google Cloud Firestore üzerinden eklenir; kullanıcı veya cihaz kimliği gönderilmez.`);
    return insertBefore(md, /\n### 2\. Advertising\b/, `**Community counter:** Only an anonymous cup increment count is sent to the optional shared goal counter (\`community/global\`) in Google Cloud Firestore; no user or device identifier is sent.`);
  },
};

function normalizePrivacyMd(app, raw) {
  let md = raw.replace(/\r\n/g, '\n');
  // Normalize pre-Dec-2 2026 policy/summary dates while leaving any newer future dates intact.
  md = md
    .replace(/\b(?:27|28|29|30)\s+Kasım\s+2026\b/g, EFFECTIVE_DATE_TR)
    .replace(/\b1\s+Aralık\s+2026\b/g, EFFECTIVE_DATE_TR)
    .replace(/\b(?:November\s+(?:27|28|29|30)|December\s+1),\s+2026\b/g, EFFECTIVE_DATE_EN_US)
    .replace(/\b(?:(?:27|28|29|30)\s+November|1\s+December)\s+2026\b/g, EFFECTIVE_DATE_EN_UK);

  if (PRIVACY_SUPPLEMENTS[app.dir]) {
    md = PRIVACY_SUPPLEMENTS[app.dir](md);
  }

  // Ensure apps that appended only Turkish `## Bildirimler` also expose an English Notifications block.
  const notifIdx = md.lastIndexOf('\n## Bildirimler\n');
  if (notifIdx !== -1 && !/##\s*Notifications/i.test(md.slice(notifIdx))) {
    md += `\n\n## Notifications\nReminders are scheduled locally on your device. For announcement notifications, Firebase Cloud Messaging uses a device token; this token is not linked to your identity. You can turn notifications off under Profile > Notifications or in your phone settings.\n`;
  }
  return md;
}

const page = (title, body, crumb) => `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0B0816"><title>${title}</title>${FONTS}<style>${CSS}</style></head>
<body><main><nav>${crumb}</nav>${body}<footer>NextApps · <a href="https://enesileri.github.io/">enesileri.github.io</a> · ${SUPPORT_EMAIL}</footer></main></body></html>`;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
// App Review kayıtları (review kayıtları: review/*.mp4) her derlemede korunur
fs.cpSync(path.join(__dirname, 'review'), path.join(OUT, 'review'), { recursive: true });

const index = [];
const missing = [];
for (const app of APPS) {
  const links = [];
  for (const p of PAGES) {
    const src = app.src ? path.join(__dirname, app.src, app.dir, p.file) : path.join(ROOT, app.dir, 'store', p.file);
    if (!fs.existsSync(src)) { if (p.sub === '') missing.push(app.dir); continue; }
    const dest = path.join(OUT, app.slug, p.sub);
    fs.mkdirSync(dest, { recursive: true });
    let md = fs.readFileSync(src, 'utf8')
      .replaceAll('{{DESTEK_EPOSTA}}', SUPPORT_EMAIL)
      .replaceAll('game.enesileri@gmail.com', SUPPORT_EMAIL);
    if (p.file === 'privacy_policy.md') md = normalizePrivacyMd(app, md);
    const body = marked.parse(md);
    const crumb = `<a class="mk" href="../${p.sub ? '../' : ''}"><img src="https://enesileri.github.io/assets/mark.svg" alt="" width="24" height="24">Next<b>Apps</b></a> › <a href="${p.sub ? '../' : './'}">${app.name}</a>`;
    fs.writeFileSync(path.join(dest, 'index.html'), page(`${app.name} — ${p.title}`, body, crumb));
    for (const old of app.aliases || []) {
      const od = path.join(OUT, old, p.sub);
      fs.mkdirSync(od, { recursive: true });
      const to = `https://enesileri.github.io/nextapps-legal/${app.slug}/${p.sub ? p.sub + '/' : ''}`;
      fs.writeFileSync(path.join(od, 'index.html'), `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${to}"><link rel="canonical" href="${to}"><title>${app.name}</title></head><body><a href="${to}">${app.name} — ${p.title}</a></body></html>`);
    }
    links.push(`<a href="${app.slug}/${p.sub ? p.sub + '/' : ''}">${p.title}</a>`);
  }
  if (links.length) index.push(`<section><h2>${app.name}</h2><p>${links.join(' · ')}</p></section>`);
}
fs.writeFileSync(path.join(OUT, 'index.html'),
  page('NextApps — Yasal Sayfalar', `<div class="idx"><h1>NextApps yasal sayfaları</h1>${index.join('')}</div>`, '<a class="mk" href="https://enesileri.github.io/"><img src="https://enesileri.github.io/assets/mark.svg" alt="" width="24" height="24">Next<b>Apps</b></a>'));
console.log('built', index.length, 'apps;', missing.length ? 'missing privacy: ' + missing.join(', ') : 'all privacy pages present');

// App Store Connect'te kayıtlı eski tireli adresler 404 vermesin: aynı sayfanın kopyası
for (const alias of ['kelime-avi', 'damla-zinciri', 'bilye-rayi', 'tas-avi', 'mutlu-gun', 'kasada-sok-olma', 'dolu-dolu', 'altmis-alti-gunde']) {
  fs.cpSync(path.join(OUT, alias.replaceAll('-', '')), path.join(OUT, alias), { recursive: true });
}
