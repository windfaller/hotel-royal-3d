import * as THREE from 'three';
import './styles/main.css';
import { CONCEPTS, HOTELS, EXTRA_PROPERTIES, HOTEL_IMAGES, UI_COPY } from './data/hotels.js';
import { createScene01Topo } from './scenes/scene01Topo.js';
import { createScene02Ink } from './scenes/scene02Ink.js';
import { createScene03Diorama } from './scenes/scene03Diorama.js';
import { createScene04Corridor } from './scenes/scene04Corridor.js';
import { createScene05Papercut } from './scenes/scene05Papercut.js';
import { createScene06Particles } from './scenes/scene06Particles.js';

const SCENE_FACTORIES = {
  topo: createScene01Topo,
  ink: createScene02Ink,
  diorama: createScene03Diorama,
  corridor: createScene04Corridor,
  papercut: createScene05Papercut,
  particles: createScene06Particles,
};

const INK_MOOD_DATA = [
  {
    hotelId: 'chiaohsi',
    zh: {
      title: '以水墨為引，探尋大地與心靈的溫柔對話',
      desc: '滑動水面泛起微光漣漪，體驗老爺酒店集團深植台灣土地的款待溫度與五峰旗美人湯。',
      label: '礁溪老爺酒店・五峰旗美人湯',
    },
    en: {
      title: 'Guided by Ink & Mist, Meet Thermal Serenity',
      desc: 'Glide across the mineral waters to stir golden ripples and feel our signature Taiwanese-Japanese warmth.',
      label: 'Hotel Royal Chiaohsi • Outdoor Thermal Bath',
    },
  },
  {
    hotelId: 'beitou',
    zh: {
      title: '旅居白磺靜謐，在木質格柵間安頓身心',
      desc: '大屯山系純粹白磺泉引入私密客房，晨曦穿透檜木窗格，讓呼吸與時光同步放慢。',
      label: '北投老爺酒店・景緻白磺溫泉套房',
    },
    en: {
      title: 'Dwell in Stillness Framed by Hinoki Louvers',
      desc: 'Volcanic white-sulfur thermal springs drawn privately into every serene wellness suite in Beitou.',
      label: 'Hotel Royal Beitou • Hinoki Thermal Suite',
    },
  },
  {
    hotelId: 'taipei',
    zh: {
      title: '中山林蔭旬味，傳承近半世紀的待客席次',
      desc: '自 1984 年以「家」為初心，融合大倉日航細膩款待、明宮粵饌與午後茶香。',
      label: '台北老爺酒店・中山北路經典沙龍',
    },
    en: {
      title: 'Seasonal Gastronomy Along Zhongshan Boulevard',
      desc: 'Four decades of heartfelt omotenashi hospitality, afternoon tea salons, and acclaimed culinary craft.',
      label: 'Hotel Royal-Nikko Taipei • Heritage Lounge',
    },
  },
  {
    hotelId: 'chihpin',
    zh: {
      title: '縱谷森林星月，與山風泉霧共度療癒夜色',
      desc: '隱身知本溪谷熱帶綠林，夜幕降臨時泡入星月風呂，傾聽東台灣最純淨的蟲鳴泉聲。',
      label: '知本老爺酒店・熱帶山谷星月風呂',
    },
    en: {
      title: 'Starlight Thermal Pools in Taitung’s Lush Valley',
      desc: 'Surrounded by tropical palms and misty eastern mountains, reconnect with nature under starry skies.',
      label: 'Hotel Royal Chihpin • Forest Valley Pool',
    },
  },
];

const PAPERCUT_CHAPTERS = [
  {
    hotelId: 'chiaohsi',
    zh: {
      tag: 'PHOTO 01 • 單張實景照片 3D 空間重建',
      body: '由單張礁溪老爺套房實景照片透過深度圖即時反投影至 3D 空間。拖曳環視或滾輪步入，感受原石湯池、榻榻米與窗外蘭陽山嵐的立體景深。',
    },
    en: {
      tag: 'PHOTO 01 • SINGLE-IMAGE 3D RECONSTRUCTION',
      body: 'Reconstructed in real time from a single suite photograph using perspective ray-projected 3D depth. Drag to orbit or scroll to step inside.',
    },
  },
  {
    hotelId: 'taichung',
    zh: {
      tag: 'PHOTO 02 • 單張實景照片 3D 空間重建',
      body: '將台中大毅老爺行旅星光套房轉化為可探索的立體空間：前景扶手椅、雕塑藝廊與遠景斜角天窗夜色自然呈現真實 3D 透視視差。',
    },
    en: {
      tag: 'PHOTO 02 • SINGLE-IMAGE 3D RECONSTRUCTION',
      body: 'Step into The Place Taichung penthouse: foreground oak armchair, mid-ground sculptural art, and twilight skylight skyline separate in true 3D.',
    },
  },
  {
    hotelId: 'palau',
    zh: {
      tag: 'PHOTO 03 • 單張實景照片 3D 空間重建',
      body: '單張帛琉老爺海濱別墅實景照片化為沉浸 3D 空間：藤編躺椅與紗幔四柱床浮現於前景，三面落地玻璃外的翡翠潟湖隨視角流動。',
    },
    en: {
      tag: 'PHOTO 03 • SINGLE-IMAGE 3D RECONSTRUCTION',
      body: 'A single Palau villa photograph transformed into navigable 3D depth — canopy bed and rattan lounge floating in front of turquoise Rock Islands.',
    },
  },
];

const TOD_META = {
  dawn: { angle: 0, hotelId: 'chiaohsi', zh: '晨曦', en: 'Dawn', zhRec: '晨曦推薦 • 礁溪老爺酒店', enRec: 'Dawn Pick • Hotel Royal Chiaohsi' },
  noon: { angle: 90, hotelId: 'beitou', zh: '午後', en: 'Noon', zhRec: '午後推薦 • 北投老爺酒店', enRec: 'Noon Pick • Hotel Royal Beitou' },
  dusk: { angle: 180, hotelId: 'chihpin', zh: '暮色', en: 'Dusk', zhRec: '暮色推薦 • 知本老爺酒店', enRec: 'Dusk Pick • Hotel Royal Chihpin' },
  starlight: { angle: 270, hotelId: 'palau', zh: '星空', en: 'Starlight', zhRec: '星空推薦 • 帛琉老爺酒店', enRec: 'Starlight Pick • Palau Royal Resort' },
};

// === APP STATE ===
const state = {
  conceptIdx: 0,
  lang: 'zh',
  motionPaused: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  selectedHotel: HOTELS[0],
  dioramaLighting: 'day',
  dioramaSpot: null,
  inkMood: 0,
  papercutChapter: 0,
  timeOfDay: 'dusk',
  drawerBrand: 'all',
  corridorHotel: [...HOTELS].sort((a, b) => a.year - b.year)[0],
};

// === WEBGL RENDERER SETUP ===
const stageEl = document.getElementById('webgl-stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(stageEl.clientWidth, stageEl.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
stageEl.appendChild(renderer.domElement);

let activeSceneCtrl = null;

// === BUILD BOTTOM 6-CONCEPT DOCK ===
const dockItemsEl = document.getElementById('dock-items');
function renderDock() {
  dockItemsEl.innerHTML = '';
  CONCEPTS.forEach((c, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.className = `dock-btn${idx === state.conceptIdx ? ' is-active' : ''}`;
    btn.setAttribute('aria-selected', String(idx === state.conceptIdx));
    btn.dataset.conceptIdx = String(idx);
    btn.innerHTML = `<span class="dock-num">${c.num}</span><span>${c[state.lang].short}</span>`;
    btn.addEventListener('click', () => switchConcept(idx));
    dockItemsEl.appendChild(btn);
  });
}

// === BUILD CORRIDOR TIMELINE ===
const sortedHotels = [...HOTELS].sort((a, b) => a.year - b.year);
const timelineEl = document.getElementById('corridor-timeline');
function renderTimeline(activeIdx = 0) {
  timelineEl.innerHTML = '';
  sortedHotels.forEach((h, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `timeline-year-btn${idx === activeIdx ? ' is-active' : ''}`;
    btn.textContent = String(h.year);
    btn.addEventListener('click', () => {
      activeSceneCtrl?.setSubState('corridorGoTo', idx);
    });
    timelineEl.appendChild(btn);
  });
}

// === UPDATE CONCEPT 01 CARD ===
function updateTopoCard(hotel) {
  state.selectedHotel = hotel;
  const copy = hotel[state.lang];
  document.getElementById('topo-img').src = hotel.image;
  document.getElementById('topo-img').alt = copy.name;
  document.getElementById('topo-badge').textContent = `${hotel.brandZh} • ${hotel.brand}`;
  document.getElementById('topo-region').textContent = copy.region;
  document.getElementById('topo-name').textContent = copy.name;
  document.getElementById('topo-en').textContent = copy.enName;
  document.getElementById('topo-tagline').textContent = copy.tagline;
  document.getElementById('topo-price').textContent = `NT$ ${hotel.price.toLocaleString()}`;
}

// === UPDATE CONCEPT 02 INK VIGNETTE ===
function updateInkMoodUI(idx) {
  state.inkMood = idx;
  const item = INK_MOOD_DATA[idx] || INK_MOOD_DATA[0];
  const hotel = HOTELS.find((h) => h.id === item.hotelId) || HOTELS[0];
  state.selectedHotel = hotel;
  document.getElementById('ink-title').textContent = item[state.lang].title;
  document.getElementById('ink-desc').textContent = item[state.lang].desc;
  document.getElementById('ink-vignette-img').src = hotel.image;
  document.getElementById('ink-vignette-img').alt = hotel[state.lang].name;
  document.getElementById('ink-vignette-label').textContent = item[state.lang].label;
  document.querySelectorAll('.ink-tab').forEach((b) => {
    b.classList.toggle('is-active', Number(b.dataset.inkMood) === idx);
  });
}

// === UPDATE CONCEPT 03 DIORAMA CARD ===
function updateDioramaSpotUI(spot) {
  if (!spot) return;
  state.dioramaSpot = spot;
  document.getElementById('diorama-spot-tag').textContent = spot[state.lang].tag;
  document.getElementById('diorama-spot-title').textContent = spot[state.lang].title;
  document.getElementById('diorama-spot-desc').textContent = spot[state.lang].desc;
  document.querySelectorAll('.spot-chip').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.spot === spot.id);
  });
}

// === UPDATE CONCEPT 04 CORRIDOR CAPTION ===
function updateCorridorUI(index, total, hotel) {
  state.corridorHotel = hotel;
  state.selectedHotel = hotel;
  document.getElementById('corridor-counter').textContent = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  document.getElementById('corridor-hotel-name').textContent = hotel[state.lang].name;
  document.getElementById('corridor-hotel-meta').textContent = `${hotel.year} • ${hotel[state.lang].region}`;
  renderTimeline(index);
}

// === UPDATE CONCEPT 05 PAPERCUT NOTE ===
function updatePapercutUI(chIdx) {
  state.papercutChapter = chIdx;
  const ch = PAPERCUT_CHAPTERS[chIdx] || PAPERCUT_CHAPTERS[0];
  const hotel = HOTELS.find((h) => h.id === ch.hotelId) || HOTELS[0];
  state.selectedHotel = hotel;
  document.getElementById('papercut-note-tag').textContent = ch[state.lang].tag;
  document.getElementById('papercut-note-body').textContent = ch[state.lang].body;
  document.querySelectorAll('.chapter-btn').forEach((b) => {
    b.classList.toggle('is-active', Number(b.dataset.chapter) === chIdx);
  });
}

// === UPDATE CONCEPT 06 TIME DIAL ===
function updateParticlesDialUI(tod) {
  state.timeOfDay = tod;
  const meta = TOD_META[tod] || TOD_META.dusk;
  const hotel = HOTELS.find((h) => h.id === meta.hotelId) || HOTELS[0];
  state.selectedHotel = hotel;
  document.getElementById('dial-ring').style.setProperty('--dial-angle', `${meta.angle}deg`);
  document.getElementById('dial-current-label').textContent = meta[state.lang];
  document.getElementById('particles-rec-label').textContent = state.lang === 'zh' ? meta.zhRec : meta.enRec;
  document.querySelectorAll('.dial-stop').forEach((b) => {
    const key = b.dataset.tod;
    b.textContent = TOD_META[key][state.lang];
    b.classList.toggle('is-active', key === tod);
  });
}

// === SWITCH ACTIVE 3D CONCEPT (with View Transitions API progressive enhancement) ===
function mountConcept(idx) {
  const concept = CONCEPTS[idx];
  state.conceptIdx = idx;

  if (activeSceneCtrl) {
    activeSceneCtrl.dispose();
    activeSceneCtrl = null;
  }

  // Sync light/dark theme tokens
  const resolvedTheme = concept.id === 'diorama' && state.dioramaLighting === 'night' ? 'dark' : concept.theme;
  document.body.dataset.theme = resolvedTheme;
  document.body.dataset.concept = concept.id;

  // Update active HUD panel
  document.querySelectorAll('.concept-hud').forEach((sec) => {
    sec.classList.toggle('is-active', sec.dataset.hud === concept.id);
  });

  // Update semantic H1 & bottom hint
  document.getElementById('active-concept-h1').textContent = `${UI_COPY[state.lang].brandTitle} — ${concept[state.lang].name}`;
  document.getElementById('concept-hint').textContent = concept[state.lang].hint;

  renderDock();

  // Instantiate Three.js Scene
  const factory = SCENE_FACTORIES[concept.id];
  activeSceneCtrl = factory({
    container: stageEl,
    renderer,
    hotels: HOTELS,
    onSelectHotel: (hotel) => {
      if (concept.id === 'topo') updateTopoCard(hotel);
    },
    onOpenHotel: (hotel) => {
      openHotelDetail(hotel);
    },
    onStateChange: (ev) => {
      if (ev.type === 'dioramaSpot') updateDioramaSpotUI(ev.spot);
      if (ev.type === 'dioramaUnfold') {
        const rangeEl = document.getElementById('diorama-unfold-range');
        if (rangeEl) rangeEl.value = String(ev.value.toFixed(2));
        const isPlan = ev.value < 0.25;
        document.getElementById('diorama-plan-btn')?.classList.toggle('is-active-pill', isPlan);
        document.getElementById('diorama-3d-btn')?.classList.toggle('is-active-pill', !isPlan);
      }
      if (ev.type === 'corridorIndex') updateCorridorUI(ev.index, ev.total, ev.hotel);
      if (ev.type === 'papercutChapter') updatePapercutUI(ev.chapter);
    },
  });
  activeSceneCtrl.setLang?.(state.lang);

  // Restore sub-state for stateful concepts
  if (concept.id === 'ink') {
    activeSceneCtrl.setSubState('setInkMood', state.inkMood);
    updateInkMoodUI(state.inkMood);
  } else if (concept.id === 'diorama') {
    activeSceneCtrl.setSubState('setLighting', state.dioramaLighting);
  } else if (concept.id === 'papercut') {
    activeSceneCtrl.setSubState('setChapter', state.papercutChapter);
    updatePapercutUI(state.papercutChapter);
  } else if (concept.id === 'particles') {
    activeSceneCtrl.setSubState('setTimeOfDay', state.timeOfDay);
    updateParticlesDialUI(state.timeOfDay);
  }

  // Update URL hash cleanly for shareable concept links
  if (window.location.hash !== `#${concept.id}`) {
    history.replaceState(null, '', `#${concept.id}`);
  }
}

function switchConcept(idx) {
  const nextIdx = (idx + CONCEPTS.length) % CONCEPTS.length;
  if (nextIdx === state.conceptIdx && activeSceneCtrl) return;

  if (!document.startViewTransition) {
    mountConcept(nextIdx);
    return;
  }
  document.startViewTransition(() => {
    mountConcept(nextIdx);
  });
}

// === LANGUAGE & COPY SYNC ===
function applyLanguage(lang) {
  state.lang = lang;
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  const copy = UI_COPY[lang];

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (copy[key]) el.textContent = copy[key];
  });

  // Update motion toggle label based on paused state
  updateMotionButtonUI();

  // Lang pill highlight
  document.querySelector('.lang-zh').classList.toggle('is-current', lang === 'zh');
  document.querySelector('.lang-en').classList.toggle('is-current', lang === 'en');

  // Scene-specific copy
  const concept = CONCEPTS[state.conceptIdx];
  document.getElementById('concept-hint').textContent = concept[lang].hint;
  document.getElementById('active-concept-h1').textContent = `${copy.brandTitle} — ${concept[lang].name}`;
  document.getElementById('corridor-headline').textContent = lang === 'zh' ? '創造精彩難忘的故事' : 'Create Unforgettable Stories';
  document.getElementById('papercut-title').textContent = lang === 'zh' ? '實景立體客房' : 'Photo-to-3D Suite';
  document.getElementById('papercut-kicker').textContent =
    lang === 'zh' ? 'SINGLE PHOTO → 3D DEPTH RECONSTRUCTION' : 'SINGLE PHOTO → 3D DEPTH RECONSTRUCTION';
  document.getElementById('particles-title').innerHTML =
    lang === 'zh' ? '時間的流動，<br />與身心的歸處' : 'The Flow of Time,<br />A Sanctuary Within';
  document.getElementById('particles-sub').textContent =
    lang === 'zh'
      ? '三萬光粒隨微風聚散成山嵐與水畔涼亭，撥動右側時光圓盤，感受老爺四時之境。'
      : '28,000 luminous particles sculpt misty peaks and water pavilions. Turn the Time-of-Day dial to shift the atmosphere.';

  renderDock();
  updateTopoCard(state.selectedHotel);
  updateInkMoodUI(state.inkMood);
  if (state.dioramaSpot) updateDioramaSpotUI(state.dioramaSpot);
  if (state.corridorHotel) {
    const cIdx = sortedHotels.findIndex((h) => h.id === state.corridorHotel.id);
    updateCorridorUI(Math.max(0, cIdx), sortedHotels.length, state.corridorHotel);
  }
  updatePapercutUI(state.papercutChapter);
  updateParticlesDialUI(state.timeOfDay);
  activeSceneCtrl?.setLang?.(lang);
  populateBookingSelects();
}

// === MOTION PAUSE / PLAY (WCAG 2.2.2) ===
const motionBtn = document.getElementById('motion-toggle-btn');
function updateMotionButtonUI() {
  motionBtn.dataset.paused = String(state.motionPaused);
  const label = motionBtn.querySelector('.motion-label');
  if (label) {
    label.textContent = state.motionPaused ? UI_COPY[state.lang].motionPlay : UI_COPY[state.lang].motionPause;
  }
}
motionBtn.addEventListener('click', () => {
  state.motionPaused = !state.motionPaused;
  updateMotionButtonUI();
});

// === HOTEL DIRECTORY & DETAIL DRAWER (<dialog>) ===
const hotelDrawer = document.getElementById('hotel-drawer');
const drawerContentEl = document.getElementById('drawer-content');
const drawerTabsEl = document.getElementById('drawer-brand-tabs');
const all14Properties = [
  ...HOTELS,
  ...EXTRA_PROPERTIES.map((ep) => ({
    ...ep,
    year: 2016,
    zh: {
      ...ep.zh,
      enName: ep.en.name,
      desc: `${ep.zh.tagline}。老爺酒店集團以細膩款待與在地文化美學，為旅人編織溫潤難忘的住宿記憶。`,
      highlights: ['老爺款待服務精神', '在地風土設計美學', '高雅舒適客房與精選餐飲'],
      rooms: ['精緻客房 (30㎡)', '尊爵套房 (48㎡)'],
    },
    en: {
      ...ep.en,
      enName: ep.en.region,
      desc: `${ep.en.tagline}. Crafted with Hotel Royal Group's heartfelt service and authentic local character.`,
      highlights: ['Signature Hotel Royal Hospitality', 'Local Cultural Design Details', 'Curated Dining & Comfort'],
      rooms: ['Superior Room (30㎡)', 'Royal Suite (48㎡)'],
    },
  })),
];

function renderHotelDirectory(brandFilter = 'all') {
  state.drawerBrand = brandFilter;
  drawerTabsEl.hidden = false;
  document.getElementById('drawer-kicker').textContent = 'HOTEL ROYAL GROUP • 14 DESTINATIONS';
  document.getElementById('drawer-title').textContent = state.lang === 'zh' ? '老爺酒店集團 旗下據點' : 'Hotel Royal Group Destinations';

  document.querySelectorAll('.drawer-tab').forEach((t) => {
    t.classList.toggle('is-active', t.dataset.brand === brandFilter);
  });

  const filtered = brandFilter === 'all' ? all14Properties : all14Properties.filter((h) => h.brand === brandFilter);
  const grid = document.createElement('div');
  grid.className = 'directory-grid';

  filtered.forEach((h) => {
    const c = h[state.lang];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'dir-card';
    card.innerHTML = `
      <img src="${h.image}" alt="${c.name}" width="248" height="172" loading="lazy" />
      <div>
        <span class="dir-meta">${h.brandZh} • ${c.region}</span>
        <h3>${c.name}</h3>
        <p>${c.tagline}</p>
      </div>
    `;
    card.addEventListener('click', () => renderHotelDetail(h));
    grid.appendChild(card);
  });

  drawerContentEl.innerHTML = '';
  drawerContentEl.appendChild(grid);
}

function renderHotelDetail(hotel) {
  drawerTabsEl.hidden = true;
  const c = hotel[state.lang];
  document.getElementById('drawer-kicker').textContent = `${hotel.brandZh} • ${hotel.brand} • ${c.region}`;
  document.getElementById('drawer-title').textContent = c.name;

  drawerContentEl.innerHTML = `
    <button type="button" class="detail-back-btn" id="drawer-back-list">← ${state.lang === 'zh' ? '返回全部 14 館一覽' : 'Back to All 14 Destinations'}</button>
    <div class="detail-hero">
      <img src="${hotel.image}" alt="${c.name}" width="1344" height="756" />
    </div>
    <p class="detail-desc">${c.desc}</p>
    <h3 class="detail-list-title">${state.lang === 'zh' ? '館別亮點' : 'Signature Highlights'}</h3>
    <ul class="detail-list">${c.highlights.map((item) => `<li>${item}</li>`).join('')}</ul>
    <h3 class="detail-list-title">${state.lang === 'zh' ? '精選房型' : 'Curated Suites & Rooms'}</h3>
    <ul class="detail-list">${c.rooms.map((r) => `<li>${r}</li>`).join('')}</ul>
    <div class="booking-summary" style="margin-bottom: 16px;">
      <span class="summary-label">${state.lang === 'zh' ? '官網專案每晚起' : 'Direct Official Rate From'}</span>
      <strong class="summary-price">NT$ ${hotel.price.toLocaleString()}</strong>
    </div>
    <button type="button" class="btn-gold full-width" id="drawer-book-now">${UI_COPY[state.lang].bookStay} — ${c.name}</button>
  `;

  document.getElementById('drawer-back-list').addEventListener('click', () => renderHotelDirectory(state.drawerBrand));
  document.getElementById('drawer-book-now').addEventListener('click', () => {
    hotelDrawer.close();
    openBookingModal(hotel.id);
  });
}

function openHotelDirectory() {
  renderHotelDirectory('all');
  if (!hotelDrawer.open) hotelDrawer.showModal();
}

function openHotelDetail(hotel) {
  renderHotelDetail(hotel);
  if (!hotelDrawer.open) hotelDrawer.showModal();
}

document.getElementById('open-destinations-btn').addEventListener('click', openHotelDirectory);
document.getElementById('drawer-close-btn').addEventListener('click', () => hotelDrawer.close());
drawerTabsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.drawer-tab');
  if (btn) renderHotelDirectory(btn.dataset.brand);
});

// Backdrop click fallback for browsers without closedby="any"
[hotelDrawer, document.getElementById('story-modal'), document.getElementById('booking-modal')].forEach((dlg) => {
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
});

// === STORY MODAL ===
const storyModal = document.getElementById('story-modal');
document.getElementById('open-story-btn').addEventListener('click', () => storyModal.showModal());
document.getElementById('story-close-btn').addEventListener('click', () => storyModal.close());

// === INTERACTIVE BOOKING MODAL ===
const bookingModal = document.getElementById('booking-modal');
const bookingForm = document.getElementById('booking-form');
const bookingConfirmEl = document.getElementById('booking-confirmation');
const bookingHotelSel = document.getElementById('booking-hotel');
const bookingRoomSel = document.getElementById('booking-room');
const checkinInput = document.getElementById('booking-checkin');
const checkoutInput = document.getElementById('booking-checkout');
const bookingTotalEl = document.getElementById('booking-total');

function initBookingDates() {
  const today = new Date();
  const d1 = new Date(today.getTime() + 86400000 * 3);
  const d2 = new Date(today.getTime() + 86400000 * 5);
  const fmt = (d) => d.toISOString().split('T')[0];
  checkinInput.value = fmt(d1);
  checkoutInput.value = fmt(d2);
}

function populateBookingSelects(selectedId) {
  const prevId = selectedId || bookingHotelSel.value || state.selectedHotel.id;
  bookingHotelSel.innerHTML = '';
  all14Properties.forEach((h) => {
    const opt = document.createElement('option');
    opt.value = h.id;
    opt.textContent = `${h[state.lang].name} (${h[state.lang].region})`;
    if (h.id === prevId) opt.selected = true;
    bookingHotelSel.appendChild(opt);
  });
  updateRoomOptions();
}

function updateRoomOptions() {
  const h = all14Properties.find((item) => item.id === bookingHotelSel.value) || all14Properties[0];
  bookingRoomSel.innerHTML = '';
  h[state.lang].rooms.forEach((r, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = r;
    bookingRoomSel.appendChild(opt);
  });
  recalcBookingTotal();
}

function recalcBookingTotal() {
  const h = all14Properties.find((item) => item.id === bookingHotelSel.value) || all14Properties[0];
  const d1 = new Date(checkinInput.value);
  const d2 = new Date(checkoutInput.value);
  const nights = Math.max(1, Math.round((d2 - d1) / 86400000) || 2);
  const roomMult = 1 + Number(bookingRoomSel.value || 0) * 0.25;
  const total = Math.round(h.price * roomMult * nights);
  bookingTotalEl.textContent = `NT$ ${total.toLocaleString()} (${nights} ${state.lang === 'zh' ? '晚' : 'nights'})`;
}

function openBookingModal(hotelId) {
  bookingForm.hidden = false;
  bookingConfirmEl.hidden = true;
  populateBookingSelects(hotelId || state.selectedHotel.id);
  bookingModal.showModal();
}

initBookingDates();
populateBookingSelects('chiaohsi');

bookingHotelSel.addEventListener('change', updateRoomOptions);
bookingRoomSel.addEventListener('change', recalcBookingTotal);
checkinInput.addEventListener('change', recalcBookingTotal);
checkoutInput.addEventListener('change', recalcBookingTotal);

document.getElementById('open-booking-btn').addEventListener('click', () => openBookingModal());
document.getElementById('booking-close-btn').addEventListener('click', () => bookingModal.close());
document.getElementById('booking-reset-btn').addEventListener('click', () => bookingModal.close());

bookingForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const h = all14Properties.find((item) => item.id === bookingHotelSel.value) || all14Properties[0];
  const guestName = document.getElementById('booking-name').value.trim();
  const roomLabel = bookingRoomSel.options[bookingRoomSel.selectedIndex]?.textContent || '';
  const code = `HRG-${Math.floor(100000 + Math.random() * 900000)}`;
  document.getElementById('booking-receipt').innerHTML = `
    <div><strong>${state.lang === 'zh' ? '預約編號' : 'Reference'}:</strong> ${code}</div>
    <div><strong>${state.lang === 'zh' ? '入住飯店' : 'Property'}:</strong> ${h[state.lang].name}</div>
    <div><strong>${state.lang === 'zh' ? '選擇房型' : 'Suite'}:</strong> ${roomLabel}</div>
    <div><strong>${state.lang === 'zh' ? '入住日期' : 'Dates'}:</strong> ${checkinInput.value} → ${checkoutInput.value}</div>
    <div><strong>${state.lang === 'zh' ? '貴賓姓名' : 'Guest'}:</strong> ${guestName}</div>
    <div><strong>${state.lang === 'zh' ? '預估金額' : 'Estimated Total'}:</strong> ${bookingTotalEl.textContent}</div>
  `;
  bookingForm.hidden = true;
  bookingConfirmEl.hidden = false;
});

// === WIRE UP ALL CONCEPT-SPECIFIC INTERACTIONS ===
// Header brand & language
document.getElementById('brand-home-btn').addEventListener('click', (e) => {
  e.preventDefault();
  switchConcept(0);
});
document.getElementById('lang-toggle-btn').addEventListener('click', () => {
  applyLanguage(state.lang === 'zh' ? 'en' : 'zh');
});

// Bottom dock prev/next + keyboard 1..6
document.getElementById('dock-prev-btn').addEventListener('click', () => switchConcept(state.conceptIdx - 1));
document.getElementById('dock-next-btn').addEventListener('click', () => switchConcept(state.conceptIdx + 1));

window.addEventListener('keydown', (e) => {
  if (hotelDrawer.open || storyModal.open || bookingModal.open) return;
  if (e.target.matches('input, select, textarea')) return;
  if (e.key >= '1' && e.key <= '6') {
    switchConcept(Number(e.key) - 1);
  }
});

// Concept 01 actions
document.getElementById('topo-book-btn').addEventListener('click', () => openBookingModal(state.selectedHotel.id));
document.getElementById('topo-detail-btn').addEventListener('click', () => openHotelDetail(state.selectedHotel));
document.getElementById('topo-reset-btn').addEventListener('click', () => activeSceneCtrl?.setSubState('resetOrbit'));

// Concept 02 actions
document.querySelectorAll('.ink-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    const moodIdx = Number(btn.dataset.inkMood);
    updateInkMoodUI(moodIdx);
    activeSceneCtrl?.setSubState('setInkMood', moodIdx);
  });
});
document.getElementById('ink-explore-btn').addEventListener('click', () => openHotelDetail(state.selectedHotel));

// Concept 03 actions
document.querySelectorAll('.light-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.lighting;
    state.dioramaLighting = mode;
    document.querySelectorAll('.light-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.lighting === mode));
    document.body.dataset.theme = mode === 'night' ? 'dark' : 'light';
    activeSceneCtrl?.setSubState('setLighting', mode);
  });
});
document.querySelectorAll('.spot-chip').forEach((btn) => {
  btn.addEventListener('click', () => activeSceneCtrl?.setSubState('selectSpot', btn.dataset.spot));
});
document.getElementById('diorama-plan-btn')?.addEventListener('click', () => {
  activeSceneCtrl?.setSubState('setViewMode', 'plan');
});
document.getElementById('diorama-3d-btn')?.addEventListener('click', () => {
  activeSceneCtrl?.setSubState('setViewMode', '3d');
});
document.getElementById('diorama-unfold-range')?.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  activeSceneCtrl?.setSubState('setUnfoldSlider', val);
  document.getElementById('diorama-plan-btn')?.classList.toggle('is-active-pill', val < 0.25);
  document.getElementById('diorama-3d-btn')?.classList.toggle('is-active-pill', val >= 0.25);
});
document.getElementById('diorama-explore-btn').addEventListener('click', () => {
  const chiaohsi = HOTELS.find((h) => h.id === 'chiaohsi') || HOTELS[0];
  openHotelDetail(chiaohsi);
});

// Concept 04 actions
document.getElementById('corridor-prev-btn').addEventListener('click', () => activeSceneCtrl?.setSubState('corridorPrev'));
document.getElementById('corridor-next-btn').addEventListener('click', () => activeSceneCtrl?.setSubState('corridorNext'));
document.getElementById('corridor-open-btn').addEventListener('click', () => openHotelDetail(state.corridorHotel));

// Concept 05 actions (Single-Photo-to-3D Spatial Room)
document.querySelectorAll('.chapter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const ch = Number(btn.dataset.chapter);
    activeSceneCtrl?.setSubState('setChapter', ch);
  });
});
document.querySelectorAll('.photo3d-mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.room3d;
    document.querySelectorAll('.photo3d-mode-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.room3d === mode));
    activeSceneCtrl?.setSubState('setRoom3DMode', mode);
  });
});
document.getElementById('papercut-open-btn').addEventListener('click', () => openHotelDetail(state.selectedHotel));

// Concept 06 actions
document.querySelectorAll('.dial-stop').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tod = btn.dataset.tod;
    updateParticlesDialUI(tod);
    activeSceneCtrl?.setSubState('setTimeOfDay', tod);
  });
});
document.getElementById('particles-open-btn').addEventListener('click', () => openHotelDetail(state.selectedHotel));

// === RESIZE & RENDER LOOP ===
window.addEventListener('resize', () => {
  const w = stageEl.clientWidth;
  const h = stageEl.clientHeight;
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  activeSceneCtrl?.resize(w, h);
});

const clock = new THREE.Clock();
let elapsedTotal = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  const motionScale = state.motionPaused ? 0 : 1;
  elapsedTotal += dt * motionScale;
  if (activeSceneCtrl) {
    activeSceneCtrl.update(dt, elapsedTotal, motionScale);
    renderer.render(activeSceneCtrl.scene, activeSceneCtrl.camera);
  }
}

// Populate static modal image from bundled asset
const storyHeroImg = document.getElementById('story-hero-img');
if (storyHeroImg) storyHeroImg.src = HOTEL_IMAGES.taipei;

// Check URL hash for direct concept deep-link (e.g. #diorama, #particles)
const hashId = window.location.hash.replace('#', '');
const initialIdx = Math.max(0, CONCEPTS.findIndex((c) => c.id === hashId));
updateMotionButtonUI();
mountConcept(initialIdx);
animate();
