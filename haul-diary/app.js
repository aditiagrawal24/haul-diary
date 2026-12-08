/* Haul Diary - React app (no build step). Pages: Haul, Trip, Itinerary, Stays, Budget, Posts, Crew.
   Data lives in Supabase (login, database, photo storage). Keys go in config.js. */
const { useState, useEffect, useMemo, useRef, useContext, createContext } = React;
const html = htm.bind(React.createElement);
const Ctx = createContext(null);
const useApp = () => useContext(Ctx);

/* =========================================================
   DATA  (edit these to change the content of the site)
   ========================================================= */
const PEOPLE = 8;
const SEED_ITEMS = [
  { id: 'adidas', brand: 'Adidas', name: 'Classic 3 Bar Logo Backpack', price: 1063, cat: 'Bags', art: 'pink', tone: '#F29AB5',
    note: 'Pink, 27.5 L, padded straps.', url: 'https://www.adidas.co.in/classic-3-bar-logo-backpack/KE5640.html', host: 'adidas.co.in' },
  { id: 'vero', brand: 'Vero Moda', name: 'Striped dress', price: 2149, cat: 'Dresses', art: 'stripe', tone: '#2C3D5C',
    note: 'Striped print.', url: 'https://www.veromoda.in/products/902669802', host: 'veromoda.in' },
  { id: 'w', brand: 'W', name: 'White floral flared dress', price: 2160, cat: 'Dresses', art: 'floral', tone: '#BFD2AC',
    note: 'Pure cotton, sleeveless, smocked bodice.', url: 'https://www.wforwoman.com/products/white-floral-printed-pure-cotton-sleeveless-flared-dress-w13760-127050', host: 'wforwoman.com' },
  { id: 'hm', brand: 'H&M', name: 'Draped jersey dress', price: 1999, cat: 'Dresses', art: 'green', tone: '#1F4E3D',
    note: 'Dark green ribbed maxi. Price is the store listing.', url: 'https://www2.hm.com/en_in/productpage.1360370002.html', host: 'hm.com' },
];
const CATS = ['Dresses', 'Bags', 'Shoes', 'Beauty', 'Other'];
const PASTELS = [['#F6C1D6', '#FFE3EC'], ['#DCCBF7', '#F1E9FF'], ['#FFE0A3', '#FFF3D6'], ['#BFE3D0', '#E4F6EC'], ['#F9B8A8', '#FFE4DC']];

const TRIP = { start: new Date(2026, 11, 24), end: new Date(2026, 11, 31), dates: '24–31 Dec', defaultPP: 34000 };
const PLACES = [['colombo', 'Colombo', 'city'], ['ella', 'Ella', 'hills'], ['mirissa', 'Mirissa', 'beach']];
const STAYS = [
  { id: 'radisson', dates: '24–25 Dec', nights: 1, name: 'Radisson Hotel Colombo', city: 'Colombo', rooms: '4 Premium rooms', meals: 'Meals tbc', kind: 'city' },
  { id: 'samadhi', dates: '25–26 Dec', nights: 1, name: 'Samadhi Guest Inn', city: 'Ella', rooms: '3 Deluxe rooms', meals: 'Breakfast', kind: 'hills' },
  { id: 'moana', dates: '26–30 Dec', nights: 4, name: 'Moana La Vie Villa', city: 'Mirissa', rooms: '4 bedrooms', meals: 'Room only', kind: 'beach' },
  { id: 'sapphire', dates: '30–31 Dec', nights: 1, name: 'Hotel Sapphire', city: 'Colombo', rooms: '3 Deluxe rooms', meals: 'Room only', kind: 'city' },
];
const DAYS = [
  { n: 1, date: '24 Dec', title: 'Arrive in Colombo', place: 'Colombo', kind: 'city', line: 'Airport pickup, evening in the city.' },
  { n: 2, date: '25 Dec', title: 'Colombo to Ella', place: 'Ella', kind: 'hills', line: 'Tea hills and Nine Arch Bridge.' },
  { n: 3, date: '26 Dec', title: 'Ella to Mirissa', place: 'Mirissa', kind: 'hills', line: 'Ravana Falls, then the beach villa.' },
  { n: 4, date: '27 Dec', title: 'Mirissa beach day', place: 'Mirissa', kind: 'beach', line: 'Coconut Tree Hill and Parrot Rock.' },
  { n: 5, date: '28 Dec', title: 'Whale watching', place: 'Mirissa', kind: 'beach', line: 'Early boat, then beach time.' },
  { n: 6, date: '29 Dec', title: 'Galle Fort', place: 'Galle', kind: 'fort', line: 'Lighthouse, cafés and shopping.' },
  { n: 7, date: '30 Dec', title: 'South coast to Colombo', place: 'Bentota', kind: 'beach', line: 'Turtles, Madu River, then the city.' },
  { n: 8, date: '31 Dec', title: 'Colombo and home', place: 'Colombo', kind: 'city', line: 'Temple, Lotus Tower, airport.' },
];
const ACTIVITIES = [
  ['Whale watching', 55], ['Surfing', 25], ['ATV ride', 50], ['Tube ride', 10], ['Rope jumping', 130], ['Madu River safari', 15],
  ['Gangaramaya Temple', 4], ['Colombo Museum', 5], ['Jet ski', 25], ['Snorkelling', 25], ['Coconut swing', 5], ['Paramotoring', 75],
  ['Turtle Hatchery', 5], ['Water sports combo', 35], ['Lotus Tower', 20],
];
const TODO = [
  ['flights', 'Book flights'], ['visa', 'Visa / ETA'], ['insurance', 'Travel insurance'],
  ['gala', 'Check Christmas gala dinner'], ['tax', 'Confirm GST and TCS'], ['beds', 'Confirm beds for 8'], ['cash', 'Money for meals and tickets'],
];
const EXP_CATS = [['Food', '#F29AB5'], ['Transport', '#8FB8E8'], ['Activities', '#0A9A93'], ['Shopping', '#C9A6F0'], ['Tips', '#FFC857'], ['Visa / insurance', '#7BC9A0'], ['Other', '#B7A5AE']];
const catColor = (c) => (EXP_CATS.find((x) => x[0] === c) || EXP_CATS[6])[1];
const ROUTES = [['closet', 'Haul'], ['trip', 'Trip'], ['plan', 'Itinerary'], ['stays', 'Stays'], ['budget', 'Budget'], ['posts', 'Posts'], ['people', 'Crew']];

/* =========================================================
   HELPERS
   ========================================================= */
const inr = (n) => '₹' + new Intl.NumberFormat('en-IN').format(Math.round(n || 0));
const DEFAULTS = { flight: {}, done: {}, acts: {}, todo: {}, rate: 90, pp: TRIP.defaultPP };
const CFG = window.HAUL_CONFIG || {};
const sb = window.supabase && CFG.url && CFG.key && !/PASTE/.test(CFG.url + CFG.key) ? window.supabase.createClient(CFG.url, CFG.key) : null;
const INVITE = new URLSearchParams(location.search).get('join');
if (INVITE) localStorage.setItem('hd-invite', INVITE);
document.documentElement.dataset.gender = localStorage.getItem('hd-gender') || 'girl';

function resizeImage(file, max = 960, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = () => reject(new Error('read'));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('img'));
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', quality));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
const firstPhoto = (posts, tag) => { const p = posts.find((x) => x.tag === tag && x.mine) || posts.find((x) => x.tag === tag); return p ? p.photo : null; };
const photoStyle = (src) => ({ backgroundImage: 'url(' + src + ')', backgroundSize: 'cover', backgroundPosition: 'center' });

function artStyle(it) {
  switch (it.art) {
    case 'pink': return { background: 'radial-gradient(circle at 72% 24%, #FFD3DF 0 22%, transparent 23%), linear-gradient(160deg,#F6A9BF,#EE7FA1)' };
    case 'stripe': return { background: 'repeating-linear-gradient(90deg,#2C3D5C 0 16px,#F1EBE0 16px 32px)' };
    case 'floral': return { backgroundColor: '#F8F4EC', backgroundImage:
      'radial-gradient(circle at 20% 24%,#C9D6B8 0 12%,transparent 12.5%),radial-gradient(circle at 74% 18%,#F0B9C8 0 9%,transparent 9.5%),radial-gradient(circle at 52% 52%,#C9D6B8 0 14%,transparent 14.5%),radial-gradient(circle at 18% 76%,#F0B9C8 0 11%,transparent 11.5%),radial-gradient(circle at 82% 80%,#C9D6B8 0 10%,transparent 10.5%),radial-gradient(circle at 46% 92%,#F0B9C8 0 7%,transparent 7.5%)' };
    case 'green': return { background: 'radial-gradient(ellipse at 30% 20%,#3D7A61,transparent 58%),linear-gradient(170deg,#25594A,#163B2F)' };
    default: { const p = PASTELS[(it.pal || 0) % PASTELS.length];
      return { background: 'radial-gradient(circle at 70% 25%,' + p[1] + ' 0 26%,transparent 27%),linear-gradient(160deg,' + p[0] + ',' + p[1] + ')' }; }
  }
}

/* ---------- icons ---------- */
const Svg = ({ s = 18, children, fill }) => html`<svg width=${s} height=${s} viewBox="0 0 24 24" aria-hidden="true" fill=${fill ? 'currentColor' : 'none'} stroke=${fill ? 'none' : 'currentColor'} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">${children}</svg>`;
const Heart = ({ s }) => html`<${Svg} s=${s} fill=${true}><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.1 3 4.5 6.6 4.5c2 0 3.5 1 5.4 3 1.9-2 3.4-3 5.4-3 3.6 0 5.7 3.6 4.2 7.2C19.5 16.4 12 21 12 21z"/><//>`;
const Sparkle = ({ s }) => html`<${Svg} s=${s} fill=${true}><path d="M12 1c.6 5.6 2.4 8.4 11 11-8.6 2.6-10.4 5.4-11 11-.6-5.6-2.4-8.4-11-11 8.6-2.6 10.4-5.4 11-11z"/><//>`;
const Close = () => html`<${Svg} s=${18}><path d="M5 5l14 14M19 5L5 19"/><//>`;
const Camera = ({ s }) => html`<${Svg} s=${s}><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.4"/><//>`;
const Tick = () => html`<${Svg} s=${18}><path d="M4 12.5l5 5L20 6.5"/><//>`;
const Trash = () => html`<${Svg} s=${18}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/><//>`;
const PLANE = 'M16 0 L-6 -4 L-12 -14 L-16 -14 L-12 -3 L-18 -3 L-20 -8 L-23 -8 L-21 0 L-23 8 L-20 8 L-18 3 L-12 3 L-16 14 L-12 14 L-6 4 Z';
const PlaneIcon = ({ s = 30 }) => html`<svg width=${s} height=${s} viewBox="-26 -18 46 36" aria-hidden="true"><path d=${PLANE} fill="currentColor" stroke="var(--surface)" strokeWidth="2" strokeLinejoin="round" /></svg>`;

/* ---------- illustrated scenes (stand-ins until you add a real photo) ---------- */
const SVGP = { viewBox: '0 0 300 400', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' };
const SCENES = {
  city: () => html`<svg ...${SVGP}>
    <defs><linearGradient id="sg-city" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFD9A8"/><stop offset=".55" stopColor="#F7A1B8"/><stop offset="1" stopColor="#C58BD6"/></linearGradient></defs>
    <rect width="300" height="400" fill="url(#sg-city)"/>
    <circle cx="205" cy="205" r="56" fill="#FFF1C9" opacity=".95"/>
    <g fill="#5B2A4A"><rect x="0" y="285" width="42" height="115"/><rect x="42" y="235" width="30" height="165"/><rect x="72" y="300" width="46" height="100"/><rect x="176" y="270" width="38" height="130"/><rect x="214" y="310" width="34" height="90"/><rect x="248" y="250" width="52" height="150"/></g>
    <g fill="#7A3B62"><rect x="139" y="215" width="8" height="185"/><ellipse cx="143" cy="228" rx="22" ry="12"/><ellipse cx="143" cy="214" rx="9" ry="7"/></g>
    <rect y="352" width="300" height="48" fill="#E28FB8" opacity=".75"/>
  </svg>`,
  hills: () => html`<svg ...${SVGP}>
    <defs><linearGradient id="sg-hills" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E3D5FA"/><stop offset="1" stopColor="#FFE0EA"/></linearGradient></defs>
    <rect width="300" height="400" fill="url(#sg-hills)"/>
    <circle cx="70" cy="90" r="30" fill="#FFF4D6"/>
    <path d="M0 230 Q80 170 160 215 T300 190 V400 H0Z" fill="#B7DDBF"/>
    <path d="M0 280 Q90 220 170 262 T300 240 V400 H0Z" fill="#7CBF98"/>
    <rect x="70" y="258" width="174" height="12" fill="#F6E9DC"/>
    <g fill="#F6E9DC"><rect x="70" y="270" width="14" height="44"/><rect x="110" y="270" width="14" height="44"/><rect x="150" y="270" width="14" height="44"/><rect x="190" y="270" width="14" height="44"/><rect x="230" y="270" width="14" height="44"/></g>
    <g fill="#7CBF98"><path d="M84 314 V296 a13 13 0 0 1 26 0 V314 Z"/><path d="M124 314 V296 a13 13 0 0 1 26 0 V314 Z"/><path d="M164 314 V296 a13 13 0 0 1 26 0 V314 Z"/><path d="M204 314 V296 a13 13 0 0 1 26 0 V314 Z"/></g>
    <path d="M0 330 Q100 290 200 320 T300 310 V400 H0Z" fill="#3E8E6B"/>
    <g stroke="#2F7A59" strokeWidth="3" fill="none" opacity=".45"><path d="M10 400 Q60 360 120 336"/><path d="M60 400 Q110 365 170 345"/><path d="M120 400 Q170 372 230 352"/><path d="M180 400 Q225 378 290 360"/></g>
  </svg>`,
  beach: () => html`<svg ...${SVGP}>
    <defs><linearGradient id="sg-beach" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE7A0"/><stop offset="1" stopColor="#FFB6C8"/></linearGradient></defs>
    <rect width="300" height="400" fill="url(#sg-beach)"/>
    <circle cx="150" cy="200" r="62" fill="#FFF4CF"/>
    <rect y="225" width="300" height="175" fill="#5CC7C0"/>
    <path d="M0 262 Q40 250 75 262 T150 262 T225 262 T300 262 V400 H0Z" fill="#3FB0AA"/>
    <path d="M0 300 Q40 288 75 300 T150 300 T225 300 T300 300 V400 H0Z" fill="#2E9C97"/>
    <path d="M0 350 Q90 322 190 346 T300 338 V400 H0Z" fill="#F8E3B8"/>
    <path d="M238 390 Q226 330 232 262" stroke="#6B3F2A" strokeWidth="8" strokeLinecap="round" fill="none"/>
    <g stroke="#2F8F6B" strokeWidth="9" strokeLinecap="round" fill="none"><path d="M232 262 q-46 -34 -84 6"/><path d="M232 262 q-30 -52 -60 -34"/><path d="M232 262 q8 -56 52 -44"/><path d="M232 262 q46 -22 64 20"/><path d="M232 262 q-16 -46 22 -62"/></g>
  </svg>`,
  fort: () => html`<svg ...${SVGP}>
    <defs><linearGradient id="sg-fort" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#CFE8FF"/><stop offset="1" stopColor="#FFE9F0"/></linearGradient></defs>
    <rect width="300" height="400" fill="url(#sg-fort)"/>
    <circle cx="70" cy="80" r="26" fill="#FFF4D6"/>
    <rect y="262" width="300" height="138" fill="#7FCBD0"/>
    <path d="M0 292 Q40 282 75 292 T150 292 T225 292 T300 292 V400 H0Z" fill="#5BB6BC"/>
    <path d="M132 318 L138 186 H162 L168 318 Z" fill="#FFFFFF"/>
    <rect x="135" y="226" width="30" height="14" fill="#D6336F"/><rect x="134" y="268" width="32" height="14" fill="#D6336F"/>
    <rect x="140" y="170" width="20" height="16" fill="#4B1D34"/><path d="M136 170 L150 150 L164 170 Z" fill="#D6336F"/>
    <rect y="318" width="300" height="82" fill="#E9D3B8"/>
    <g fill="#E9D3B8"><rect x="6" y="306" width="22" height="12"/><rect x="46" y="306" width="22" height="12"/><rect x="86" y="306" width="22" height="12"/><rect x="192" y="306" width="22" height="12"/><rect x="232" y="306" width="22" height="12"/><rect x="272" y="306" width="22" height="12"/></g>
    <g stroke="#CBB293" strokeWidth="3" opacity=".7"><path d="M0 350 H300"/><path d="M60 318 V400"/><path d="M150 350 V400"/><path d="M240 318 V400"/></g>
  </svg>`,
  blush: () => html`<svg ...${SVGP}>
    <defs><linearGradient id="sg-blush" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFD3E3"/><stop offset="1" stopColor="#DCCBF7"/></linearGradient></defs>
    <rect width="300" height="400" fill="url(#sg-blush)"/>
    <circle cx="210" cy="130" r="70" fill="#FFE7A0" opacity=".8"/><circle cx="80" cy="300" r="90" fill="#FFFFFF" opacity=".35"/>
  </svg>`,
};

/* A photo slot: shows your photo if you added one, else an illustrated scene. Tap the camera to add. */
function Cover({ tag, kind, label, ratio, radius, className }) {
  const { st, openComposer } = useApp();
  const photo = firstPhoto(st.posts, tag);
  const Scene = SCENES[kind] || SCENES.blush;
  return html`
    <div class=${'cover ' + (className || '')} style=${{ aspectRatio: ratio || '4/5', '--r': radius || '22px' }}>
      ${photo ? html`<img src=${photo} alt=${label || 'Photo'} loading="lazy" />` : html`<${Scene} />`}
      ${label && html`<span class="tag lab">${label}</span>`}
      <button class="cam" aria-label=${'Add photo' + (label ? ': ' + label : '')} onClick=${(e) => { e.stopPropagation(); openComposer({ tag }); }}><${Camera} s=${20} /></button>
    </div>`;
}

/* =========================================================
   SHARED COMPONENTS
   ========================================================= */
function Dialog({ label, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return html`
    <div class="scrim" onClick=${onClose}>
      <div class="modal" role="dialog" aria-modal="true" aria-label=${label} onClick=${(e) => e.stopPropagation()}>
        <button class="close" ref=${ref} onClick=${onClose} aria-label="Close"><${Close} /></button>
        ${children}
      </div>
    </div>`;
}

function Nav({ route }) {
  const { openComposer } = useApp();
  return html`
    <nav class="nav" aria-label="Main">
      <a class="brand" href="#closet"><span style=${{ color: 'var(--pink)', display: 'inline-flex' }}><${Heart} s=${22} /></span>haul diary</a>
      <div class="navlinks">${ROUTES.map(([id, label]) => html`<a key=${id} class="pill" href=${'#' + id} aria-current=${route === id ? 'page' : null}>${label}</a>`)}</div>
      <button class="pill solid" onClick=${() => openComposer({})}><${Camera} s=${18} /> Post</button>
    </nav>`;
}
const Footer = () => html`<footer class="wrap"><${Heart} s=${22} /><b>haul diary</b></footer>`;

function Marquee({ bits }) {
  const row = html`<span>${bits.map((b, i) => html`<${React.Fragment} key=${i}>${b}<${Sparkle} s=${16} /><//>`)}</span>`;
  return html`<div class="marquee" aria-hidden="true"><div class="marquee-track">${row}${row}${row}${row}</div></div>`;
}

function useCountUp(target) {
  const [val, setVal] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || from.current === target) { setVal(target); from.current = target; return; }
    const start = from.current, t0 = performance.now(), dur = 700; let raf;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      setVal(start + (target - start) * e);
      if (k < 1) raf = requestAnimationFrame(tick); else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return val;
}

/* ---------- photo composer ---------- */
function tagOptions(items) {
  return [['general', 'Just a memory']]
    .concat(items.map((i) => ['item:' + i.id, 'Haul: ' + i.brand + ' ' + i.name]))
    .concat(PLACES.map((p) => ['place:' + p[0], 'Place: ' + p[1]]))
    .concat(DAYS.map((d) => ['day:' + d.n, 'Day ' + d.n + ': ' + d.title]))
    .concat(STAYS.map((s) => ['stay:' + s.id, 'Stay: ' + s.name]));
}
const tagLabel = (items, tag) => (tagOptions(items).find((o) => o[0] === tag) || ['', 'Just a memory'])[1];

function Composer({ defaultTag, onClose }) {
  const { st, api, toast } = useApp();
  const items = st.items.filter((i) => i.custom);
  const [photo, setPhoto] = useState(null);
  const [caption, setCaption] = useState('');
  const [tag, setTag] = useState(defaultTag || 'general');
  const [shared, setShared] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const pick = async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    setBusy(true); setErr('');
    try { setPhoto(await resizeImage(f)); } catch (x) { setErr('That photo could not be opened. Try another one.'); }
    setBusy(false); e.target.value = '';
  };
  const post = async () => {
    if (!photo) { setErr('Add a photo first.'); return; }
    setBusy(true);
    const ok = await api.addPost({ photo, caption: caption.trim(), tag, shared });
    setBusy(false);
    if (ok) { toast('Posted'); onClose(); }
  };
  return html`
    <${Dialog} label="New photo post" onClose=${onClose}>
      <div class="composer">
        <h3>New post</h3>
        <div class="drop">
          ${photo ? html`<img src=${photo} alt="Preview of your photo" />` : html`<span class="note">${busy ? 'Getting your photo ready...' : 'Take a photo or pick one'}</span>`}
          <div class="rowbtns" style=${{ justifyContent: 'center' }}>
            <label class="btn small" style=${{ cursor: 'pointer' }}><${Camera} s=${18} /> Take photo<input class="sr" type="file" accept="image/*" capture="environment" onChange=${pick} /></label>
            <label class="btn small ghost" style=${{ cursor: 'pointer' }}>Choose photo<input class="sr" type="file" accept="image/*" onChange=${pick} /></label>
          </div>
        </div>
        <div class="field"><label for="c-tag">With</label>
          <select id="c-tag" value=${tag} onChange=${(e) => setTag(e.target.value)}>${tagOptions(items).map(([v, l]) => html`<option key=${v} value=${v}>${l}</option>`)}</select></div>
        <div class="field"><label for="c-cap">Caption</label><input id="c-cap" value=${caption} onChange=${(e) => setCaption(e.target.value)} placeholder="Optional" /></div>
        <div class="field"><label>Who sees it</label><button type="button" class="chip" aria-pressed=${shared} onClick=${() => setShared(!shared)}>${shared ? 'Shared with group' : 'Just me'}</button></div>
        <div class="submit-row"><button class="btn" onClick=${post} disabled=${busy}>Post it</button><span class="msg" role="status">${err}</span></div>
      </div>
    <//>`;
}

/* ---------- haul pieces ---------- */
function Polaroid({ item, onOpen }) {
  const { st } = useApp();
  const ph = firstPhoto(st.posts, 'item:' + item.id);
  return html`
    <button class="polaroid" onClick=${() => onOpen(item)} aria-label=${item.brand + ' ' + item.name + ', ' + inr(item.price) + '. Open details'}>
      <span class="tape"></span>
      <div class="swatch" style=${ph ? photoStyle(ph) : artStyle(item)}>
        <span class="tag">${item.cat}</span>
        <span class="heart-btn"><${Heart} s=${20} /></span>
      </div>
      <div class="pmeta">
        <span class="brand-l">${item.brand}${!item.custom && item.by ? ' · ' + item.by : ''}</span>
        <h3>${item.name}</h3>
        <span class="price num">${inr(item.price)}</span>
      </div>
    </button>`;
}

function ItemModal({ item, onClose }) {
  const { st, api, openComposer } = useApp();
  const mine = st.posts.filter((p) => p.tag === 'item:' + item.id);
  const ph = mine[0] && mine[0].photo;
  return html`
    <${Dialog} label=${item.name} onClose=${onClose}>
      <div class="art" style=${ph ? photoStyle(ph) : artStyle(item)}><span class="tag">${item.cat}</span></div>
      <div class="body">
        <span class="eyebrow"><${Heart} s=${14} /> ${item.brand}${!item.custom && item.by ? ' · ' + item.by : ''}</span>
        <h3>${item.name}</h3>
        <div class="price num">${inr(item.price)}</div>
        ${item.note && html`<p>${item.note}</p>`}
        ${mine.length > 1 && html`<div class="thumbs">${mine.map((p) => html`<span key=${p.id} class="thumb" style=${photoStyle(p.photo)}></span>`)}</div>`}
        <div class="rowbtns">
          ${item.custom && html`<button class="btn small" onClick=${() => { onClose(); openComposer({ tag: 'item:' + item.id }); }}><${Camera} s=${18} /> ${mine.length ? 'Another photo' : 'Add my photo'}</button>`}
          ${item.url && html`<a class="btn small ghost" href=${item.url} target="_blank" rel="noopener noreferrer">${item.host}</a>`}
          ${item.custom && html`<button class="chip small" aria-pressed=${!!item.shared} onClick=${() => api.updateItem(item.id, { shared: !item.shared })}>${item.shared ? 'Shared' : 'Just me'}</button>`}
          ${item.custom && html`<button class="btn small ghost" onClick=${async () => { if (await api.removeItem(item.id)) onClose(); }}>Remove</button>`}
        </div>
      </div>
    <//>`;
}

function AddItemForm() {
  const { st, api, toast } = useApp();
  const [f, setF] = useState({ name: '', brand: '', price: '', cat: 'Dresses', url: '', shared: false });
  const [msg, setMsg] = useState('');
  const upd = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const price = parseFloat(f.price);
    if (!f.name.trim() || !(price >= 0)) { setMsg('Add a name and a price.'); return; }
    const n = st.items.filter((i) => i.custom).length, u = f.url.trim();
    const ok = await api.addItem({ name: f.name.trim(), brand: f.brand.trim() || 'Shop', price, cat: f.cat, art: 'custom', pal: n, tone: PASTELS[n % PASTELS.length][0], note: '',
      url: /^https?:\/\//.test(u) ? u : '', host: u.replace(/^https?:\/\/(www\d?\.)?/, '').split('/')[0], shared: f.shared });
    if (ok) { setF({ name: '', brand: '', price: '', cat: f.cat, url: '', shared: f.shared }); setMsg(''); toast('Added to your haul'); }
  };
  return html`
    <div class="formcard">
      <div class="intro"><span class="eyebrow"><${Sparkle} s=${16} /> New buy</span><h2>Add it</h2></div>
      <form class="formgrid" onSubmit=${submit}>
        <div class="field"><label for="f-name">Item</label><input id="f-name" value=${f.name} onChange=${upd('name')} placeholder="Pink ballet flats" /></div>
        <div class="field"><label for="f-brand">Brand</label><input id="f-brand" value=${f.brand} onChange=${upd('brand')} placeholder="Zara" /></div>
        <div class="field"><label for="f-price">Price (₹)</label><input id="f-price" type="number" min="0" inputmode="decimal" value=${f.price} onChange=${upd('price')} placeholder="1499" /></div>
        <div class="field"><label for="f-cat">Category</label><select id="f-cat" value=${f.cat} onChange=${upd('cat')}>${CATS.map((c) => html`<option key=${c} value=${c}>${c}</option>`)}</select></div>
        <div class="field"><label for="f-url">Link (optional)</label><input id="f-url" value=${f.url} onChange=${upd('url')} placeholder="https://" /></div>
        <div class="field"><label>Who sees it</label><button type="button" class="chip" aria-pressed=${f.shared} onClick=${() => setF({ ...f, shared: !f.shared })}>${f.shared ? 'Shared with group' : 'Just me'}</button></div>
        <div class="submit-row"><button class="btn" type="submit">Add to my haul</button><span class="msg" role="status">${msg}</span></div>
      </form>
    </div>`;
}

/* =========================================================
   HAUL PAGE
   ========================================================= */
function ClosetPage() {
  const { st, profile } = useApp();
  const [scope, setScope] = useState('mine');
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState('newest');
  const [open, setOpen] = useState(null);
  const mine = useMemo(() => st.items.filter((i) => i.custom), [st.items]);
  const items = scope === 'mine' ? mine : st.items.filter((i) => !i.custom);
  const total = items.reduce((s, i) => s + i.price, 0) || 1;
  const shownTotal = useCountUp(mine.reduce((s, i) => s + i.price, 0));
  const cats = ['All'].concat(Array.from(new Set(items.map((i) => i.cat))));
  const visible = useMemo(() => {
    let v = cat === 'All' ? items.slice() : items.filter((i) => i.cat === cat);
    if (sort === 'low') v.sort((a, b) => a.price - b.price);
    if (sort === 'high') v.sort((a, b) => b.price - a.price);
    return v;
  }, [items, cat, sort]);
  const current = open && items.find((i) => i.id === open.id);
  const mini = mine.slice(0, 3);
  const rot = ['-7deg', '5deg', '-2deg'];
  return html`
    <div>
      <header class="hero wrap">
        <div class="hero-copy">
          <span class="eyebrow"><${Sparkle} s=${16} /> December 2026</span>
          <h1>${profile.gender === 'boy' ? 'Good finds,' : 'Pretty things,'} <em>picked by me.</em></h1>
          <div class="hero-actions">
            <a class="btn" href="#closet" onClick=${(e) => { e.preventDefault(); const el = document.getElementById('closet'); el && el.scrollIntoView({ behavior: 'smooth' }); }}>See the closet</a>
            <a class="btn ghost" href="#trip">Sri Lanka trip</a>
          </div>
        </div>
        <div class="collage" aria-hidden="true">
          ${mini.map((it, i) => html`
            <div key=${it.id} class=${'mini m' + i} style=${{ transform: 'rotate(' + rot[i] + ')' }}>
              <div class="swatch" style=${firstPhoto(st.posts, 'item:' + it.id) ? photoStyle(firstPhoto(st.posts, 'item:' + it.id)) : artStyle(it)}></div>
            </div>`)}
          <div class="total-card mini-total"><span class="lbl">Spent so far</span><span class="big num">${inr(shownTotal)}</span><span class="sub">${mine.length} pieces</span></div>
        </div>
      </header>
      <${Marquee} bits=${['new in', 'soft colours', 'pretty things', 'dress season', 'little treats', 'worth it']} />
      <main class="wrap">
        <section class="section" id="closet">
          <div class="section-head">
            <h2>The closet</h2>
            <div class="controls">
              ${[['mine', 'Mine'], ['group', 'Group']].map(([k, l]) => html`<button key=${k} class="chip solidchip" aria-pressed=${scope === k} onClick=${() => { setScope(k); setCat('All'); }}>${l}</button>`)}
              ${cats.map((c) => html`<button key=${c} class="chip" aria-pressed=${cat === c} onClick=${() => setCat(c)}>${c}</button>`)}
              <label class="sr" for="sort">Sort</label>
              <select id="sort" class="select" value=${sort} onChange=${(e) => setSort(e.target.value)}>
                <option value="newest">Order bought</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option>
              </select>
            </div>
          </div>
          ${visible.length ? html`<div class="grid">${visible.map((it) => html`<${Polaroid} key=${it.id} item=${it} onOpen=${setOpen} />`)}</div>` : html`<div class="empty">${scope === 'mine' ? 'Nothing here yet' : 'Nothing shared yet'}</div>`}
        </section>
        <section class="section">
          <div class="ribbon" role="img" aria-label="Spending split by item">
            ${items.map((i) => html`<div key=${i.id} title=${i.brand + ' ' + inr(i.price)} style=${{ flex: i.price + ' 1 0', background: i.tone }}></div>`)}
          </div>
          <div class="legend num">${items.map((i) => html`<span key=${i.id}><i style=${{ background: i.tone }}></i>${i.brand} ${Math.round((i.price / total) * 100)}%</span>`)}</div>
        </section>
        <section class="section" id="add"><${AddItemForm} /></section>
      </main>
      ${current && html`<${ItemModal} item=${current} onClose=${() => setOpen(null)} />`}
    </div>`;
}

/* =========================================================
   TRIP PAGE  (animated flight along a dotted route)
   ========================================================= */
const NODES = [[90, 175, 'Colombo', 'arrive'], [330, 85, 'Ella', '1 night'], [620, 175, 'Mirissa', '4 nights'], [910, 105, 'Colombo', 'fly home']];
const ROUTE_D = 'M90 175 C180 65 260 55 330 85 C420 125 520 205 620 175 C720 145 800 65 910 105';

function FlightRoute() {
  const pathRef = useRef(null), doneRef = useRef(null), planeRef = useRef(null), ctl = useRef({});
  const [active, setActive] = useState(0);
  useEffect(() => {
    const path = pathRef.current, done = doneRef.current, plane = planeRef.current;
    const total = path.getTotalLength();
    const stops = NODES.map(([x, y]) => {
      let best = 0, bd = 1e9;
      for (let i = 0; i <= 800; i++) { const p = path.getPointAtLength((i / 800) * total); const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (d < bd) { bd = d; best = (i / 800) * total; } }
      return best;
    });
    const place = (len) => {
      const a = path.getPointAtLength(len), b = path.getPointAtLength(Math.min(total, len + 2));
      const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      plane.setAttribute('transform', 'translate(' + a.x + ' ' + a.y + ') rotate(' + ang + ') scale(1.5)');
      done.setAttribute('stroke-dasharray', len + ' ' + (total + 10));
    };
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = { i: 0, phase: 'pause', t0: performance.now(), from: 0, to: 0 };
    place(stops[0]);
    ctl.current.jump = (j) => { s.i = j; s.phase = 'pause'; s.t0 = performance.now(); place(stops[j]); setActive(j); };
    if (reduce) return;
    const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
    let raf;
    const tick = (now) => {
      if (s.phase === 'pause') {
        if (now - s.t0 > 1200) {
          if (s.i >= stops.length - 1) { s.i = 0; place(stops[0]); setActive(0); s.t0 = now; }
          else { s.phase = 'fly'; s.from = stops[s.i]; s.to = stops[s.i + 1]; s.t0 = now; }
        }
      } else {
        const k = Math.min(1, (now - s.t0) / 2800);
        place(s.from + (s.to - s.from) * ease(k));
        if (k >= 1) { s.i += 1; s.phase = 'pause'; s.t0 = now; setActive(s.i); }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return html`
    <div class="routebox">
      <svg viewBox="0 0 1000 270" class="route-svg" role="img" aria-label="Route: Colombo, Ella, Mirissa, back to Colombo">
        <path ref=${pathRef} d=${ROUTE_D} class="route-dots" />
        <path ref=${doneRef} d=${ROUTE_D} class="route-done" />
        ${NODES.map(([x, y, name, sub], i) => {
          const above = i === 1 || i === 3;
          return html`
            <g key=${i} class=${'rnode' + (active === i ? ' on' : '')} tabindex="0" role="button" aria-label=${'Fly to ' + name} onClick=${() => ctl.current.jump && ctl.current.jump(i)}
               onKeyDown=${(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ctl.current.jump && ctl.current.jump(i); } }}>
              <circle cx=${x} cy=${y} r="26" fill="transparent" />
              <circle cx=${x} cy=${y} r="13" class="rdot" />
              <text x=${x} y=${above ? y - 40 : y + 48} textAnchor="middle" class="rname">${name}</text>
              <text x=${x} y=${above ? y - 18 : y + 70} textAnchor="middle" class="rsub">${sub}</text>
            </g>`;
        })}
        <g ref=${planeRef} class="rplane"><path d=${PLANE} /></g>
      </svg>
    </div>`;
}

function daysToGo() {
  const t = new Date(); const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  const d = Math.round((TRIP.start - today) / 864e5);
  if (d > 0) return { big: String(d), sub: d === 1 ? 'day to go' : 'days to go' };
  if (today <= TRIP.end) return { big: 'Day ' + (Math.round((today - TRIP.start) / 864e5) + 1), sub: 'of 8' };
  return { big: 'Home', sub: 'what a trip' };
}

function FlightCard() {
  const { st, set } = useApp();
  const f = st.flight;
  const upd = (k) => (e) => { const v = e.target.value; set((s) => ({ flight: { ...s.flight, [k]: v } })); };
  return html`
    <div class="card" style=${{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <h3 style=${{ fontSize: '28px', fontWeight: 800 }}>Flights</h3>
      <div class="formgrid">
        <div class="field"><label for="fl-air">Airline</label><input id="fl-air" value=${f.airline || ''} onChange=${upd('airline')} /></div>
        <div class="field"><label for="fl-out">Flight there</label><input id="fl-out" value=${f.out || ''} onChange=${upd('out')} /></div>
        <div class="field"><label for="fl-outd">Departs</label><input id="fl-outd" type="datetime-local" value=${f.outDate || ''} onChange=${upd('outDate')} /></div>
        <div class="field"><label for="fl-ret">Flight home</label><input id="fl-ret" value=${f.ret || ''} onChange=${upd('ret')} /></div>
        <div class="field"><label for="fl-retd">Departs</label><input id="fl-retd" type="datetime-local" value=${f.retDate || ''} onChange=${upd('retDate')} /></div>
        <div class="field"><label for="fl-cost">My airfare (₹)</label><input id="fl-cost" type="number" min="0" inputmode="decimal" value=${f.cost || ''} onChange=${upd('cost')} placeholder="0" /></div>
      </div>
    </div>`;
}

function TripPage() {
  const { st, set } = useApp();
  const cd = daysToGo();
  const pp = parseFloat(st.pp) || 0;
  return html`
    <div>
      <header class="hero sea wrap">
        <div class="hero-copy">
          <span class="eyebrow sea"><${Sparkle} s=${16} /> ${TRIP.dates} · ${PEOPLE} of us</span>
          <h1>Sri Lanka, <em>here we come.</em></h1>
          <div class="hero-actions"><a class="btn" href="#plan">Itinerary</a><a class="btn ghost" href="#stays">Stays</a></div>
        </div>
        <div class="arches">
          ${PLACES.map(([id, name, kind], i) => html`<div key=${id} class=${'arch a' + i}><${Cover} tag=${'place:' + id} kind=${kind} label=${name} ratio="3/4" radius="999px 999px 26px 26px" /></div>`)}
          <div class="total-card mini-total sea-total"><span class="lbl">Sri Lanka</span><span class="big num">${cd.big}</span><span class="sub">${cd.sub}</span></div>
        </div>
      </header>
      <${Marquee} bits=${['colombo', 'ella', 'mirissa', 'nine arch bridge', 'whale watching', 'galle fort', 'tea country']} />
      <main class="wrap">
        <section class="section">
          <div class="section-head"><h2>The route</h2><span class="note">Tap a stop to fly there</span></div>
          <${FlightRoute} />
        </section>
        <section class="section">
          <div class="price-banner">
            <div><span>Per person</span><b class="num">${inr(pp)}</b></div>
            <div><span>For ${PEOPLE}</span><b class="num">${inr(pp * PEOPLE)}</b></div>
            <div><span>Vehicle</span><b>10-seater</b></div>
          </div>
        </section>
        <section class="section"><${FlightCard} /></section>
        <section class="section">
          <div class="section-head"><h2>To do</h2></div>
          <div class="acts">
            ${TODO.map(([id, label]) => html`
              <label key=${id} class="act"><input type="checkbox" checked=${!!st.todo[id]} onChange=${(e) => { const v = e.target.checked; set((s) => ({ todo: { ...s.todo, [id]: v } })); }} /><b>${label}</b></label>`)}
          </div>
        </section>
      </main>
    </div>`;
}

/* =========================================================
   ITINERARY PAGE  (dotted timeline, plane follows your scroll)
   ========================================================= */
function PlanPage() {
  const { st, set } = useApp();
  const wrapRef = useRef(null), planeRef = useRef(null), fillRef = useRef(null);
  useEffect(() => {
    const upd = () => {
      const el = wrapRef.current; if (!el || !planeRef.current) return;
      const r = el.getBoundingClientRect();
      const usable = Math.max(1, r.height - 56);
      const p = Math.max(0, Math.min(1, (window.innerHeight * 0.45 - r.top - 28) / usable));
      const y = 28 + p * usable;
      planeRef.current.style.transform = 'translate(-50%, ' + y + 'px)';
      fillRef.current.style.height = Math.max(0, y - 28) + 'px';
    };
    upd();
    window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd);
    return () => { window.removeEventListener('scroll', upd); window.removeEventListener('resize', upd); };
  }, []);
  const doneCount = DAYS.filter((d) => st.done[d.n]).length;
  return html`
    <div class="wrap">
      <div class="pagehead">
        <span class="eyebrow sea"><${Sparkle} s=${16} /> ${doneCount} of 8 days done</span>
        <h1>The <em>itinerary</em></h1>
      </div>
      <section class="section">
        <div class="vt" ref=${wrapRef}>
          <div class="vline"></div><div class="vfill" ref=${fillRef}></div>
          <div class="vplane" ref=${planeRef}><${PlaneIcon} s=${34} /></div>
          ${DAYS.map((d) => html`
            <article key=${d.n} class=${'vday' + (st.done[d.n] ? ' done' : '')}>
              <div class="vnode num">${st.done[d.n] ? html`<${Tick} />` : d.n}</div>
              <div class="vcard">
                <${Cover} tag=${'day:' + d.n} kind=${d.kind} ratio="4/3" radius="20px" />
                <div class="vtext">
                  <span class="vdate">${d.date} · ${d.place}</span>
                  <h3>${d.title}</h3>
                  <p>${d.line}</p>
                  <button class="chip small" aria-pressed=${!!st.done[d.n]} onClick=${() => set((s) => ({ done: { ...s.done, [d.n]: !s.done[d.n] } }))}>${st.done[d.n] ? 'Been there' : 'Mark as done'}</button>
                </div>
              </div>
            </article>`)}
        </div>
      </section>
    </div>`;
}

/* =========================================================
   STAYS PAGE
   ========================================================= */
function StaysPage() {
  return html`
    <div class="wrap">
      <div class="pagehead"><span class="eyebrow sea"><${Sparkle} s=${16} /> 7 nights</span><h1>The <em>stays</em></h1></div>
      <section class="section">
        <div class="stays">
          ${STAYS.map((s) => html`
            <article key=${s.id} class="stay">
              <${Cover} tag=${'stay:' + s.id} kind=${s.kind} ratio="5/4" radius="0px" />
              <div class="stay-info">
                <span class="when num">${s.dates} · ${s.nights} ${s.nights > 1 ? 'nights' : 'night'}</span>
                <h3>${s.name}</h3>
                <div class="chips"><span class="tag">${s.city}</span><span class="tag">${s.rooms}</span><span class="tag">${s.meals}</span></div>
              </div>
            </article>`)}
        </div>
      </section>
    </div>`;
}

/* =========================================================
   BUDGET PAGE
   ========================================================= */
function BudgetPage() {
  const { st, set, api, toast } = useApp();
  const [f, setF] = useState({ label: '', amount: '', cat: 'Food', date: new Date().toISOString().slice(0, 10) });
  const [msg, setMsg] = useState('');
  const upd = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const rate = parseFloat(st.rate) || 0;
  const pp = parseFloat(st.pp) || 0;
  const flight = parseFloat(st.flight.cost) || 0;
  const actInr = ACTIVITIES.filter(([n]) => st.acts[n]).reduce((s, a) => s + a[1], 0) * rate;
  const expTotal = st.expenses.reduce((s, e) => s + e.amount, 0);
  const total = pp + flight + actInr + expTotal;
  const segs = [{ label: 'Package', v: pp, c: '#0A9A93' }, { label: 'Flights', v: flight, c: '#8FB8E8' }, { label: 'Activities', v: actInr, c: '#FFC857' }]
    .concat(EXP_CATS.map(([c, col]) => ({ label: c, v: st.expenses.filter((e) => e.cat === c).reduce((s, e) => s + e.amount, 0), c: col })))
    .filter((x) => x.v > 0);
  const submit = async (e) => {
    e.preventDefault();
    const amount = parseFloat(f.amount);
    if (!f.label.trim() || !(amount >= 0)) { setMsg('Add what it was and the amount.'); return; }
    if (await api.addExpense({ label: f.label.trim(), amount, cat: f.cat, date: f.date })) { setF({ ...f, label: '', amount: '' }); setMsg(''); toast('Expense added'); }
  };
  return html`
    <div class="wrap">
      <div class="pagehead"><span class="eyebrow sea"><${Sparkle} s=${16} /> My share</span><h1>Trip <em>budget</em></h1></div>
      <section class="section">
        <div class="stats">
          <div class="stat e"><b class="num">${inr(pp)}</b><span>Package</span></div>
          <div class="stat c"><b class="num">${inr(flight)}</b><span>Flights</span></div>
          <div class="stat b"><b class="num">${inr(actInr)}</b><span>Activities</span></div>
          <div class="stat d"><b class="num">${inr(expTotal)}</b><span>Spent</span></div>
          <div class="stat a"><b class="num">${inr(total)}</b><span>Total</span></div>
        </div>
        <div class="ribbon" role="img" aria-label="Trip spending split">${segs.map((x) => html`<div key=${x.label} title=${x.label + ' ' + inr(x.v)} style=${{ flex: x.v + ' 1 0', background: x.c }}></div>`)}</div>
        <div class="legend num">${segs.map((x) => html`<span key=${x.label}><i style=${{ background: x.c }}></i>${x.label} ${inr(x.v)}</span>`)}</div>
        <div class="formgrid" style=${{ maxWidth: '520px' }}>
          <div class="field"><label for="pp">Package per person (₹)</label><input id="pp" type="number" min="0" value=${st.pp} onChange=${(e) => { const v = e.target.value; set(() => ({ pp: v })); }} /></div>
          <div class="field"><label for="rate">₹ per US$1</label><input id="rate" type="number" min="0" step="0.01" value=${st.rate} onChange=${(e) => { const v = e.target.value; set(() => ({ rate: v })); }} /></div>
        </div>
        <p class="note">The package quote was for 9 people. Update the price once the quote for ${PEOPLE} is confirmed.</p>
      </section>
      <section class="section">
        <div class="section-head"><h2>Activities</h2><span class="note">US$ per person</span></div>
        <div class="acts">
          ${ACTIVITIES.map(([n, usd]) => html`
            <label key=${n} class="act"><input type="checkbox" checked=${!!st.acts[n]} onChange=${(e) => { const v = e.target.checked; set((s) => ({ acts: { ...s.acts, [n]: v } })); }} /><b>${n}</b><span class="num">$${usd}</span></label>`)}
        </div>
      </section>
      <section class="section">
        <div class="formcard" style=${{ boxShadow: '10px 10px 0 var(--sea-soft)' }}>
          <div class="intro"><span class="eyebrow sea"><${Sparkle} s=${16} /> Spending</span><h2>Log it</h2></div>
          <form class="formgrid" onSubmit=${submit}>
            <div class="field" style=${{ gridColumn: '1 / -1' }}><label for="x-label">What was it</label><input id="x-label" value=${f.label} onChange=${upd('label')} placeholder="Dinner in Galle" /></div>
            <div class="field"><label for="x-amt">Amount (₹)</label><input id="x-amt" type="number" min="0" inputmode="decimal" value=${f.amount} onChange=${upd('amount')} placeholder="1200" /></div>
            <div class="field"><label for="x-cat">Category</label><select id="x-cat" value=${f.cat} onChange=${upd('cat')}>${EXP_CATS.map(([c]) => html`<option key=${c} value=${c}>${c}</option>`)}</select></div>
            <div class="field"><label for="x-date">Date</label><input id="x-date" type="date" value=${f.date} onChange=${upd('date')} /></div>
            <div class="submit-row"><button class="btn" type="submit">Add expense</button><span class="msg" role="status">${msg}</span></div>
          </form>
        </div>
        ${st.expenses.length ? html`<div class="explist">${st.expenses.map((e) => html`
          <div key=${e.id} class="exp"><span class="dot" style=${{ background: catColor(e.cat) }}></span>
            <div class="what"><b>${e.label}</b><small>${e.cat} · ${e.date}</small></div>
            <b class="amt num">${inr(e.amount)}</b>
            <button class="iconbtn" aria-label=${'Delete ' + e.label} onClick=${() => api.removeExpense(e.id)}><${Trash} /></button></div>`)}</div>`
          : html`<div class="empty">No expenses yet</div>`}
      </section>
    </div>`;
}

/* =========================================================
   POSTS PAGE
   ========================================================= */
function PostsPage() {
  const { st, api, openComposer } = useApp();
  const [scope, setScope] = useState('mine');
  const fmt = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const list = st.posts.filter((p) => (scope === 'mine') === p.mine);
  return html`
    <div class="wrap">
      <div class="pagehead">
        <span class="eyebrow"><${Camera} s=${16} /> Photo diary</span>
        <h1>The <em style=${{ color: 'var(--pink)' }}>posts</em></h1>
        <div class="hero-actions" style=${{ marginTop: '8px' }}>
          <button class="btn" onClick=${() => openComposer({})}><${Camera} s=${18} /> New post</button>
          ${[['mine', 'Mine'], ['group', 'Group']].map(([k, l]) => html`<button key=${k} class="chip solidchip" aria-pressed=${scope === k} onClick=${() => setScope(k)}>${l}</button>`)}
        </div>
      </div>
      <section class="section">
        ${list.length ? html`<div class="feed">${list.map((p) => html`
          <article key=${p.id} class="post"><span class="tape"></span>
            <img src=${p.photo} alt=${p.caption || 'Diary photo'} />
            ${p.caption && html`<div class="cap">${p.caption}</div>`}
            <div class="meta"><span class="tag">${p.mine ? tagLabel(st.items, p.tag) : p.by}</span><span>${fmt(p.at)}</span>
              ${p.mine && html`<button class="chip small" aria-pressed=${!!p.shared} onClick=${() => api.updatePost(p.id, { shared: !p.shared })}>${p.shared ? 'Shared' : 'Just me'}</button>
              <button class="iconbtn" aria-label="Delete post" onClick=${() => api.removePost(p)}><${Trash} /></button>`}</div>
          </article>`)}</div>`
          : html`<div class="empty">${scope === 'mine' ? 'No posts yet. Tap Post to add your first photo.' : 'Nothing shared yet'}</div>`}
      </section>
    </div>`;
}

/* =========================================================
   CREW PAGE  (members, invite link, my profile)
   ========================================================= */
function CrewPage() {
  const { api, toast, uid, profile, group, crew } = useApp();
  const [name, setName] = useState(profile.name);
  const link = location.origin + location.pathname + '?join=' + group.invite_code;
  const copy = async () => {
    try { if (navigator.share) await navigator.share({ title: 'Join our trip', url: link }); else { await navigator.clipboard.writeText(link); toast('Link copied'); } }
    catch (e) { /* cancelled */ }
  };
  const gender = async (g) => { localStorage.setItem('hd-gender', g); document.documentElement.dataset.gender = g; await api.saveProfile({ gender: g }); };
  return html`
    <div class="wrap">
      <div class="pagehead"><span class="eyebrow sea"><${Sparkle} s=${16} /> ${crew.length} of ${group.max_members}</span><h1>The <em>crew</em></h1></div>
      <section class="section">
        <div class="crew">${crew.map((m) => html`
          <div key=${m.user_id} class=${'member ' + ((m.profile && m.profile.gender) || 'girl')}>
            <span class="avatar">${((m.profile && m.profile.name) || '?').slice(0, 1).toUpperCase()}</span>
            <b>${(m.profile && m.profile.name) || 'Friend'}</b>${m.role === 'owner' && html`<span class="tag">Organiser</span>`}
          </div>`)}</div>
        <div class="card invite">
          <h3>Invite link</h3>
          <input class="linkbox" readonly value=${link} onFocus=${(e) => e.target.select()} aria-label="Invite link" />
          <button class="btn small" onClick=${copy}>Share link</button>
        </div>
      </section>
      <section class="section">
        <div class="card" style=${{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h3 style=${{ fontSize: '28px', fontWeight: 800 }}>Me</h3>
          <div class="formgrid">
            <div class="field"><label for="me-name">Name</label><input id="me-name" value=${name} onChange=${(e) => setName(e.target.value)} /></div>
            <div class="field"><label>Theme</label><div class="rowbtns">${[['girl', 'Girl'], ['boy', 'Boy']].map(([g, l]) => html`<button key=${g} class="chip" aria-pressed=${profile.gender === g} onClick=${() => gender(g)}>${l}</button>`)}</div></div>
          </div>
          <div class="rowbtns"><button class="btn small" onClick=${async () => { if (name.trim() && await api.saveProfile({ name: name.trim() })) toast('Saved'); }}>Save</button>
            <button class="btn small ghost" onClick=${api.signOut}>Log out</button></div>
        </div>
      </section>
    </div>`;
}

/* =========================================================
   BACKEND + APP  (Supabase)
   ========================================================= */
async function fetchAll(uid) {
  const q = (t) => sb.from(t).select('*');
  const [pr, gr, mm, us] = await Promise.all([q('profiles'), q('groups'), q('members'), sb.from('user_state').select('data').maybeSingle()]);
  const profiles = pr.data || [], group = (gr.data || [])[0] || null;
  const out = { profiles, group, members: mm.data || [], state: (us.data && us.data.data) || {}, items: [], posts: [], expenses: [] };
  const bad = [pr, gr, mm, us].map((x) => x.error).find(Boolean);
  if (bad) { out.err = bad.message; console.error(bad); }
  if (!group) return out;
  const nameOf = (id) => ((profiles.find((p) => p.id === id) || {}).name || '');
  const [it, po, ex] = await Promise.all([q('items').order('created_at'), q('posts').order('created_at', { ascending: false }).limit(200), q('expenses').order('created_at', { ascending: false })]);
  const paths = (po.data || []).map((p) => p.photo_path), urls = {};
  if (paths.length) { const s = await sb.storage.from('photos').createSignedUrls(paths, 3600); (s.data || []).forEach((x) => { if (x.signedUrl) urls[x.path] = x.signedUrl; }); }
  out.items = (it.data || []).map((r) => ({ ...r, price: +r.price, url: r.url || '', host: r.host || '', note: r.note || '', custom: r.owner === uid, by: nameOf(r.owner) }));
  out.posts = (po.data || []).filter((p) => urls[p.photo_path]).map((r) => ({ ...r, photo: urls[r.photo_path], mine: r.owner === uid, at: r.created_at, by: nameOf(r.owner) }));
  out.expenses = (ex.data || []).map((r) => ({ ...r, amount: +r.amount }));
  return out;
}

function SetupPage() {
  return html`<div class="auth wrap"><div class="formcard authcard"><div class="intro"><span class="eyebrow"><${Sparkle} s=${16} /> Almost there</span><h2>Add your keys</h2>
    <p>Open <b>config.js</b> and paste your Supabase URL and anon key. Steps are in the README.</p></div></div></div>`;
}

function AuthPage() {
  const [mode, setMode] = useState(INVITE ? 'up' : 'in');
  const [f, setF] = useState({ name: '', gender: localStorage.getItem('hd-gender') || 'girl', email: '', pw: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [trip, setTrip] = useState('');
  useEffect(() => { if (INVITE) sb.rpc('invite_info', { p_code: INVITE }).then((r) => r.data && setTrip(r.data)); }, []);
  const upd = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pick = (g) => { setF({ ...f, gender: g }); localStorage.setItem('hd-gender', g); document.documentElement.dataset.gender = g; };
  const submit = async (e) => {
    e.preventDefault(); setMsg('');
    if (mode === 'up' && !f.name.trim()) { setMsg('Add your name.'); return; }
    setBusy(true);
    const email = f.email.trim();
    const r = mode === 'in' ? await sb.auth.signInWithPassword({ email, password: f.pw })
      : await sb.auth.signUp({ email, password: f.pw, options: { data: { name: f.name.trim(), gender: f.gender } } });
    setBusy(false);
    if (r.error) setMsg(r.error.message);
    else if (!r.data.session) setMsg('Check your email to confirm, then log in.');
  };
  return html`
    <div class="auth wrap">
      <div class="formcard authcard">
        <div class="intro">
          <span class="eyebrow"><${Heart} s=${16} /> haul diary</span>
          <h2>${mode === 'in' ? 'Welcome back' : 'Join in'}</h2>
          ${INVITE && html`<span class="tag">${trip ? "You're invited: " + trip : "You're invited"}</span>`}
        </div>
        <form class="formgrid" onSubmit=${submit}>
          ${mode === 'up' && html`
            <div class="field" style=${{ gridColumn: '1 / -1' }}><label for="a-name">Name</label><input id="a-name" autocomplete="name" value=${f.name} onChange=${upd('name')} /></div>
            <div class="field" style=${{ gridColumn: '1 / -1' }}><label>I am</label><div class="rowbtns">${[['girl', 'Girl'], ['boy', 'Boy']].map(([g, l]) => html`<button type="button" key=${g} class="chip" aria-pressed=${f.gender === g} onClick=${() => pick(g)}>${l}</button>`)}</div></div>`}
          <div class="field" style=${{ gridColumn: '1 / -1' }}><label for="a-email">Email</label><input id="a-email" type="email" autocomplete="email" value=${f.email} onChange=${upd('email')} /></div>
          <div class="field" style=${{ gridColumn: '1 / -1' }}><label for="a-pw">Password</label><input id="a-pw" type="password" minlength="6" autocomplete=${mode === 'in' ? 'current-password' : 'new-password'} value=${f.pw} onChange=${upd('pw')} /></div>
          <div class="submit-row"><button class="btn" type="submit" disabled=${busy}>${mode === 'in' ? 'Log in' : 'Create account'}</button><span class="msg" role="status">${msg}</span></div>
          <div class="submit-row"><button type="button" class="chip" onClick=${() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg(''); }}>${mode === 'in' ? 'New here? Join' : 'Have an account? Log in'}</button></div>
        </form>
      </div>
    </div>`;
}

function NoGroup({ api, toast }) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('Sri Lanka 2026');
  return html`
    <div class="auth wrap">
      <div class="formcard authcard">
        <div class="intro"><span class="eyebrow"><${Sparkle} s=${16} /> One step left</span><h2>Need an invite</h2></div>
        <div class="formgrid">
          <div class="field" style=${{ gridColumn: '1 / -1' }}><label for="g-code">Invite link</label><input id="g-code" value=${code} onChange=${(e) => setCode(e.target.value)} placeholder="Paste the link you got" /></div>
          <div class="submit-row"><button class="btn" onClick=${() => { const c = (code.match(/join=([a-z0-9]+)/i) || [0, code.trim()])[1]; if (c) api.joinGroup(c); }}>Join</button></div>
          <div class="field" style=${{ gridColumn: '1 / -1' }}><label for="g-name">Organiser? Name the group</label><input id="g-name" value=${name} onChange=${(e) => setName(e.target.value)} /></div>
          <div class="submit-row"><button class="btn ghost" onClick=${() => name.trim() && api.createGroup(name.trim())}>Create group</button><button class="chip" onClick=${api.signOut}>Log out</button></div>
        </div>
      </div>
    </div>`;
}

function Signed({ user }) {
  const route = useRoute();
  const uid = user.id;
  const [d, setD] = useState(null);
  const [pst, setPst] = useState(DEFAULTS);
  const [composer, setComposer] = useState(null);
  const [msg, setMsg] = useState('');
  const timer = useRef(null), saveT = useRef(null), ready = useRef(false);
  const toast = (t) => { setMsg(t); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(''), 7000); };
  const set = (fn) => setPst((prev) => ({ ...prev, ...fn(prev) }));
  const load = async () => {
    let r = await fetchAll(uid);
    if (r.err) toast('Read error: ' + r.err);
    else if (!r.group && !localStorage.getItem('hd-invite')) toast('Signed in as ' + (user.email || '') + ' - no group found for this account');
    const code = localStorage.getItem('hd-invite');
    if (!r.group && code) {
      localStorage.removeItem('hd-invite');
      const j = await sb.rpc('join_group', { p_code: code });
      if (j.error) toast(j.error.message); else r = await fetchAll(uid);
    }
    setD(r);
    if (!ready.current) { setPst({ ...DEFAULTS, ...r.state }); ready.current = true; }
    return r;
  };
  useEffect(() => {
    load();
    const f = () => { if (document.visibilityState === 'visible') load(); };
    document.addEventListener('visibilitychange', f);
    const t = setInterval(load, 45 * 60 * 1000);
    return () => { document.removeEventListener('visibilitychange', f); clearInterval(t); };
  }, []);
  useEffect(() => {
    if (!ready.current) return;
    clearTimeout(saveT.current);
    saveT.current = setTimeout(() => sb.from('user_state').upsert({ user_id: uid, data: pst, updated_at: new Date().toISOString() }), 700);
  }, [pst]);
  const profile = (d && d.profiles.find((p) => p.id === uid)) || { name: '', gender: localStorage.getItem('hd-gender') || 'girl' };
  useEffect(() => { document.documentElement.dataset.gender = profile.gender; localStorage.setItem('hd-gender', profile.gender); }, [profile.gender]);

  const fail = (e) => { console.error(e); toast(e.message || 'Something went wrong'); return false; };
  const run = async (p) => { const r = await p; if (r.error) return fail(r.error); await load(); return true; };
  const api = {
    addItem: (it) => run(sb.from('items').insert({ ...it, owner: uid, group_id: d.group.id })),
    updateItem: (id, patch) => run(sb.from('items').update(patch).eq('id', id)),
    removeItem: (id) => run(sb.from('items').delete().eq('id', id)),
    addExpense: (x) => run(sb.from('expenses').insert({ ...x, owner: uid })),
    removeExpense: (id) => run(sb.from('expenses').delete().eq('id', id)),
    updatePost: (id, patch) => run(sb.from('posts').update(patch).eq('id', id)),
    removePost: async (p) => { await sb.storage.from('photos').remove([p.photo_path]); return run(sb.from('posts').delete().eq('id', p.id)); },
    addPost: async ({ photo, caption, tag, shared }) => {
      const blob = await (await fetch(photo)).blob();
      const path = uid + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
      const up = await sb.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg' });
      if (up.error) return fail(up.error);
      return run(sb.from('posts').insert({ owner: uid, group_id: d.group.id, photo_path: path, caption, tag, shared }));
    },
    saveProfile: (patch) => run(sb.from('profiles').update(patch).eq('id', uid)),
    createGroup: async (name) => {
      try {
        toast('Creating...');
        const r = await sb.rpc('create_group', { p_name: name });
        if (r.error) return fail(r.error);
        const g = Array.isArray(r.data) ? r.data[0] : r.data;
        if (!g || !g.id) return fail({ message: 'Group made, but no id came back.' });
        const s = await sb.from('items').insert(SEED_ITEMS.map(({ id, ...x }) => ({ ...x, pal: 0, owner: uid, group_id: g.id, shared: false })));
        if (s.error) console.error(s.error);
        const after = await load();
        if (!after.group) return fail({ message: 'Group made but cannot be read. Re-run supabase.sql.' });
        toast('Group ready!');
        return true;
      } catch (e) { return fail(e); }
    },
    joinGroup: async (code) => { const r = await sb.rpc('join_group', { p_code: code }); if (r.error) return fail(r.error); await load(); return true; },
    signOut: () => sb.auth.signOut(),
  };

  if (!d) return html`<div class="auth wrap"><div class="empty">Loading…</div></div>`;
  if (!d.group) return html`<div><${NoGroup} api=${api} toast=${toast} />${msg && html`<div class="toast" role="status">${msg}</div>`}</div>`;
  const crew = d.members.map((m) => ({ ...m, profile: d.profiles.find((p) => p.id === m.user_id) }));
  const ctx = { st: { ...pst, items: d.items, posts: d.posts, expenses: d.expenses }, set, api, toast, uid, profile, group: d.group, crew, openComposer: (o) => setComposer(o || {}) };
  const Page = { closet: ClosetPage, trip: TripPage, plan: PlanPage, stays: StaysPage, budget: BudgetPage, posts: PostsPage, people: CrewPage }[route];
  return html`
    <${Ctx.Provider} value=${ctx}>
      <div>
        <${Nav} route=${route} />
        <${Page} />
        <${Footer} />
        ${composer && html`<${Composer} defaultTag=${composer.tag} onClose=${() => setComposer(null)} />`}
        ${msg && html`<div class="toast" role="status">${msg}</div>`}
      </div>
    <//>`;
}

function useRoute() {
  const get = () => { const h = (location.hash || '').replace('#', ''); return ROUTES.some((r) => r[0] === h) ? h : 'closet'; };
  const [r, setR] = useState(get);
  useEffect(() => {
    const f = () => { setR(get()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return r;
}

function App() {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then((r) => setSession(r.data.session));
    const l = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => l.data.subscription.unsubscribe();
  }, []);
  if (!sb) return html`<${SetupPage} />`;
  if (session === undefined) return html`<div class="auth wrap"><div class="empty">Loading…</div></div>`;
  if (!session) return html`<${AuthPage} />`;
  return html`<${Signed} key=${session.user.id} user=${session.user} />`;
}

ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
