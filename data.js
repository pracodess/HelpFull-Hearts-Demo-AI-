// Rural-area doctors, categories, rural locations, and symptoms catalog for Helpful Hearts

export const CATEGORIES = [
  { id: 'all', label: 'All Doctors', icon: 'grid' },
  { id: 'general', label: 'General', icon: 'stethoscope' },
  { id: 'dentist', label: 'Dentist', icon: 'tooth' },
  { id: 'surgeon', label: 'Surgeon', icon: 'surgeon' },
  { id: 'cardiologist', label: 'Cardiologist', icon: 'cardio' },
  { id: 'optometrist', label: 'Optometrist', icon: 'eye' },
  { id: 'neurologist', label: 'Neurologist', icon: 'brain' },
  { id: 'pediatrician', label: 'Pediatrician', icon: 'baby' }
];

export const RURAL_LOCATIONS = [
  { id: 'greenfield', name: 'Greenfield Village', region: 'North Valley', coords: { x: 64, y: 42 }, distanceBase: 1.2 },
  { id: 'oakridge', name: 'Oakridge Valley', region: 'West Ridge', coords: { x: 26, y: 34 }, distanceBase: 4.8 },
  { id: 'riverbend', name: 'Riverbend PHC', region: 'East Creek', coords: { x: 80, y: 60 }, distanceBase: 6.1 },
  { id: 'maple', name: 'Maple Creek', region: 'South Meadows', coords: { x: 38, y: 74 }, distanceBase: 7.4 },
  { id: 'pinehurst', name: 'Pinehurst Rural', region: 'Highland', coords: { x: 18, y: 66 }, distanceBase: 9.2 },
  { id: 'sunmeadow', name: 'Sunset Meadows', region: 'Central Plains', coords: { x: 54, y: 24 }, distanceBase: 3.5 }
];

export const COMMON_SYMPTOMS = [
  'Fever',
  'Persistent Cough',
  'Headache',
  'Fatigue & Weakness',
  'Body / Joint Pain',
  'Chest Discomfort',
  'Shortness of Breath',
  'Dizziness',
  'Stomach Ache',
  'Toothache',
  'Blurred Vision',
  'Skin Rash',
  'High Blood Pressure',
  'Sore Throat'
];

export const TIME_SLOTS = [
  '09:00 AM',
  '09:45 AM',
  '10:30 AM',
  '11:15 AM',
  '12:00 PM',
  '02:00 PM',
  '03:15 PM',
  '04:30 PM',
  '05:45 PM'
];

export const INITIAL_DOCTORS = [
  {
    id: 'doc-luka',
    name: 'Dr. Luka Bavels',
    category: 'general',
    specialty: 'General Physician',
    clinic: 'Grand Rural Medical Centre',
    address: '31 Joralekon Rd, Greenfield Village',
    areaId: 'greenfield',
    areaName: 'Greenfield Village',
    distanceKm: 2.1,
    demoPhone: '+1 (555) 234-8910',
    onlineConsultation: true,
    homeVisit: true,
    experience: '12 yrs',
    languages: ['English', 'Spanish', 'Local Dialect'],
    scheduleDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    availableSlots: ['09:00 AM', '10:30 AM', '02:00 PM', '04:30 PM'],
    coords: { x: 56, y: 38 },
    avatarPalette: { bg: '#dbeafe', coat: '#1e293b', skin: '#f1c29b', hair: '#2c221e', accent: '#2563eb' },
    bio: 'Leads the Greenfield Primary Health Outreach team, providing accessible family medicine, fever & infection care, and home visits across surrounding farming villages.',
    reviews: [
      {
        id: 'rev-1',
        author: 'Martha Jenkins',
        rating: 5,
        date: '2026-11-18',
        comment: 'A very good and attentive doctor. Everything has been available to explain clearly for my parents in the village.'
      },
      {
        id: 'rev-2',
        author: 'Rohan Patel',
        rating: 5,
        date: '2026-11-10',
        comment: 'Came for a home visit during heavy rain and already checked my vitals and symptoms before arriving.'
      },
      {
        id: 'rev-3',
        author: 'Clara Benson',
        rating: 4.8,
        date: '2026-10-29',
        comment: 'Clear treatment plan and very affordable rural clinic consultation.'
      }
    ]
  },
  {
    id: 'doc-kate',
    name: 'Dr. Kate Furman',
    category: 'general',
    specialty: 'General Doctor',
    clinic: 'Grand Rural Medical Centre',
    address: '14 Mill Creek Way, Oakridge Valley',
    areaId: 'oakridge',
    areaName: 'Oakridge Valley',
    distanceKm: 4.5,
    demoPhone: '+1 (555) 391-4420',
    onlineConsultation: true,
    homeVisit: false,
    experience: '9 yrs',
    languages: ['English', 'Hindi'],
    scheduleDays: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'],
    availableSlots: ['09:45 AM', '11:15 AM', '03:15 PM', '05:45 PM'],
    coords: { x: 24, y: 26 },
    avatarPalette: { bg: '#e0f2fe', coat: '#ffffff', skin: '#f5cfa8', hair: '#4a3228', accent: '#0284c7' },
    bio: 'Focuses on preventive primary care, chronic condition management, and rapid telehealth triage for remote households in Oakridge Valley.',
    reviews: [
      {
        id: 'rev-4',
        author: 'Samuel Ortiz',
        rating: 5,
        date: '2026-11-21',
        comment: 'Recommended! Always explains the cause of the disease, and how to deal with it. Concerned with your health; does not require unnecessary tests.'
      },
      {
        id: 'rev-5',
        author: 'Anita Verma',
        rating: 4.6,
        date: '2026-11-04',
        comment: 'Very kind during our online consultation and gave exact dosage instructions.'
      }
    ]
  },
  {
    id: 'doc-elena',
    name: 'Dr. Elena Morales',
    category: 'general',
    specialty: 'Rural Family Physician',
    clinic: 'Riverbend Community PHC',
    address: '88 Riverbank Rd, Riverbend PHC',
    areaId: 'riverbend',
    areaName: 'Riverbend PHC',
    distanceKm: 5.9,
    demoPhone: '+1 (555) 482-1903',
    onlineConsultation: true,
    homeVisit: true,
    experience: '15 yrs',
    languages: ['English', 'Spanish'],
    scheduleDays: ['Tue', 'Wed', 'Thu', 'Sat'],
    availableSlots: ['09:00 AM', '12:00 PM', '02:00 PM', '04:30 PM'],
    coords: { x: 78, y: 63 },
    avatarPalette: { bg: '#ede9fe', coat: '#ffffff', skin: '#dca57e', hair: '#1f1b24', accent: '#4f46e5' },
    bio: 'Coordinates mobile health camps and maternal & elder home checkups across Riverbend and nearby hamlets.',
    reviews: [
      {
        id: 'rev-6',
        author: 'David K.',
        rating: 4.8,
        date: '2026-11-15',
        comment: 'Prompt home visit for my grandmother and followed up by phone two days later.'
      },
      {
        id: 'rev-7',
        author: 'Nadia Ali',
        rating: 4.7,
        date: '2026-10-19',
        comment: 'Thorough diagnosis and very patient with questions.'
      }
    ]
  },
  {
    id: 'doc-marcus',
    name: 'Dr. Marcus Vance',
    category: 'dentist',
    specialty: 'Rural Dental Surgeon',
    clinic: 'Maple Creek Dental Outreach',
    address: '5 Harvest Ln, Maple Creek',
    areaId: 'maple',
    areaName: 'Maple Creek',
    distanceKm: 6.8,
    demoPhone: '+1 (555) 610-7734',
    onlineConsultation: true,
    homeVisit: false,
    experience: '11 yrs',
    languages: ['English'],
    scheduleDays: ['Mon', 'Wed', 'Fri', 'Sat'],
    availableSlots: ['09:45 AM', '11:15 AM', '02:00 PM', '03:15 PM'],
    coords: { x: 40, y: 74 },
    avatarPalette: { bg: '#dcfce7', coat: '#ffffff', skin: '#8d5524', hair: '#18181b', accent: '#16a34a' },
    bio: 'Runs a solar-equipped rural dental clinic offering painless extractions, cavity care, and emergency toothache relief.',
    reviews: [
      {
        id: 'rev-8',
        author: 'Priya Nair',
        rating: 4.9,
        date: '2026-11-19',
        comment: 'Solved my severe toothache the same afternoon without having to travel 60 km to the city.'
      },
      {
        id: 'rev-9',
        author: 'George Holt',
        rating: 4.7,
        date: '2026-11-01',
        comment: 'Clean clinic and gentle care.'
      }
    ]
  },
  {
    id: 'doc-sarah',
    name: 'Dr. Sarah Lin',
    category: 'dentist',
    specialty: 'Preventive Dentist',
    clinic: 'Sunset Meadows Health Hub',
    address: '22 Prairie Ave, Sunset Meadows',
    areaId: 'sunmeadow',
    areaName: 'Sunset Meadows',
    distanceKm: 3.4,
    demoPhone: '+1 (555) 728-3309',
    onlineConsultation: true,
    homeVisit: true,
    experience: '7 yrs',
    languages: ['English', 'Mandarin'],
    scheduleDays: ['Mon', 'Tue', 'Thu', 'Fri'],
    availableSlots: ['10:30 AM', '12:00 PM', '03:15 PM', '05:45 PM'],
    coords: { x: 52, y: 20 },
    avatarPalette: { bg: '#fef3c7', coat: '#ffffff', skin: '#f3cfb3', hair: '#1e1b18', accent: '#d97706' },
    bio: 'Provides mobile dental checkups for rural schools and senior home-visit oral hygiene consultations.',
    reviews: [
      {
        id: 'rev-10',
        author: 'Hannah Kim',
        rating: 4.8,
        date: '2026-11-12',
        comment: 'Very gentle and gave great advice over video call before our in-clinic visit.'
      }
    ]
  },
  {
    id: 'doc-vikram',
    name: 'Dr. Vikram Mehta',
    category: 'surgeon',
    specialty: 'General & Trauma Surgeon',
    clinic: 'Pinehurst Regional Rural Hospital',
    address: '104 Pinehurst Rd, Pinehurst Rural',
    areaId: 'pinehurst',
    areaName: 'Pinehurst Rural',
    distanceKm: 8.9,
    demoPhone: '+1 (555) 844-5521',
    onlineConsultation: true,
    homeVisit: false,
    experience: '16 yrs',
    languages: ['English', 'Hindi', 'Gujarati'],
    scheduleDays: ['Mon', 'Tue', 'Wed', 'Fri'],
    availableSlots: ['09:00 AM', '11:15 AM', '02:00 PM'],
    coords: { x: 18, y: 66 },
    avatarPalette: { bg: '#e0e7ff', coat: '#0f766e', skin: '#c68642', hair: '#1f2937', accent: '#0d9488' },
    bio: 'Specializes in minor outpatient procedures, farm injury wound care, and post-surgical follow-ups for rural districts.',
    reviews: [
      {
        id: 'rev-11',
        author: 'Thomas Reed',
        rating: 5,
        date: '2026-11-20',
        comment: 'Saved my hand after a tractor accident. Always reviews patient details beforehand.'
      },
      {
        id: 'rev-12',
        author: 'Meena Devi',
        rating: 4.8,
        date: '2026-11-02',
        comment: 'Compassionate surgeon and clear post-op recovery schedule.'
      }
    ]
  },
  {
    id: 'doc-arjun',
    name: 'Dr. Arjun Rao',
    category: 'cardiologist',
    specialty: 'Rural Heart Specialist',
    clinic: 'Greenfield Cardiac Outreach',
    address: '42 Valley Center, Greenfield Village',
    areaId: 'greenfield',
    areaName: 'Greenfield Village',
    distanceKm: 2.8,
    demoPhone: '+1 (555) 903-1184',
    onlineConsultation: true,
    homeVisit: true,
    experience: '14 yrs',
    languages: ['English', 'Hindi', 'Telugu'],
    scheduleDays: ['Mon', 'Wed', 'Thu', 'Sat'],
    availableSlots: ['09:00 AM', '10:30 AM', '03:15 PM', '04:30 PM'],
    coords: { x: 70, y: 40 },
    avatarPalette: { bg: '#ffe4e6', coat: '#ffffff', skin: '#c68642', hair: '#111827', accent: '#e11d48' },
    bio: 'Brings portable ECG screening and blood-pressure management directly to rural clinics and elderly patients at home.',
    reviews: [
      {
        id: 'rev-13',
        author: 'Suresh Nair',
        rating: 5,
        date: '2026-11-22',
        comment: 'Checked my chest discomfort immediately and adjusted my BP medication safely.'
      },
      {
        id: 'rev-14',
        author: 'Betty Mills',
        rating: 4.9,
        date: '2026-11-08',
        comment: 'Having a cardiologist visit our village clinic is a lifesaver.'
      }
    ]
  },
  {
    id: 'doc-claire',
    name: 'Dr. Claire Beaumont',
    category: 'optometrist',
    specialty: 'Optometrist & Vision Care',
    clinic: 'ClearView Rural Eye Camp',
    address: '19 Oakridge Cross, Oakridge Valley',
    areaId: 'oakridge',
    areaName: 'Oakridge Valley',
    distanceKm: 5.1,
    demoPhone: '+1 (555) 319-6670',
    onlineConsultation: true,
    homeVisit: true,
    experience: '10 yrs',
    languages: ['English', 'French'],
    scheduleDays: ['Tue', 'Thu', 'Fri', 'Sat'],
    availableSlots: ['09:45 AM', '12:00 PM', '02:00 PM', '04:30 PM'],
    coords: { x: 31, y: 48 },
    avatarPalette: { bg: '#cffafe', coat: '#ffffff', skin: '#f1c29b', hair: '#92400e', accent: '#0891b2' },
    bio: 'Provides cataract screening, prescription glasses fitting, and diabetic eye checks for rural residents.',
    reviews: [
      {
        id: 'rev-15',
        author: 'Arthur Pendelton',
        rating: 4.8,
        date: '2026-11-16',
        comment: 'Diagnosed my blurred vision accurately and arranged affordable lenses.'
      }
    ]
  },
  {
    id: 'doc-noah',
    name: 'Dr. Noah Takahashi',
    category: 'neurologist',
    specialty: 'Neurologist & Migraine Care',
    clinic: 'Riverbend Tele-Neuro Clinic',
    address: '90 Riverbank Rd, Riverbend PHC',
    areaId: 'riverbend',
    areaName: 'Riverbend PHC',
    distanceKm: 6.4,
    demoPhone: '+1 (555) 572-9045',
    onlineConsultation: true,
    homeVisit: false,
    experience: '13 yrs',
    languages: ['English', 'Japanese'],
    scheduleDays: ['Mon', 'Wed', 'Fri'],
    availableSlots: ['10:30 AM', '02:00 PM', '04:30 PM', '05:45 PM'],
    coords: { x: 83, y: 46 },
    avatarPalette: { bg: '#f3e8ff', coat: '#1e293b', skin: '#f3cfb3', hair: '#111827', accent: '#7c3aed' },
    bio: 'Specializes in chronic headaches, dizziness, nerve pain, and remote neurological consultations for rural clinics.',
    reviews: [
      {
        id: 'rev-16',
        author: 'Rachel Green',
        rating: 4.9,
        date: '2026-11-14',
        comment: 'Finally got relief from weekly migraines without driving 2 hours into town.'
      }
    ]
  },
  {
    id: 'doc-amara',
    name: 'Dr. Amara Okafor',
    category: 'pediatrician',
    specialty: 'Rural Pediatrician',
    clinic: 'Maple Creek Children’s Clinic',
    address: '12 Orchard St, Maple Creek',
    areaId: 'maple',
    areaName: 'Maple Creek',
    distanceKm: 7.2,
    demoPhone: '+1 (555) 695-2188',
    onlineConsultation: true,
    homeVisit: true,
    experience: '11 yrs',
    languages: ['English'],
    scheduleDays: ['Mon', 'Tue', 'Thu', 'Sat'],
    availableSlots: ['09:00 AM', '10:30 AM', '12:00 PM', '03:15 PM'],
    coords: { x: 46, y: 80 },
    avatarPalette: { bg: '#fce7f3', coat: '#ffffff', skin: '#6f4225', hair: '#18181b', accent: '#db2777' },
    bio: 'Dedicated to rural child nutrition, immunizations, pediatric fevers, and parent guidance via home visits and telehealth.',
    reviews: [
      {
        id: 'rev-17',
        author: 'Priya S.',
        rating: 5,
        date: '2026-11-23',
        comment: 'Wonderful with children and always checks our symptom log right away.'
      }
    ]
  }
];