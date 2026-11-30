import {
  CATEGORIES,
  RURAL_LOCATIONS,
  COMMON_SYMPTOMS,
  TIME_SLOTS,
  INITIAL_DOCTORS
} from './data.js';

const STORAGE_KEYS = {
  profile: 'hh_patient_profile_v1',
  doctors: 'hh_doctors_v1',
  appointments: 'hh_appointments_v1',
  notifications: 'hh_notifications_v1',
  favorites: 'hh_favorites_v1',
  chats: 'hh_chats_v1'
};

// App State
const state = {
  activeView: 'finder',
  activeCategory: 'general',
  searchQuery: '',
  searchLocation: '',
  selectedAreaId: 'greenfield',
  radiusKm: 99,
  globalDate: '',
  globalTime: '',
  filterOnline: false,
  filterHomeVisit: false,
  filterSavedOnly: false,
  scheduleFilter: 'all',
  selectedDoctorId: 'doc-luka',
  mapZoom: 1,
  modalDoctorId: null,
  modalTab: 'overview',
  pendingReviewRating: 5,
  profile: null,
  doctors: [],
  appointments: [],
  notifications: [],
  favorites: [],
  chats: {}
};

// Utility Helpers
function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

function todayIso(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

function computeBmi(heightCm, weightKg) {
  const h = Number(heightCm) / 100;
  const w = Number(weightKg);
  if (!h || !w || h <= 0) return null;
  const bmi = w / (h * h);
  let label = 'Normal';
  if (bmi < 18.5) label = 'Underweight';
  else if (bmi >= 25 && bmi < 30) label = 'Overweight';
  else if (bmi >= 30) label = 'Obese';
  return { value: bmi.toFixed(1), label };
}

function computeDoctorRating(doc) {
  if (!doc.reviews || doc.reviews.length === 0) return 0;
  const sum = doc.reviews.reduce((acc, r) => acc + Number(r.rating), 0);
  return Number((sum / doc.reviews.length).toFixed(1));
}

function showToast(message) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3400);
}

function addNotification(title, type = 'info') {
  const entry = {
    id: `notif-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    title,
    type,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    unread: true
  };
  state.notifications.unshift(entry);
  state.notifications = state.notifications.slice(0, 25);
  saveJson(STORAGE_KEYS.notifications, state.notifications);
  renderNotifications();
}

// Crisp Category Line Icons (Matching Screenshot Style)
function getCategoryIconSvg(iconName) {
  switch (iconName) {
    case 'stethoscope':
      return `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v6a5 5 0 0 0 10 0V4"/><path d="M5 4h3M16 4h3"/><path d="M12 15v3.5a4.5 4.5 0 0 0 9 0V14"/><circle cx="21" cy="12" r="2"/></svg>`;
    case 'tooth':
      return `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 5.5C7 5.5 5.5 7.5 5.5 10.5c0 2.5 1.2 4.3 1.7 7 .5 2.7 1.2 5.5 2.6 5.5 1.2 0 1.6-2.5 2.4-4 .4-.8 1.2-.8 1.6 0 .8 1.5 1.2 4 2.4 4 1.4 0 2.1-2.8 2.6-5.5.5-2.7 1.7-4.5 1.7-7 0-3-1.5-5-4-5-1.5 0-2.5.7-3.5.7s-2-.7-3.5-.7Z"/></svg>`;
    case 'surgeon':
      return `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="11" r="4.5"/><path d="M9.5 11.5h9l-.7 3.2a4 4 0 0 1-7.6 0l-.7-3.2Z"/><path d="M8.5 7.5c.8-2.2 2.9-3.5 5.5-3.5s4.7 1.3 5.5 3.5"/><path d="M6.5 23.5c1.2-3.2 4-4.8 7.5-4.8s6.3 1.6 7.5 4.8"/><path d="M14 5v2M13 6h2"/></svg>`;
    case 'cardio':
      return `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M14 23.5s-8.5-5.3-10-10.3C2.8 9.6 5 6 8.6 5.7c2-.2 3.8.9 5.4 2.8 1.6-1.9 3.4-3 5.4-2.8C23 6 25.2 9.6 24 13.2c-1.5 5-10 10.3-10 10.3Z"/><path d="M7.5 13.5h3l1.7-3 2.5 5.5 1.8-2.5h4"/></svg>`;
    case 'eye':
      return `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 14s3.8-6.5 10.5-6.5S24.5 14 24.5 14s-3.8 6.5-10.5 6.5S3.5 14 3.5 14Z"/><circle cx="14" cy="14" r="3.2"/><circle cx="14" cy="14" r="1" fill="currentColor"/></svg>`;
    case 'brain':
      return `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6.5c-2.8 0-4.5 1.6-4.5 3.8 0 .3 0 .6.1.9-1.7.6-2.9 2.2-2.9 4.1 0 1.9 1.2 3.6 3 4.2.4 1.7 2 3 3.9 3h.4v-16Z"/><path d="M14 6.5c2.8 0 4.5 1.6 4.5 3.8 0 .3 0 .6-.1.9 1.7.6 2.9 2.2 2.9 4.1 0 1.9-1.2 3.6-3 4.2-.4 1.7-2 3-3.9 3H14v-16Z"/><path d="M10.5 12c.8.5 1.7.5 2.5 0M15 15c.8-.5 1.7-.5 2.5 0"/></svg>`;
    case 'baby':
      return `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="14" r="7.5"/><path d="M14 6.5c1.5 0 2.3 1.2 1.7 2.2"/><circle cx="11.3" cy="13.2" r=".7" fill="currentColor"/><circle cx="16.7" cy="13.2" r=".7" fill="currentColor"/><path d="M11.5 16.5c.8.9 4.2.9 5 0"/></svg>`;
    default:
      return `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="7" height="7" rx="1.8"/><rect x="16" y="5" width="7" height="7" rx="1.8"/><rect x="5" y="16" width="7" height="7" rx="1.8"/><rect x="16" y="16" width="7" height="7" rx="1.8"/></svg>`;
  }
}

// Clean Custom SVG Portrait per Doctor (Zero external image breakage)
function getDoctorAvatarSvg(doc) {
  const p = doc.avatarPalette || { bg: '#dbeafe', coat: '#ffffff', skin: '#f1c29b', hair: '#2c221e', accent: '#2563eb' };
  const isFemale = /Kate|Elena|Sarah|Claire|Amara/i.test(doc.name);
  return `
    <svg viewBox="0 0 80 80" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="80" height="80" fill="${p.bg}" />
      ${isFemale ? `<path d="M22 46 C22 24, 58 24, 58 46 L60 66 L20 66 Z" fill="${p.hair}" />` : ''}
      <path d="M14 80 C16 58, 64 58, 66 80 Z" fill="${p.coat}" />
      <path d="M32 58 L40 72 L48 58" fill="none" stroke="${p.accent}" stroke-width="3" stroke-linecap="round" />
      <rect x="35" y="48" width="10" height="12" rx="4" fill="${p.skin}" />
      <circle cx="40" cy="36" r="14" fill="${p.skin}" />
      ${
        isFemale
          ? `<path d="M26 35 C26 22, 54 22, 54 35 C50 28, 30 28, 26 35 Z" fill="${p.hair}" />`
          : `<path d="M26 33 C26 19, 54 19, 54 33 C51 25, 29 25, 26 33 Z" fill="${p.hair}" />`
      }
      <circle cx="35" cy="36" r="1.5" fill="#1e293b" />
      <circle cx="45" cy="36" r="1.5" fill="#1e293b" />
      <path d="M36 42 Q40 45 44 42" fill="none" stroke="#8c4f3b" stroke-width="1.6" stroke-linecap="round" />
      <path d="M29 60 C27 66, 28 73, 33 75" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round" />
      <path d="M51 60 C53 66, 52 73, 47 75" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round" />
    </svg>
  `;
}

// Initialize State & Seed Data
function initState() {
  const savedDocs = loadJson(STORAGE_KEYS.doctors, null);
  state.doctors = savedDocs && savedDocs.length ? savedDocs : structuredClone(INITIAL_DOCTORS);

  const savedProfile = loadJson(STORAGE_KEYS.profile, null);
  state.profile = savedProfile;

  const savedApts = loadJson(STORAGE_KEYS.appointments, null);
  if (savedApts) {
    state.appointments = savedApts;
  } else {
    state.appointments = [
      {
        id: 'apt-seed-1',
        doctorId: 'doc-luka',
        doctorName: 'Dr. Luka Bavels',
        specialty: 'General Physician',
        clinic: 'Grand Rural Medical Centre',
        areaName: 'Greenfield Village',
        demoPhone: '+1 (555) 234-8910',
        date: todayIso(2),
        time: '10:30 AM',
        mode: 'In-Clinic Visit',
        frequency: 'One-time',
        notes: 'Routine rural health checkup',
        status: 'Confirmed',
        sharedProfile: null
      }
    ];
    saveJson(STORAGE_KEYS.appointments, state.appointments);
  }

  const savedNotifs = loadJson(STORAGE_KEYS.notifications, null);
  if (savedNotifs) {
    state.notifications = savedNotifs;
  } else {
    state.notifications = [
      {
        id: 'notif-seed-1',
        title: 'Dr. Luka Bavels has open rural clinic slots this week in Greenfield Village.',
        type: 'info',
        time: '09:30 AM',
        unread: true
      },
      {
        id: 'notif-seed-2',
        title: 'Upcoming appointment with Dr. Luka Bavels in 2 days at 10:30 AM.',
        type: 'reminder',
        time: '08:15 AM',
        unread: true
      }
    ];
    saveJson(STORAGE_KEYS.notifications, state.notifications);
  }

  state.favorites = loadJson(STORAGE_KEYS.favorites, ['doc-luka', 'doc-arjun']);
  state.chats = loadJson(STORAGE_KEYS.chats, {});
}

// Profile & Onboarding Rendering
function getPatientVitalsSummaryText() {
  if (!state.profile) return 'Profile pending';
  const bmi = computeBmi(state.profile.height, state.profile.weight);
  const symCount = state.profile.symptoms?.length || 0;
  return `${state.profile.age}y · ${state.profile.height}cm · ${state.profile.weight}kg${bmi ? ` (BMI ${bmi.value})` : ''} · ${symCount} symptom${symCount === 1 ? '' : 's'}`;
}

function renderProfileHeaderIndicators() {
  const avatarEl = document.getElementById('topbarAvatar');
  const nameEl = document.getElementById('topbarName');
  const vitalsEl = document.getElementById('topbarVitals');
  const heroChipEl = document.getElementById('heroVitalsSummary');

  if (!state.profile) {
    avatarEl.textContent = '?';
    nameEl.textContent = 'Set Profile';
    vitalsEl.textContent = 'Age, Height, Weight';
    heroChipEl.textContent = 'Complete profile to sync with doctors';
    return;
  }

  const initial = (state.profile.name || 'P').trim().charAt(0).toUpperCase();
  avatarEl.textContent = initial;
  nameEl.textContent = state.profile.name || 'My Profile';
  vitalsEl.textContent = `${state.profile.age}y · ${state.profile.height}cm · ${state.profile.weight}kg`;
  heroChipEl.textContent = `Synced to Doctors: ${getPatientVitalsSummaryText()}`;
}

function renderSharedDoctorSummaryHtml() {
  if (!state.profile) {
    return `<p>No health profile saved yet. Complete your age, height, weight, and symptoms to share automatically.</p>`;
  }
  const bmi = computeBmi(state.profile.height, state.profile.weight);
  const syms = state.profile.symptoms && state.profile.symptoms.length
    ? state.profile.symptoms.map((s) => `<span class="symptom-chip selected" style="cursor:default;padding:3px 9px;font-size:0.71rem;">${escapeHtml(s)}</span>`).join(' ')
    : '<span style="color:#64748b;">No active symptoms listed</span>';
  const areaObj = RURAL_LOCATIONS.find((l) => l.id === state.profile.areaId);

  return `
    <div><strong>Patient:</strong> ${escapeHtml(state.profile.name)} (${escapeHtml(state.profile.age)} yrs)</div>
    <div><strong>Vitals:</strong> Height ${escapeHtml(state.profile.height)} cm · Weight ${escapeHtml(state.profile.weight)} kg ${bmi ? `· BMI ${bmi.value} (${bmi.label})` : ''}</div>
    <div><strong>Blood Group:</strong> ${escapeHtml(state.profile.bloodGroup || 'Not set')} · <strong>Area:</strong> ${escapeHtml(areaObj ? areaObj.name : 'Rural Area')}</div>
    <div style="margin-top:6px;"><strong>Current Symptoms:</strong></div>
    <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:4px;">${syms}</div>
    ${state.profile.notes ? `<div style="margin-top:6px;"><strong>Notes:</strong> ${escapeHtml(state.profile.notes)}</div>` : ''}
  `;
}

// Onboarding Flow
function populateAreaSelect(selectEl, selectedId = 'greenfield') {
  selectEl.innerHTML = RURAL_LOCATIONS.map(
    (loc) => `<option value="${loc.id}" ${loc.id === selectedId ? 'selected' : ''}>${escapeHtml(loc.name)} (${escapeHtml(loc.region)})</option>`
  ).join('');
}

function renderSymptomChips(containerEl, selectedList, onToggle) {
  const allSymptoms = Array.from(new Set([...COMMON_SYMPTOMS, ...selectedList]));
  containerEl.innerHTML = '';
  allSymptoms.forEach((sym) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `symptom-chip ${selectedList.includes(sym) ? 'selected' : ''}`;
    btn.textContent = sym;
    btn.addEventListener('click', () => onToggle(sym));
    containerEl.appendChild(btn);
  });
}

let onboardingSelectedSymptoms = [];

function openOnboardingModal() {
  const modal = document.getElementById('onboardingModal');
  populateAreaSelect(document.getElementById('onbArea'), state.profile?.areaId || 'greenfield');

  if (state.profile) {
    document.getElementById('onbName').value = state.profile.name || '';
    document.getElementById('onbAge').value = state.profile.age || '';
    document.getElementById('onbHeight').value = state.profile.height || '';
    document.getElementById('onbWeight').value = state.profile.weight || '';
    onboardingSelectedSymptoms = [...(state.profile.symptoms || [])];
  } else {
    onboardingSelectedSymptoms = [];
  }

  const refreshOnbChips = () => {
    renderSymptomChips(document.getElementById('onbSymptomsChips'), onboardingSelectedSymptoms, (sym) => {
      if (onboardingSelectedSymptoms.includes(sym)) {
        onboardingSelectedSymptoms = onboardingSelectedSymptoms.filter((s) => s !== sym);
      } else {
        onboardingSelectedSymptoms.push(sym);
      }
      refreshOnbChips();
    });
  };
  refreshOnbChips();
  updateOnbBmi();
  modal.classList.remove('hidden');
}

function updateOnbBmi() {
  const h = document.getElementById('onbHeight').value;
  const w = document.getElementById('onbWeight').value;
  const bmi = computeBmi(h, w);
  const el = document.getElementById('onbBmiPreview');
  el.textContent = bmi
    ? `Calculated BMI: ${bmi.value} (${bmi.label}) — will be shared with doctors automatically.`
    : 'Enter height & weight to calculate BMI automatically.';
}

// Profile Edit Modal
let profileEditSymptoms = [];

function openProfileModal() {
  const modal = document.getElementById('profileModal');
  const p = state.profile || {
    name: 'Alex Rivera',
    age: 28,
    height: 170,
    weight: 68,
    areaId: 'greenfield',
    bloodGroup: 'O+',
    symptoms: [],
    notes: ''
  };

  populateAreaSelect(document.getElementById('profArea'), p.areaId || 'greenfield');
  document.getElementById('profName').value = p.name || '';
  document.getElementById('profAge').value = p.age || '';
  document.getElementById('profHeight').value = p.height || '';
  document.getElementById('profWeight').value = p.weight || '';
  document.getElementById('profBloodGroup').value = p.bloodGroup || 'O+';
  document.getElementById('profNotes').value = p.notes || '';
  profileEditSymptoms = [...(p.symptoms || [])];

  const refreshProfChips = () => {
    renderSymptomChips(document.getElementById('profSymptomsChips'), profileEditSymptoms, (sym) => {
      if (profileEditSymptoms.includes(sym)) {
        profileEditSymptoms = profileEditSymptoms.filter((s) => s !== sym);
      } else {
        profileEditSymptoms.push(sym);
      }
      refreshProfChips();
    });
  };
  refreshProfChips();

  document.getElementById('doctorFacingPreview').innerHTML = renderSharedDoctorSummaryHtml();
  modal.classList.remove('hidden');
}

// Filtering & Sorting Doctors
function getFilteredDoctors() {
  const q = state.searchQuery.trim().toLowerCase();
  const locQ = state.searchLocation.trim().toLowerCase();

  return state.doctors
    .filter((doc) => {
      // If user typed a search query, search across categories too unless they clicked a specific non-all category without text?
      // Better UX: when text query is entered, match across all categories OR keep category if query matches; let's allow query to search across all doctors when q is present so searching "Dentist" or "Toothache" works immediately!
      if (!q && state.activeCategory !== 'all' && doc.category !== state.activeCategory) {
        return false;
      }

      if (q) {
        const hay = `${doc.name} ${doc.specialty} ${doc.category} ${doc.clinic} ${doc.areaName} ${doc.bio}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (locQ) {
        const locHay = `${doc.areaName} ${doc.clinic} ${doc.address}`.toLowerCase();
        if (!locHay.includes(locQ)) return false;
      }

      if (doc.distanceKm > state.radiusKm) return false;
      if (state.filterOnline && !doc.onlineConsultation) return false;
      if (state.filterHomeVisit && !doc.homeVisit) return false;
      if (state.filterSavedOnly && !state.favorites.includes(doc.id)) return false;

      if (state.globalTime && !doc.availableSlots.includes(state.globalTime)) {
        return false;
      }

      return true;
    })
    .sort((a, b) => computeDoctorRating(b) - computeDoctorRating(a));
}

// Render Categories
function renderCategories() {
  const track = document.getElementById('categoriesTrack');
  const labelEl = document.getElementById('activeCategoryLabel');
  const activeCat = CATEGORIES.find((c) => c.id === state.activeCategory);

  if (state.searchQuery.trim()) {
    labelEl.textContent = `Searching all categories for "${state.searchQuery.trim()}"`;
  } else {
    labelEl.textContent = activeCat ? `Showing ${activeCat.label}` : 'All Categories';
  }

  track.innerHTML = CATEGORIES.map(
    (cat) => `
      <button
        type="button"
        class="category-card ${state.activeCategory === cat.id && !state.searchQuery.trim() ? 'active' : ''}"
        data-category="${cat.id}"
        role="tab"
        aria-selected="${state.activeCategory === cat.id}"
      >
        ${getCategoryIconSvg(cat.icon)}
        <span class="category-label">${escapeHtml(cat.label)}</span>
      </button>
    `
  ).join('');

  track.querySelectorAll('.category-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCategory = btn.dataset.category;
      state.searchQuery = '';
      document.getElementById('searchQueryInput').value = '';
      renderFinder();
    });
  });
}

// Render Nearby Quick Pills
function renderNearbyAreaPills() {
  const container = document.getElementById('nearbyAreaPills');
  container.innerHTML = RURAL_LOCATIONS.map((loc) => {
    const isActive = state.searchLocation.toLowerCase() === loc.name.toLowerCase();
    return `<button type="button" class="area-pill ${isActive ? 'active' : ''}" data-area-name="${escapeHtml(loc.name)}" data-area-id="${loc.id}">${escapeHtml(loc.name)}</button>`;
  }).join('');

  container.querySelectorAll('.area-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.areaName;
      if (state.searchLocation.toLowerCase() === name.toLowerCase()) {
        state.searchLocation = '';
        document.getElementById('searchLocationInput').value = '';
      } else {
        state.searchLocation = name;
        state.selectedAreaId = btn.dataset.areaId;
        document.getElementById('searchLocationInput').value = name;
      }
      renderFinder();
    });
  });
}

// Render Doctor Cards
function renderDoctorCards(doctors) {
  const container = document.getElementById('doctorCardsList');
  const countEl = document.getElementById('resultsCountText');
  countEl.textContent = `${doctors.length} doctor${doctors.length === 1 ? '' : 's'} available`;

  if (doctors.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <strong>No doctors matched your current filters.</strong>
        <p style="margin:8px 0 14px;">Try expanding your rural radius, clearing the location filter, or switching to All Doctors.</p>
        <button type="button" class="btn-primary-sm" id="resetFiltersBtn">Show All Rural Doctors</button>
      </div>
    `;
    document.getElementById('resetFiltersBtn')?.addEventListener('click', () => {
      state.activeCategory = 'all';
      state.searchQuery = '';
      state.searchLocation = '';
      state.radiusKm = 99;
      state.globalTime = '';
      state.filterOnline = false;
      state.filterHomeVisit = false;
      state.filterSavedOnly = false;
      document.getElementById('searchQueryInput').value = '';
      document.getElementById('searchLocationInput').value = '';
      document.getElementById('radiusSelect').value = '99';
      document.getElementById('savedFilterBtn').classList.remove('active');
      syncGlobalDateTimeLabel();
      renderFinder();
    });
    return;
  }

  const defaultDate = state.globalDate || todayIso(1);

  container.innerHTML = doctors
    .map((doc) => {
      const avgRating = computeDoctorRating(doc);
      const latestReview = doc.reviews[0];
      const isFav = state.favorites.includes(doc.id);
      const isSelected = state.selectedDoctorId === doc.id;
      const defaultTime = state.globalTime || doc.availableSlots[0] || '09:00 AM';

      return `
        <article class="doctor-card ${isSelected ? 'highlighted' : ''}" data-doc-id="${doc.id}">
          <div class="doc-card-top">
            <div class="doc-identity">
              <div class="doc-avatar-wrap">${getDoctorAvatarSvg(doc)}</div>
              <div>
                <div class="doc-name-row">
                  <h3 class="doc-name">${escapeHtml(doc.name)}</h3>
                </div>
                <div class="doc-specialty">${escapeHtml(doc.specialty)} · ${escapeHtml(doc.experience)}</div>
                <div class="doc-clinic">
                  ${escapeHtml(doc.clinic)} <span>· ${escapeHtml(doc.areaName)} (${doc.distanceKm} km)</span>
                </div>
                <div class="doc-contact-row">
                  <button type="button" class="demo-phone-pill" data-call-doc="${doc.id}" title="Click to copy demo contact number">
                    📞 ${escapeHtml(doc.demoPhone)} (Demo)
                  </button>
                  ${doc.onlineConsultation ? '<span class="mode-tag">Online</span>' : ''}
                  ${doc.homeVisit ? '<span class="mode-tag">Home Visit</span>' : ''}
                </div>
              </div>
            </div>

            <div class="doc-rating-col">
              <div class="rating-row">
                <span class="rating-score">${avgRating.toFixed(1)}</span>
                <span class="rating-star">★</span>
                <button type="button" class="fav-heart-btn ${isFav ? 'saved' : ''}" data-fav-doc="${doc.id}" title="Save Doctor">
                  ${isFav ? '♥' : '♡'}
                </button>
              </div>
              <span style="font-size:0.69rem;color:#8b99ad;">(${doc.reviews.length} review${doc.reviews.length === 1 ? '' : 's'})</span>
              <button type="button" class="directions-btn" data-directions-doc="${doc.id}">
                See Directions 📍
              </button>
            </div>
          </div>

          <div class="doc-review-row">
            <div class="doc-quote">
              <span class="quote-badge">☺</span>
              <span>“${escapeHtml(latestReview ? latestReview.comment : 'Verified rural healthcare specialist.')}”</span>
            </div>
            <button type="button" class="view-profile-link" data-profile-doc="${doc.id}">
              View Doctor Profile →
            </button>
          </div>

          <div class="doc-booking-bar">
            <label class="booking-input-box">
              <span>Date:</span>
              <input type="date" class="card-date-input" min="${todayIso(0)}" value="${escapeHtml(defaultDate)}" />
            </label>
            <label class="booking-input-box">
              <span>Time:</span>
              <select class="card-time-input">
                ${doc.availableSlots
                  .map((slot) => `<option value="${escapeHtml(slot)}" ${slot === defaultTime ? 'selected' : ''}>${escapeHtml(slot)}</option>`)
                  .join('')}
              </select>
            </label>
            <button type="button" class="book-apt-btn ready" data-book-doc="${doc.id}">
              Book Appointment
            </button>
          </div>
        </article>
      `;
    })
    .join('');

  // Wire Card Events
  container.querySelectorAll('[data-call-doc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const doc = state.doctors.find((d) => d.id === btn.dataset.callDoc);
      if (!doc) return;
      navigator.clipboard?.writeText(doc.demoPhone).catch(() => {});
      showToast(`Copied demo clinic number ${doc.demoPhone} for ${doc.name}`);
      addNotification(`Ready to call ${doc.name} (${doc.demoPhone} Demo). Your age/height/weight & symptoms are synced.`);
    });
  });

  container.querySelectorAll('[data-fav-doc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.favDoc;
      if (state.favorites.includes(id)) {
        state.favorites = state.favorites.filter((f) => f !== id);
      } else {
        state.favorites.push(id);
      }
      saveJson(STORAGE_KEYS.favorites, state.favorites);
      renderTopBadges();
      renderFinder();
    });
  });

  container.querySelectorAll('[data-directions-doc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedDoctorId = btn.dataset.directionsDoc;
      renderFinder();
      const doc = state.doctors.find((d) => d.id === state.selectedDoctorId);
      if (doc) showToast(`Showing rural route to ${doc.clinic} (${doc.distanceKm} km away)`);
    });
  });

  container.querySelectorAll('[data-profile-doc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openDoctorModal(btn.dataset.profileDoc, 'overview');
    });
  });

  container.querySelectorAll('[data-book-doc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.doctor-card');
      const docId = btn.dataset.bookDoc;
      const dateVal = card.querySelector('.card-date-input').value;
      const timeVal = card.querySelector('.card-time-input').value;
      if (!dateVal || !timeVal) {
        showToast('Please select a Date and Time slot first.');
        return;
      }
      createAppointment({
        doctorId: docId,
        date: dateVal,
        time: timeVal,
        mode: state.filterHomeVisit ? 'Doctor Home Visit' : state.filterOnline ? 'Online Consultation' : 'In-Clinic Visit',
        frequency: 'One-time',
        notes: state.profile?.notes || ''
      });
    });
  });
}

// Render Interactive Rural Map
function renderRuralMap(doctors) {
  const pinsLayer = document.getElementById('mapPinsLayer');
  const routeLine = document.getElementById('mapRouteLine');
  const popup = document.getElementById('mapClinicPopup');
  const userArea = RURAL_LOCATIONS.find((l) => l.id === state.selectedAreaId) || RURAL_LOCATIONS[0];

  document.getElementById('mapUserAreaLabel').textContent = userArea.name;
  document.getElementById('ruralMapSvg').style.transform = `scale(${state.mapZoom})`;

  // User Location Pulse
  let html = `
    <div class="map-user-pulse" style="left:${userArea.coords.x}%;top:${userArea.coords.y}%;" title="Your Selected Rural Area: ${escapeHtml(userArea.name)}">
      <div class="map-user-pulse-inner">
        <div class="map-user-dot"></div>
      </div>
    </div>
  `;

  doctors.forEach((doc) => {
    const isActive = doc.id === state.selectedDoctorId;
    html += `
      <button
        type="button"
        class="map-doc-pin ${isActive ? 'active' : ''}"
        style="left:${doc.coords.x}%;top:${doc.coords.y}%;"
        data-pin-doc="${doc.id}"
        title="${escapeHtml(doc.name)} - ${escapeHtml(doc.clinic)}"
      >
        <span class="map-doc-dot"></span>
        <span class="map-doc-tag">${escapeHtml(doc.name)} · ${doc.distanceKm} km</span>
      </button>
    `;
  });

  pinsLayer.innerHTML = html;

  pinsLayer.querySelectorAll('[data-pin-doc]').forEach((pin) => {
    pin.addEventListener('click', () => {
      state.selectedDoctorId = pin.dataset.pinDoc;
      renderFinder();
    });
  });

  const activeDoc = doctors.find((d) => d.id === state.selectedDoctorId) || doctors[0];
  if (activeDoc) {
    const x1 = (userArea.coords.x / 100) * 560;
    const y1 = (userArea.coords.y / 100) * 440;
    const x2 = (activeDoc.coords.x / 100) * 560;
    const y2 = (activeDoc.coords.y / 100) * 440;
    const cx = (x1 + x2) / 2;
    const cy = Math.min(y1, y2) - 24;
    routeLine.setAttribute('d', `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`);
    routeLine.classList.remove('hidden');

    const driveMin = Math.max(4, Math.round(activeDoc.distanceKm * 2.3));
    popup.classList.remove('hidden');
    popup.innerHTML = `
      <div>
        <div style="font-size:0.84rem;font-weight:700;">${escapeHtml(activeDoc.clinic)}</div>
        <div style="font-size:0.74rem;color:#5c6b80;">${escapeHtml(activeDoc.name)} · ${escapeHtml(activeDoc.areaName)} · <strong>${activeDoc.distanceKm} km (~${driveMin} min)</strong></div>
        <div style="font-size:0.72rem;color:#0b6bcb;font-weight:700;margin-top:2px;">Demo Tel: ${escapeHtml(activeDoc.demoPhone)}</div>
      </div>
      <div style="display:flex;gap:6px;flex-shrink:0;">
        <button type="button" class="btn-secondary-sm" id="mapPopupTalkBtn">Talk</button>
        <button type="button" class="btn-primary-sm" id="mapPopupProfileBtn">Profile</button>
      </div>
    `;
    document.getElementById('mapPopupTalkBtn').addEventListener('click', () => openDoctorModal(activeDoc.id, 'chat'));
    document.getElementById('mapPopupProfileBtn').addEventListener('click', () => openDoctorModal(activeDoc.id, 'overview'));
  } else {
    routeLine.classList.add('hidden');
    popup.classList.add('hidden');
  }
}

function renderFinder() {
  renderCategories();
  renderNearbyAreaPills();
  const filtered = getFilteredDoctors();
  renderDoctorCards(filtered);
  renderRuralMap(filtered);
}

// Create Appointment / Custom Schedule
function createAppointment({ doctorId, date, time, mode, frequency, notes }) {
  const doc = state.doctors.find((d) => d.id === doctorId);
  if (!doc) return;

  const apt = {
    id: `apt-${Date.now()}`,
    doctorId: doc.id,
    doctorName: doc.name,
    specialty: doc.specialty,
    clinic: doc.clinic,
    areaName: doc.areaName,
    demoPhone: doc.demoPhone,
    date,
    time,
    mode,
    frequency: frequency || 'One-time',
    notes: notes || '',
    status: 'Confirmed',
    sharedProfile: state.profile ? structuredClone(state.profile) : null
  };

  state.appointments.unshift(apt);
  saveJson(STORAGE_KEYS.appointments, state.appointments);
  renderTopBadges();
  renderScheduleView();

  addNotification(
    `Appointment confirmed with ${doc.name} on ${date} at ${time} (${mode}). Your age/height/weight & symptoms were shared.`
  );
  showToast(`Booked with ${doc.name} on ${date} at ${time}!`);
}

// Render Schedule / Appointments View
function renderScheduleView() {
  const catSelect = document.getElementById('schedCategorySelect');
  const docSelect = document.getElementById('schedDoctorSelect');
  const timeSelect = document.getElementById('schedTimeSelect');
  const dateInput = document.getElementById('schedDateInput');

  if (!catSelect.options.length) {
    catSelect.innerHTML = CATEGORIES.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join('');
    timeSelect.innerHTML = TIME_SLOTS.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
    dateInput.min = todayIso(0);
    dateInput.value = todayIso(1);
    populateScheduleDoctorOptions();
  }

  document.getElementById('schedSharedVitalsPreview').innerHTML = `
    <strong>Auto-attached to this schedule:</strong> ${escapeHtml(getPatientVitalsSummaryText())}
  `;

  const listEl = document.getElementById('appointmentsListContainer');
  const filtered = state.appointments.filter((a) =>
    state.scheduleFilter === 'all' ? true : a.status === state.scheduleFilter
  );

  if (!filtered.length) {
    listEl.innerHTML = `<div class="empty-state">No appointments in this filter yet. Book a doctor or create a custom schedule on the left.</div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((apt) => {
      const vitalsText = apt.sharedProfile
        ? `${apt.sharedProfile.age}y · ${apt.sharedProfile.height}cm · ${apt.sharedProfile.weight}kg · ${(apt.sharedProfile.symptoms || []).join(', ') || 'No symptoms'}`
        : getPatientVitalsSummaryText();

      return `
        <article class="apt-card">
          <div class="apt-card-top">
            <div>
              <strong style="font-size:0.95rem;">${escapeHtml(apt.doctorName)}</strong>
              <span style="font-size:0.77rem;color:#5c6b80;"> · ${escapeHtml(apt.specialty)}</span>
              <div style="font-size:0.76rem;color:#0b6bcb;font-weight:600;margin-top:2px;">
                ${escapeHtml(apt.clinic)} (${escapeHtml(apt.areaName)}) · 📞 ${escapeHtml(apt.demoPhone)} (Demo)
              </div>
            </div>
            <span class="apt-status ${escapeHtml(apt.status)}">${escapeHtml(apt.status)}</span>
          </div>

          <div class="apt-meta">
            <span>📅 <strong>${escapeHtml(apt.date)}</strong></span>
            <span>⏰ <strong>${escapeHtml(apt.time)}</strong></span>
            <span>🏥 ${escapeHtml(apt.mode)}</span>
            <span>🔁 ${escapeHtml(apt.frequency)}</span>
          </div>

          <div style="margin-top:7px;font-size:0.74rem;color:#475569;background:#f1f6fd;padding:6px 10px;border-radius:8px;">
            <strong>Shared Profile:</strong> ${escapeHtml(vitalsText)}
          </div>
          ${apt.notes ? `<div style="margin-top:5px;font-size:0.75rem;color:#64748b;">Notes: ${escapeHtml(apt.notes)}</div>` : ''}

          <div class="apt-actions">
            <button type="button" class="btn-secondary-sm" data-apt-chat="${apt.doctorId}">Talk to Doctor</button>
            <button type="button" class="btn-ghost-sm" data-apt-review="${apt.doctorId}">Rate &amp; Review</button>
            ${
              apt.status === 'Confirmed'
                ? `<button type="button" class="btn-ghost-sm" data-apt-complete="${apt.id}">Mark Completed</button>
                   <button type="button" class="btn-danger-sm" data-apt-cancel="${apt.id}">Cancel</button>`
                : ''
            }
          </div>
        </article>
      `;
    })
    .join('');

  listEl.querySelectorAll('[data-apt-chat]').forEach((b) =>
    b.addEventListener('click', () => openDoctorModal(b.dataset.aptChat, 'chat'))
  );
  listEl.querySelectorAll('[data-apt-review]').forEach((b) =>
    b.addEventListener('click', () => openDoctorModal(b.dataset.aptReview, 'reviews'))
  );
  listEl.querySelectorAll('[data-apt-complete]').forEach((b) =>
    b.addEventListener('click', () => {
      const item = state.appointments.find((a) => a.id === b.dataset.aptComplete);
      if (item) {
        item.status = 'Completed';
        saveJson(STORAGE_KEYS.appointments, state.appointments);
        renderTopBadges();
        renderScheduleView();
        addNotification(`Visit with ${item.doctorName} marked completed. You can now rate your experience.`);
      }
    })
  );
  listEl.querySelectorAll('[data-apt-cancel]').forEach((b) =>
    b.addEventListener('click', () => {
      const item = state.appointments.find((a) => a.id === b.dataset.aptCancel);
      if (item) {
        item.status = 'Cancelled';
        saveJson(STORAGE_KEYS.appointments, state.appointments);
        renderTopBadges();
        renderScheduleView();
        addNotification(`Appointment with ${item.doctorName} on ${item.date} was cancelled.`);
      }
    })
  );
}

function populateScheduleDoctorOptions() {
  const catId = document.getElementById('schedCategorySelect').value || 'all';
  const docSelect = document.getElementById('schedDoctorSelect');
  const docs = state.doctors.filter((d) => catId === 'all' || d.category === catId);
  docSelect.innerHTML = docs
    .map((d) => `<option value="${d.id}">${escapeHtml(d.name)} — ${escapeHtml(d.areaName)} (${d.distanceKm} km)</option>`)
    .join('');
}

// Doctor Profile, Talk/Chat, and Patient Reviews Modal
function openDoctorModal(docId, tab = 'overview') {
  const doc = state.doctors.find((d) => d.id === docId);
  if (!doc) return;
  state.modalDoctorId = docId;
  state.modalTab = tab;

  const avg = computeDoctorRating(doc);
  document.getElementById('docModalHeader').innerHTML = `
    <div class="doc-avatar-wrap" style="width:64px;height:64px;">${getDoctorAvatarSvg(doc)}</div>
    <div>
      <h2 id="docModalName" style="margin:0;">${escapeHtml(doc.name)}</h2>
      <div style="font-size:0.83rem;color:#5c6b80;">${escapeHtml(doc.specialty)} · ${escapeHtml(doc.clinic)}</div>
      <div style="font-size:0.78rem;margin-top:4px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
        <span>★ <strong>${avg.toFixed(1)}</strong> (${doc.reviews.length} patient reviews)</span>
        <span style="color:#0b6bcb;font-weight:700;">📞 ${escapeHtml(doc.demoPhone)} (Demo)</span>
      </div>
    </div>
  `;

  document.getElementById('docModalSharedBanner').innerHTML = `
    ✓ <strong>Your Profile Is Already Shared with ${escapeHtml(doc.name)}:</strong> ${escapeHtml(getPatientVitalsSummaryText())}
  `;

  // Initialize chat thread with patient details if empty
  if (!state.chats[doc.id]) {
    const syms = state.profile?.symptoms?.length ? state.profile.symptoms.join(', ') : 'general wellness check';
    const vitalsStr = state.profile
      ? `Age ${state.profile.age}, Height ${state.profile.height} cm, Weight ${state.profile.weight} kg`
      : 'your health profile';
    state.chats[doc.id] = [
      {
        role: 'system',
        text: `Shared automatically: ${vitalsStr} · Symptoms: ${syms}`
      },
      {
        role: 'doctor',
        text: `Hello${state.profile?.name ? ' ' + state.profile.name : ''}! I have already reviewed your details (${vitalsStr}) and symptoms (${syms}). How can I help you today?`
      }
    ];
    saveJson(STORAGE_KEYS.chats, state.chats);
  }

  switchDoctorModalTab(tab);
  document.getElementById('doctorModal').classList.remove('hidden');
}

function switchDoctorModalTab(tab) {
  state.modalTab = tab;
  document.querySelectorAll('[data-doc-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.docTab === tab);
  });

  const doc = state.doctors.find((d) => d.id === state.modalDoctorId);
  if (!doc) return;

  const overviewEl = document.getElementById('docTabOverview');
  const chatEl = document.getElementById('docTabChat');
  const reviewsEl = document.getElementById('docTabReviews');

  overviewEl.classList.toggle('hidden', tab !== 'overview');
  chatEl.classList.toggle('hidden', tab !== 'chat');
  reviewsEl.classList.toggle('hidden', tab !== 'reviews');

  if (tab === 'overview') {
    overviewEl.innerHTML = `
      <div style="display:grid;gap:14px;">
        <p style="font-size:0.86rem;line-height:1.55;color:#334155;">${escapeHtml(doc.bio)}</p>
        <div class="form-row-2" style="background:#f8fbff;padding:14px;border-radius:12px;border:1px solid #e4edf8;font-size:0.81rem;">
          <div><strong>Rural Clinic:</strong><br/>${escapeHtml(doc.clinic)}<br/><span style="color:#64748b;">${escapeHtml(doc.address)} (${doc.distanceKm} km)</span></div>
          <div><strong>Demo Contact &amp; Languages:</strong><br/>📞 ${escapeHtml(doc.demoPhone)} (Demo)<br/><span style="color:#64748b;">Speaks: ${escapeHtml(doc.languages.join(', '))}</span></div>
        </div>
        <div>
          <strong style="font-size:0.83rem;">Available Schedule Days:</strong>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
            ${doc.scheduleDays.map((d) => `<span class="chip-blue">${escapeHtml(d)}</span>`).join('')}
          </div>
        </div>
        <div>
          <strong style="font-size:0.83rem;">Quick Book This Doctor:</strong>
          <div class="doc-booking-bar" style="margin-top:8px;">
            <label class="booking-input-box"><span>Date:</span><input type="date" id="modalQuickDate" min="${todayIso(0)}" value="${todayIso(1)}" /></label>
            <label class="booking-input-box"><span>Time:</span>
              <select id="modalQuickTime">
                ${doc.availableSlots.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}
              </select>
            </label>
            <button type="button" class="find-doctor-btn" style="height:36px;padding:0 16px;font-size:0.79rem;" id="modalQuickBookBtn">Book Now</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('modalQuickBookBtn').addEventListener('click', () => {
      const date = document.getElementById('modalQuickDate').value;
      const time = document.getElementById('modalQuickTime').value;
      if (!date || !time) return;
      createAppointment({
        doctorId: doc.id,
        date,
        time,
        mode: doc.onlineConsultation ? 'Online Consultation' : 'In-Clinic Visit',
        frequency: 'One-time',
        notes: state.profile?.notes || ''
      });
    });
  }

  if (tab === 'chat') {
    const messages = state.chats[doc.id] || [];
    chatEl.innerHTML = `
      <div class="chat-box" id="docChatBox">
        ${messages
          .map((m) => `<div class="chat-msg ${escapeHtml(m.role)}">${escapeHtml(m.text)}</div>`)
          .join('')}
      </div>      <form class="chat-input-row" id="docChatForm">
        <input type="text" id="docChatInput" placeholder="Ask ${escapeHtml(doc.name)} about your symptoms or schedule..." required />
        <button type="submit" class="find-doctor-btn" style="height:38px;">Send</button>
      </form>
    `;
    const box = document.getElementById('docChatBox');
    box.scrollTop = box.scrollHeight;

    document.getElementById('docChatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('docChatInput');
      const text = input.value.trim();
      if (!text) return;
      state.chats[doc.id].push({ role: 'patient', text });
      input.value = '';
      saveJson(STORAGE_KEYS.chats, state.chats);
      switchDoctorModalTab('chat');

      setTimeout(() => {
        const syms = state.profile?.symptoms?.length ? state.profile.symptoms.join(', ') : 'your current checkup';
        const reply = `Thanks for updating me. Keeping your profile (${state.profile?.age || '--'} yrs, ${state.profile?.weight || '--'} kg) and ${syms} in mind, I recommend booking our ${doc.availableSlots[0]} slot or calling our rural desk at ${doc.demoPhone} (Demo) if symptoms worsen.`;
        state.chats[doc.id].push({ role: 'doctor', text: reply });
        saveJson(STORAGE_KEYS.chats, state.chats);
        if (state.modalDoctorId === doc.id && state.modalTab === 'chat') {
          switchDoctorModalTab('chat');
        }
        addNotification(`New message from ${doc.name}.`);
      }, 500);
    });
  }

  if (tab === 'reviews') {
    reviewsEl.innerHTML = `
      <div style="margin-bottom:16px;max-height:220px;overflow-y:auto;">
        ${doc.reviews
          .map(
            (r) => `
          <div class="review-item">
            <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;">
              <strong>${escapeHtml(r.author)}</strong>
              <span><strong style="color:#f59e0b;">★ ${Number(r.rating).toFixed(1)}</strong> · <span style="color:#8b99ad;">${escapeHtml(r.date)}</span></span>
            </div>
            <p style="font-size:0.8rem;color:#475569;line-height:1.45;">${escapeHtml(r.comment)}</p>
          </div>
        `
          )
          .join('')}
      </div>
      <form id="addReviewForm" class="stack-form" style="background:#f8fbff;padding:14px;border-radius:12px;border:1px solid #e4edf8;">
        <strong style="font-size:0.86rem;">Leave a Patient Review (Updates Doctor Rating)</strong>
        <div class="star-picker" id="reviewStarPicker">
          ${[1, 2, 3, 4, 5]
            .map(
              (n) => `<button type="button" class="star-pick-btn ${n <= state.pendingReviewRating ? 'active' : ''}" data-star="${n}">★</button>`
            )
            .join('')}
        </div>
        <textarea id="reviewCommentInput" rows="2" placeholder="Share your experience with ${escapeHtml(doc.name)}..." required></textarea>
        <button type="submit" class="btn-primary-sm" style="align-self:flex-start;padding:8px 16px;">Submit Review</button>
      </form>
    `;

    reviewsEl.querySelectorAll('[data-star]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.pendingReviewRating = Number(btn.dataset.star);
        switchDoctorModalTab('reviews');
      });
    });

    document.getElementById('addReviewForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const comment = document.getElementById('reviewCommentInput').value.trim();
      if (!comment) return;
      doc.reviews.unshift({
        id: `rev-${Date.now()}`,
        author: state.profile?.name || 'Verified Patient',
        rating: state.pendingReviewRating,
        date: todayIso(0),
        comment
      });
      saveJson(STORAGE_KEYS.doctors, state.doctors);
      renderFinder();
      openDoctorModal(doc.id, 'reviews');
      addNotification(`Thank you! Your ${state.pendingReviewRating}★ review updated ${doc.name}'s rating to ${computeDoctorRating(doc).toFixed(1)}.`);
      showToast(`Review submitted — ${doc.name} is now rated ${computeDoctorRating(doc).toFixed(1)} ★`);
    });
  }
}

// Notifications & Badges
function renderTopBadges() {
  document.getElementById('savedCountBadge').textContent = String(state.favorites.length);
  const upcomingCount = state.appointments.filter((a) => a.status === 'Confirmed').length;
  document.getElementById('navScheduleCount').textContent = String(upcomingCount);
}

function renderNotifications() {
  const unread = state.notifications.filter((n) => n.unread).length;
  const badge = document.getElementById('notifCountBadge');
  badge.textContent = String(unread);
  badge.style.display = unread > 0 ? 'inline-flex' : 'none';

  document.getElementById('notifUnreadText').textContent = unread
    ? `${unread} unread notification${unread === 1 ? '' : 's'}`
    : 'All caught up';

  const listEl = document.getElementById('notifList');
  if (!state.notifications.length) {
    listEl.innerHTML = `<div style="padding:18px;text-align:center;color:#8b99ad;font-size:0.8rem;">No notifications yet.</div>`;
    return;
  }

  listEl.innerHTML = state.notifications
    .map(
      (n) => `
      <div class="notif-item ${n.unread ? 'unread' : ''}" data-notif-id="${n.id}">
        <span class="notif-dot"></span>
        <div>
          <div class="notif-title">${escapeHtml(n.title)}</div>
          <div class="notif-time">${escapeHtml(n.time)}</div>
        </div>
      </div>
    `
    )
    .join('');

  listEl.querySelectorAll('.notif-item').forEach((item) => {
    item.addEventListener('click', () => {
      const target = state.notifications.find((n) => n.id === item.dataset.notifId);
      if (target) {
        target.unread = false;
        saveJson(STORAGE_KEYS.notifications, state.notifications);
        renderNotifications();
      }
    });
  });
}

// Navigation View Switcher
function switchView(viewName) {
  state.activeView = viewName;
  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('hidden', sec.id !== `view-${viewName}`);
  });
  document.querySelectorAll('.main-nav .nav-link').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
  if (viewName === 'schedule') {
    renderScheduleView();
  }
}

function syncGlobalDateTimeLabel() {
  const btn = document.getElementById('searchDateTimeBtn');
  const label = document.getElementById('searchDateTimeLabel');
  if (state.globalDate || state.globalTime) {
    label.textContent = [state.globalDate, state.globalTime].filter(Boolean).join(' · ');
    btn.classList.add('has-value');
  } else {
    label.textContent = 'Select date and time';
    btn.classList.remove('has-value');
  }
}

// Wire All Global Events
function bindEvents() {
  // Navigation
  document.querySelectorAll('.main-nav .nav-link').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
  document.getElementById('brandHomeBtn').addEventListener('click', (e) => {
    e.preventDefault();
    switchView('finder');
  });
  document.getElementById('openFinderFromSchedule').addEventListener('click', () => switchView('finder'));
  document.querySelectorAll('[data-jump-finder]').forEach((btn) =>
    btn.addEventListener('click', () => switchView('finder'))
  );

  // Notifications Popover
  const notifBellBtn = document.getElementById('notifBellBtn');
  const notifPopover = document.getElementById('notifPopover');
  notifBellBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    notifPopover.classList.toggle('hidden');
  });
  document.getElementById('markAllReadBtn').addEventListener('click', () => {
    state.notifications.forEach((n) => (n.unread = false));
    saveJson(STORAGE_KEYS.notifications, state.notifications);
    renderNotifications();
  });

  // Saved Filter Toggle
  document.getElementById('savedFilterBtn').addEventListener('click', (e) => {
    state.filterSavedOnly = !state.filterSavedOnly;
    e.currentTarget.classList.toggle('active', state.filterSavedOnly);
    switchView('finder');
    renderFinder();
  });

  // Search Bar
  document.getElementById('searchQueryInput').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderFinder();
  });

  const locInput = document.getElementById('searchLocationInput');
  const locSug = document.getElementById('locationSuggestions');
  locInput.addEventListener('input', (e) => {
    state.searchLocation = e.target.value;
    const val = state.searchLocation.trim().toLowerCase();
    const matches = RURAL_LOCATIONS.filter(
      (l) => !val || l.name.toLowerCase().includes(val) || l.region.toLowerCase().includes(val)
    );
    if (matches.length) {
      locSug.innerHTML = matches
        .map(
          (l) => `<div class="location-suggestion-item" data-pick-loc="${escapeHtml(l.name)}" data-pick-id="${l.id}"><span>${escapeHtml(l.name)}</span><span style="color:#8b99ad;">~${l.distanceBase} km</span></div>`
        )
        .join('');
      locSug.classList.remove('hidden');
      locSug.querySelectorAll('[data-pick-loc]').forEach((el) => {
        el.addEventListener('click', () => {
          state.searchLocation = el.dataset.pickLoc;
          state.selectedAreaId = el.dataset.pickId;
          locInput.value = state.searchLocation;
          locSug.classList.add('hidden');
          renderFinder();
        });
      });
    } else {
      locSug.classList.add('hidden');
    }
    renderFinder();
  });

  document.getElementById('detectNearbyBtn').addEventListener('click', () => {
    const areaId = state.profile?.areaId || 'greenfield';
    const area = RURAL_LOCATIONS.find((l) => l.id === areaId) || RURAL_LOCATIONS[0];
    state.selectedAreaId = area.id;
    state.searchLocation = '';
    state.radiusKm = 8;
    locInput.value = '';
    document.getElementById('radiusSelect').value = '8';
    renderFinder();
    showToast(`Showing doctors within 8 km of ${area.name}`);
  });

  document.getElementById('radiusSelect').addEventListener('change', (e) => {
    state.radiusKm = Number(e.target.value);
    renderFinder();
  });

  // Global Date & Time Dropdown
  const globalTimeSelect = document.getElementById('globalTimeInput');
  TIME_SLOTS.forEach((slot) => {
    const opt = document.createElement('option');
    opt.value = slot;
    opt.textContent = slot;
    globalTimeSelect.appendChild(opt);
  });
  document.getElementById('globalDateInput').min = todayIso(0);

  document.getElementById('searchDateTimeBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('searchDateTimeDropdown').classList.toggle('hidden');
  });
  document.getElementById('applyGlobalDateTime').addEventListener('click', () => {
    state.globalDate = document.getElementById('globalDateInput').value;
    state.globalTime = document.getElementById('globalTimeInput').value;
    syncGlobalDateTimeLabel();
    document.getElementById('searchDateTimeDropdown').classList.add('hidden');
    renderFinder();
  });
  document.getElementById('clearGlobalDateTime').addEventListener('click', () => {
    state.globalDate = '';
    state.globalTime = '';
    document.getElementById('globalDateInput').value = '';
    document.getElementById('globalTimeInput').value = '';
    syncGlobalDateTimeLabel();
    document.getElementById('searchDateTimeDropdown').classList.add('hidden');
    renderFinder();
  });

  document.getElementById('doctorSearchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    locSug.classList.add('hidden');
    renderFinder();
  });

  // Online & Home Visit Toggles
  document.getElementById('filterOnlineBtn').addEventListener('click', (e) => {
    state.filterOnline = !state.filterOnline;
    e.currentTarget.classList.toggle('active', state.filterOnline);
    renderFinder();
  });
  document.getElementById('filterHomeVisitBtn').addEventListener('click', (e) => {
    state.filterHomeVisit = !state.filterHomeVisit;
    e.currentTarget.classList.toggle('active', state.filterHomeVisit);
    renderFinder();
  });

  // Map Controls
  document.getElementById('mapZoomInBtn').addEventListener('click', () => {
    state.mapZoom = Math.min(1.45, Number((state.mapZoom + 0.15).toFixed(2)));
    document.getElementById('ruralMapSvg').style.transform = `scale(${state.mapZoom})`;
  });
  document.getElementById('mapZoomOutBtn').addEventListener('click', () => {
    state.mapZoom = Math.max(0.9, Number((state.mapZoom - 0.15).toFixed(2)));
    document.getElementById('ruralMapSvg').style.transform = `scale(${state.mapZoom})`;
  });
  document.getElementById('mapCenterBtn').addEventListener('click', () => {
    state.mapZoom = 1;
    document.getElementById('ruralMapSvg').style.transform = 'scale(1)';
  });

  // Profile Triggers
  document.getElementById('openProfileBtn').addEventListener('click', openProfileModal);
  document.getElementById('heroProfileChip').addEventListener('click', openProfileModal);

  // Onboarding Form Events
  document.getElementById('onbHeight').addEventListener('input', updateOnbBmi);
  document.getElementById('onbWeight').addEventListener('input', updateOnbBmi);
  document.getElementById('onbAddSymptomBtn').addEventListener('click', () => {
    const input = document.getElementById('onbCustomSymptom');
    const val = input.value.trim();
    if (!val) return;
    if (!onboardingSelectedSymptoms.includes(val)) onboardingSelectedSymptoms.push(val);
    input.value = '';
    const refreshOnb = () => {
      renderSymptomChips(document.getElementById('onbSymptomsChips'), onboardingSelectedSymptoms, (sym) => {
        onboardingSelectedSymptoms = onboardingSelectedSymptoms.includes(sym)
          ? onboardingSelectedSymptoms.filter((s) => s !== sym)
          : [...onboardingSelectedSymptoms, sym];
        refreshOnb();
      });
    };
    refreshOnb();
  });

  document.getElementById('onboardingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const age = Number(document.getElementById('onbAge').value);
    const height = Number(document.getElementById('onbHeight').value);
    const weight = Number(document.getElementById('onbWeight').value);
    const areaId = document.getElementById('onbArea').value;

    state.profile = {
      name: document.getElementById('onbName').value.trim() || 'Alex Rivera',
      age,
      height,
      weight,
      areaId,
      bloodGroup: state.profile?.bloodGroup || 'O+',
      symptoms: [...onboardingSelectedSymptoms],
      notes: state.profile?.notes || ''
    };
    state.selectedAreaId = areaId;
    saveJson(STORAGE_KEYS.profile, state.profile);
    document.getElementById('onboardingModal').classList.add('hidden');
    renderProfileHeaderIndicators();
    renderFinder();
    addNotification(
      `Health profile saved (${age}y, ${height}cm, ${weight}kg). All doctors you talk to now have your details.`
    );
    showToast('Profile updated and synced with all doctors!');
  });

  // Profile Edit Form Events
  document.getElementById('profAddSymptomBtn').addEventListener('click', () => {
    const input = document.getElementById('profCustomSymptom');
    const val = input.value.trim();
    if (!val) return;
    if (!profileEditSymptoms.includes(val)) profileEditSymptoms.push(val);
    input.value = '';
    const refreshProf = () => {
      renderSymptomChips(document.getElementById('profSymptomsChips'), profileEditSymptoms, (sym) => {
        profileEditSymptoms = profileEditSymptoms.includes(sym)
          ? profileEditSymptoms.filter((s) => s !== sym)
          : [...profileEditSymptoms, sym];
        refreshProf();
      });
    };
    refreshProf();
  });

  document.getElementById('profileEditForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.profile = {
      name: document.getElementById('profName').value.trim() || 'Alex Rivera',
      age: Number(document.getElementById('profAge').value),
      height: Number(document.getElementById('profHeight').value),
      weight: Number(document.getElementById('profWeight').value),
      areaId: document.getElementById('profArea').value,
      bloodGroup: document.getElementById('profBloodGroup').value,
      notes: document.getElementById('profNotes').value.trim(),
      symptoms: [...profileEditSymptoms]
    };
    state.selectedAreaId = state.profile.areaId;
    // Reset cached doctor intros so next chat reflects latest profile if not chatted yet
    saveJson(STORAGE_KEYS.profile, state.profile);
    renderProfileHeaderIndicators();
    document.getElementById('doctorFacingPreview').innerHTML = renderSharedDoctorSummaryHtml();
    renderFinder();
    addNotification('Your health profile & current symptoms were updated across all doctors.');
    showToast('My Profile updated & shared with doctors!');
  });

  document.getElementById('reopenOnboardingBtn').addEventListener('click', () => {
    document.getElementById('profileModal').classList.add('hidden');
    openOnboardingModal();
  });

  // Custom Schedule Form Events
  document.getElementById('schedCategorySelect').addEventListener('change', populateScheduleDoctorOptions);
  document.getElementById('customScheduleForm').addEventListener('submit', (e) => {
    e.preventDefault();
    createAppointment({
      doctorId: document.getElementById('schedDoctorSelect').value,
      date: document.getElementById('schedDateInput').value,
      time: document.getElementById('schedTimeSelect').value,
      mode: document.getElementById('schedModeSelect').value,
      frequency: document.getElementById('schedFrequencySelect').value,
      notes: document.getElementById('schedNotesInput').value.trim()
    });
    document.getElementById('schedNotesInput').value = '';
  });

  document.querySelectorAll('[data-sched-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.scheduleFilter = btn.dataset.schedFilter;
      document.querySelectorAll('[data-sched-filter]').forEach((b) =>
        b.classList.toggle('active', b.dataset.schedFilter === state.scheduleFilter)
      );
      renderScheduleView();
    });
  });

  // Doctor Modal Tabs
  document.querySelectorAll('[data-doc-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchDoctorModalTab(btn.dataset.docTab));
  });

  // Close Modals
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.closeModal).classList.add('hidden');
    });
  });

  // Close Popovers on Outside Click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.notif-wrapper')) {
      notifPopover.classList.add('hidden');
    }
    if (!e.target.closest('.date-time-popover-anchor')) {
      document.getElementById('searchDateTimeDropdown').classList.add('hidden');
    }
    if (!e.target.closest('.location-anchor')) {
      locSug.classList.add('hidden');
    }
  });
}

// Boot Application
function init() {
  initState();
  bindEvents();
  renderProfileHeaderIndicators();
  renderTopBadges();
  renderNotifications();
  renderFinder();

  // Firstly ask age, height, and weight when opening the website if no profile exists yet
  if (!state.profile) {
    openOnboardingModal();
  }
}

init();