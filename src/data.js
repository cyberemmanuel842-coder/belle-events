// Central content for Belle Events Limited.
// Photos live in /public/photos (free Unsplash License stock). Swap them for
// Belle Events' own event photos by replacing the files with the same names.

export const photo = (name) => `./photos/${name}.jpg`

export const COMPANY = {
  name: 'Belle Events Limited',
  short: 'Belle Events',
  address: 'Nyerere Avenue, Mombasa, 80100, Kenya',
  phone: '+254 738 353 526',
  phoneHref: 'tel:+254738353526',
  whatsapp: '254722353526',
  whatsappDisplay: '+254 722 353 526',
  email: 'info@belleevents.net',
  instagram: 'https://www.instagram.com/belleeventsltd/',
  facebook: 'https://www.facebook.com/belleeventsltd/',
  maps: 'https://www.google.com/maps/search/?api=1&query=Nyerere+Avenue+Mombasa+Kenya',
}

export const SERVICES = [
  {
    slug: 'planning',
    img: 'table-setting',
    no: '01',
    title: 'Event Planning & Coordination',
    blurb: 'Budgets, vendors, run-of-show and a calm team on the day. We take it from the first idea to the last guest leaving.',
    to: '/planning',
    cta: 'See a sample timeline',
    accent: 'pink',
  },
  {
    slug: 'events',
    img: 'wedding-aisle',
    no: '02',
    title: 'Corporate, Weddings, Graduations & Birthdays',
    blurb: 'Conferences and launches, receptions, graduation parties and milestone birthdays, each laid out for the number of guests you expect.',
    to: '/configurator',
    cta: 'Build your event',
    accent: 'sky',
  },
  {
    slug: 'decor',
    img: 'draped-arch',
    no: '03',
    title: 'Decor Styling',
    blurb: 'Draping, floral arches, centrepieces and lighting. Choose a palette and share the moodboard link with your family or committee.',
    to: '/decor',
    cta: 'Style your palette',
    accent: 'pink',
  },
  {
    slug: 'sound',
    img: 'stage-truss',
    no: '04',
    title: 'Sound, PA & DJ',
    blurb: 'A PA system sized to your guest count and venue, wireless mics, and DJs who read the room, from Afrobeats to rhumba.',
    to: '/sound-dj',
    cta: 'Match your sound rig',
    accent: 'sky',
  },
  {
    slug: 'entertainment',
    img: 'saxophone',
    no: '05',
    title: 'Entertainment & Venue Sourcing',
    blurb: 'MCs, live bands, saxophonists, dancers and speakers, plus venues on the coast, in Nairobi and upcountry.',
    to: '/entertainment',
    to2: '/venues',
    cta: 'Meet the roster',
    cta2: 'Find a venue',
    accent: 'pink',
  },
]

export const PRESETS = {
  corporate: {
    id: 'corporate',
    img: 'panel-talk',
    label: 'Corporate Conference',
    short: 'Corporate',
    seats: 8,
    defaultGuests: 180,
    addons: { stage: true, led: true, dance: false, arch: false, dj: false, uplight: true },
    chair: '#1d1b22',
    chairMetal: 0.2,
    cloth: '#f4f1ec',
    tagline: 'Product launches, AGMs, conferences and gala dinners',
  },
  wedding: {
    id: 'wedding',
    img: 'ballroom',
    label: 'Wedding Reception',
    short: 'Wedding',
    seats: 10,
    defaultGuests: 250,
    addons: { stage: true, led: false, dance: true, arch: true, dj: true, uplight: true },
    chair: '#d9b46a',
    chairMetal: 0.85,
    cloth: '#fbf6ef',
    tagline: 'Garden ceremonies, beach vows and evening receptions',
  },
  graduation: {
    id: 'graduation',
    img: 'graduation',
    label: 'Graduation Party',
    short: 'Graduation',
    seats: 10,
    defaultGuests: 120,
    addons: { stage: true, led: false, dance: true, arch: false, dj: true, uplight: false },
    chair: '#c9ced8',
    chairMetal: 0.7,
    cloth: '#eef4fb',
    tagline: 'Celebrations for graduates, with family, speeches and a dance floor',
  },
  birthday: {
    id: 'birthday',
    img: 'birthday-table',
    label: 'Birthday Party',
    short: 'Birthday',
    seats: 10,
    defaultGuests: 60,
    addons: { stage: false, led: false, dance: true, arch: true, dj: true, uplight: true },
    chair: '#f7f3f6',
    chairMetal: 0.1,
    cloth: '#fff1f8',
    tagline: 'Milestone birthdays, surprise parties and themed nights',
  },
}

export const ADDONS = [
  { id: 'stage', img: 'stage-truss', label: 'Stage platform', note: 'Size follows your guest count' },
  { id: 'led', img: 'led-screen', label: 'LED video wall', note: 'P3.9 panels, content playback' },
  { id: 'dance', img: 'dance-floor', label: 'Dance floor', note: 'Gloss or LED tiles' },
  { id: 'arch', img: 'draped-arch', label: 'Draping arch', note: 'Florals and fabric to your palette' },
  { id: 'dj', img: 'dj-stage', label: 'DJ booth', note: 'Branded booth front with LED' },
  { id: 'uplight', img: 'uplighting', label: 'Uplighting rig', note: 'Wireless uplights, colour to suit' },
]

export const DRAPES = [
  { id: 'blush', label: 'Blush Pink', hex: '#f4b8cf' },
  { id: 'fuchsia', label: 'Belle Fuchsia', hex: '#e8158f' },
  { id: 'ivory', label: 'Ivory', hex: '#f3ece1' },
  { id: 'champagne', label: 'Champagne Gold', hex: '#d8b98a' },
  { id: 'powder', label: 'Powder Blue', hex: '#a9d6f5' },
  { id: 'navy', label: 'Midnight Navy', hex: '#1f2a4a' },
  { id: 'emerald', label: 'Emerald', hex: '#1f6b52' },
  { id: 'noir', label: 'Noir', hex: '#16131a' },
]

export const ARCHES = [
  { id: 'draped', label: 'Draped Wooden Arch', note: 'Flowing fabric and cascading florals', img: 'draped-arch' },
  { id: 'pavilion', label: 'Garden Pavilion', note: 'Columns dressed in flowers and greenery', img: 'garden-pavilion' },
  { id: 'aisle', label: 'Floral Aisle', note: 'Tall flower stands lining the aisle', img: 'wedding-aisle' },
  { id: 'wall', label: 'Flower Wall', note: 'Full floral backdrop for photos', img: 'flowers' },
]

export const CENTREPIECES = [
  { id: 'runner', label: 'Low Garden Runner', img: 'long-table' },
  { id: 'coastal', label: 'Coastal Tablescape', img: 'beach-table' },
  { id: 'rustic', label: 'Rustic Wildflower', img: 'rustic-table' },
  { id: 'candle', label: 'Candles & Blooms', img: 'birthday-table' },
]

export const FLORALS = [
  { id: 'blushwhite', label: 'Blush & White', colors: ['#ffffff', '#f7c1d6', '#f2a0bd'] },
  { id: 'coastal', label: 'Coastal Tropical', colors: ['#ff8a4c', '#ff4f9a', '#ffd36b'] },
  { id: 'ivorygreen', label: 'Ivory & Greenery', colors: ['#fffaf0', '#cfe3c0', '#6e9b6a'] },
  { id: 'belle', label: 'Fuchsia & Sky (Belle)', colors: ['#ff1493', '#9fd8ff', '#ffd1e8'] },
]

export const LIGHT_PRESETS = [
  { id: 'amber', img: 'hero-reception', label: 'Warm Amber', colors: ['#ffae42', '#ff8a3d'], swatch: 'linear-gradient(135deg,#ffcf7a,#ff8a3d)' },
  { id: 'white', img: 'ballroom', label: 'Crisp White', colors: ['#f4f8ff', '#d6e6ff'], swatch: 'linear-gradient(135deg,#ffffff,#cfe2ff)' },
  { id: 'neon', img: 'uplighting', label: 'Club Neon', colors: ['#ff1fa0', '#38c6ff'], swatch: 'linear-gradient(135deg,#ff1fa0,#38c6ff)' },
]

export const REGIONS = [
  { id: 'coast', label: 'Mombasa & Coast' },
  { id: 'nairobi', label: 'Nairobi' },
  { id: 'upcountry', label: 'Upcountry' },
]

// Sample venues for the sourcing demo. Replace with Belle Events' real
// partner list before launch.
export const VENUES = [
  { id: 'v1', img: 'ballroom', name: 'Kilindini Grand Ballroom', area: 'Mombasa CBD', region: 'coast', setting: 'indoor', capacity: 600, parking: true, generator: true, curfew: 'None', tent: false, vibe: 'Chandeliers, high ceilings and AV in the hall' },
  { id: 'v2', img: 'string-lights', name: 'Baobab Terrace Gardens', area: 'Nyali', region: 'coast', setting: 'outdoor', capacity: 350, parking: true, generator: true, curfew: '23:00', tent: true, vibe: 'Lawns under old baobabs with an ocean breeze' },
  { id: 'v3', img: 'beach-table', name: 'Diani Palm Beach Lawn', area: 'Diani', region: 'coast', setting: 'outdoor', capacity: 220, parking: true, generator: true, curfew: '22:00', tent: true, vibe: 'Sunset vows on the sand, reception under the palms' },
  { id: 'v4', img: 'lakeside', name: 'Mtwapa Creekside Deck', area: 'Mtwapa', region: 'coast', setting: 'both', capacity: 150, parking: true, generator: false, curfew: '23:30', tent: true, vibe: 'A deck over the creek with a covered lounge' },
  { id: 'v5', img: 'lawn-chairs', name: 'Kilifi Moonrise Gardens', area: 'Kilifi', region: 'coast', setting: 'outdoor', capacity: 400, parking: true, generator: true, curfew: 'None', tent: true, vibe: 'Wide lawns, open sky and room to dance late' },
  { id: 'v6', img: 'courtyard', name: 'Old Town Courtyard', area: 'Mombasa Old Town', region: 'coast', setting: 'both', capacity: 90, parking: false, generator: false, curfew: '22:00', tent: false, vibe: 'Swahili arches and lanterns, suited to intimate dinners' },
  { id: 'v7', img: 'garden-pavilion', name: 'Watamu Dune Pavilion', area: 'Watamu', region: 'coast', setting: 'both', capacity: 260, parking: true, generator: true, curfew: '23:00', tent: true, vibe: 'An open-sided pavilion above the dunes' },
  { id: 'v8', img: 'wedding-aisle', name: 'Karen Acacia Gardens', area: 'Karen', region: 'nairobi', setting: 'outdoor', capacity: 500, parking: true, generator: true, curfew: '22:00', tent: true, vibe: 'Classic Nairobi garden ceremonies' },
  { id: 'v9', img: 'hall', name: 'Westlands Skyline Hall', area: 'Westlands', region: 'nairobi', setting: 'indoor', capacity: 450, parking: true, generator: true, curfew: 'None', tent: false, vibe: 'City views, suited to launches and galas' },
  { id: 'v10', img: 'toast', name: 'Runda Glasshouse', area: 'Runda', region: 'nairobi', setting: 'both', capacity: 180, parking: true, generator: true, curfew: '23:00', tent: true, vibe: 'Glass walls onto a manicured lawn' },
  { id: 'v11', img: 'conference', name: 'CBD Convention Suite', area: 'Nairobi CBD', region: 'nairobi', setting: 'indoor', capacity: 600, parking: true, generator: true, curfew: 'None', tent: false, vibe: 'A conference venue with breakout rooms' },
  { id: 'v12', img: 'acacia-sunset', name: 'Naivasha Lakeside Lawns', area: 'Naivasha', region: 'upcountry', setting: 'outdoor', capacity: 380, parking: true, generator: true, curfew: '23:00', tent: true, vibe: 'Lake views, fever trees and visiting hippos' },
  { id: 'v13', img: 'kilimanjaro', name: 'Nanyuki Mountain View Ranch', area: 'Nanyuki', region: 'upcountry', setting: 'both', capacity: 240, parking: true, generator: true, curfew: 'None', tent: true, vibe: 'Mountain views and a fireside after-party' },
  { id: 'v14', img: 'rustic-table', name: 'Nakuru Flamingo Hall', area: 'Nakuru', region: 'upcountry', setting: 'indoor', capacity: 320, parking: true, generator: false, curfew: '22:30', tent: false, vibe: 'A flexible hall for graduations and parties' },
  { id: 'v15', img: 'hero-reception', name: 'Eldoret Highlands Barn', area: 'Eldoret', region: 'upcountry', setting: 'both', capacity: 200, parking: true, generator: true, curfew: '23:00', tent: true, vibe: 'A rustic barn with festoon-lit lawns' },
]

// Sample roster for the demo. Replace names and photos with Belle
// Events' contracted talent before launch.
export const ACTS = [
  { id: 'a1', img: 'mic-stage', cat: 'MC', name: 'MC Baraka', blurb: 'Bilingual Swahili/English host for weddings and galas. Keeps the programme on time.', genre: 'afrobeats', hue: 330 },
  { id: 'a2', img: 'mic-crowd', cat: 'MC', name: 'MC Zawadi', blurb: 'Corporate emcee with an energetic style for launches and award nights.', genre: 'corporate', hue: 200 },
  { id: 'a3', img: 'band-guitar', cat: 'Live Band', name: 'Pwani Soul Collective', blurb: '7-piece band covering soul, rhumba, Afro-pop and the classics.', genre: 'rhumba', hue: 25 },
  { id: 'a4', img: 'concert-crowd', cat: 'Live Band', name: 'The Tusker Street Band', blurb: 'Afrobeats and Bongo covers band built for packed dance floors.', genre: 'afrobeats', hue: 45 },
  { id: 'a5', img: 'piano', cat: 'Live Band', name: 'Taarab Nights Ensemble', blurb: 'Coastal taarab with qanun, violin and vocals for dinners and receptions.', genre: 'soul', hue: 160 },
  { id: 'a6', img: 'saxophone', cat: 'Saxophonist', name: 'Sax by Kioko', blurb: 'Cocktail-hour saxophone with Afro-jazz covers and a roaming set.', genre: 'soul', hue: 280 },
  { id: 'a7', img: 'saxophone', cat: 'Saxophonist', name: 'Amani on Sax', blurb: 'Smooth jazz and love songs for ceremonies and first dances.', genre: 'classics', hue: 300 },
  { id: 'a8', img: 'dancer', cat: 'Dancers', name: 'Chakacha Heritage Troupe', blurb: 'Traditional coastal chakacha and Mijikenda dance for a cultural entrance.', genre: 'rhumba', hue: 15 },
  { id: 'a9', img: 'dance-floor', cat: 'Dancers', name: 'Amapiano Crew KE', blurb: 'High-energy choreography that gets the dance floor started.', genre: 'amapiano', hue: 190 },
  { id: 'a10', img: 'confetti', cat: 'Dancers', name: 'Coast Acrobats', blurb: 'Acrobatic and fire acts for beach parties and product reveals.', genre: 'afrobeats', hue: 5 },
  { id: 'a11', img: 'conference', cat: 'Speaker', name: 'Dr. Wanjiru M.', blurb: 'Keynote speaker on leadership and culture for conferences and retreats.', genre: 'corporate', hue: 210 },
  { id: 'a12', img: 'talk-office', cat: 'Speaker', name: 'Hassan O.', blurb: 'Motivational speaker and panel moderator, Swahili and English.', genre: 'corporate', hue: 230 },
]

export const ACT_CATEGORIES = ['All', 'MC', 'Live Band', 'Saxophonist', 'Dancers', 'Speaker']

export const GENRES = [
  { id: 'afrobeats', label: 'Afrobeats' },
  { id: 'amapiano', label: 'Amapiano' },
  { id: 'bongo', label: 'Bongo Flava' },
  { id: 'soul', label: 'Soul' },
  { id: 'rhumba', label: 'Rhumba' },
  { id: 'gospel', label: 'Gospel' },
  { id: 'classics', label: 'Classics' },
  { id: 'corporate', label: 'Corporate Ambient' },
]

export const TIMELINES = {
  wedding: [
    ['Venue setup & decor install', '10:00', 240, 'Belle crew'],
    ['Sound check & lighting focus', '14:00', 60, 'AV team'],
    ['Guest arrival & welcome drinks', '15:30', 60, 'Ushers'],
    ['Ceremony', '16:30', 60, 'Officiant'],
    ['Photos & cocktail hour (sax)', '17:30', 90, 'Photographer'],
    ['Grand entrance & speeches', '19:00', 45, 'MC'],
    ['Dinner service', '19:45', 75, 'Caterer'],
    ['Cake cutting & toast', '21:00', 20, 'MC'],
    ['First dance & dance set', '21:20', 130, 'DJ'],
    ['Teardown', '23:30', 120, 'Belle crew'],
  ],
  corporate: [
    ['Stage, LED & AV setup', '06:00', 150, 'AV team'],
    ['Registration & breakfast', '08:30', 60, 'Hosts'],
    ['Opening remarks', '09:30', 20, 'MC'],
    ['Keynote address', '09:50', 45, 'Speaker'],
    ['Panel session', '10:35', 60, 'Moderator'],
    ['Lunch & networking', '12:30', 75, 'Caterer'],
    ['Breakouts / product showcase', '13:45', 105, 'Facilitators'],
    ['Awards & closing toast', '15:30', 45, 'MC'],
    ['Cocktail & ambient DJ set', '16:15', 90, 'DJ'],
    ['Teardown', '18:00', 120, 'Belle crew'],
  ],
  graduation: [
    ['Tent, decor & sound setup', '08:00', 180, 'Belle crew'],
    ['Guest arrival', '12:00', 45, 'Ushers'],
    ['Prayer & welcome', '12:45', 15, 'MC'],
    ['Speeches & graduate toast', '13:00', 45, 'Family'],
    ['Lunch', '13:45', 75, 'Caterer'],
    ['Cake cutting', '15:00', 20, 'MC'],
    ['Photos & gifts', '15:20', 40, 'Photographer'],
    ['Dance set', '16:00', 120, 'DJ'],
    ['Teardown', '18:00', 90, 'Belle crew'],
  ],
  birthday: [
    ['Decor & balloon install', '14:00', 180, 'Belle crew'],
    ['Sound check', '17:00', 30, 'DJ'],
    ['Guest arrival & mocktails', '18:30', 60, 'Hosts'],
    ['Surprise entrance', '19:30', 15, 'MC'],
    ['Dinner', '19:45', 60, 'Caterer'],
    ['Speeches & cake cutting', '20:45', 30, 'MC'],
    ['Dance set', '21:15', 165, 'DJ'],
    ['Teardown', '00:00', 90, 'Belle crew'],
  ],
}

export const CHECKLIST = [
  { group: '6+ months out', items: ['Set budget & guest range', 'Shortlist & book venue', 'Pick date & sign Belle planning agreement'] },
  { group: '3 months out', items: ['Approve decor moodboard', 'Confirm entertainment roster', 'Send invitations & RSVP link'] },
  { group: '1 month out', items: ['Lock menu & tasting', 'Submit song requests & do-not-play list', 'Approve sound & lighting plan'] },
  { group: 'Final week', items: ['Final headcount to caterer', 'Approve seating plan', 'Run-of-show walkthrough with MC'] },
]

export const VENDORS = [
  { id: 'd1', role: 'Venue', name: 'Your selected venue' },
  { id: 'd2', role: 'Catering', name: 'Coastal Kitchen Co. (sample)' },
  { id: 'd3', role: 'Photography', name: 'Lens & Light Studio (sample)' },
  { id: 'd4', role: 'Cake', name: 'Sugar Tide Bakery (sample)' },
  { id: 'd5', role: 'Sound & DJ', name: 'Belle Events in-house' },
  { id: 'd6', role: 'Florals & Decor', name: 'Belle Events in-house' },
]
