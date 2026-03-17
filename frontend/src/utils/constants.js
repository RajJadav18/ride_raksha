/* ── Services ───────────────────────────────────────────────── */
export const SERVICES = [
  { id:1,  slug:'oil_change',  name:'Oil Change',        emoji:'🔧', price:'₹599',   time:'45 min', desc:'Engine & filter',       category:'maintenance' },
  { id:2,  slug:'tyres',       name:'Tyre Service',      emoji:'🔩', price:'₹399',   time:'30 min', desc:'Rotation & balance',    category:'maintenance' },
  { id:3,  slug:'battery',     name:'Battery',           emoji:'⚡', price:'₹299',   time:'20 min', desc:'Check & replace',       category:'electrical'  },
  { id:4,  slug:'ac',          name:'AC Repair',         emoji:'❄️', price:'₹1,299', time:'2 hr',   desc:'Service & regas',       category:'cooling'     },
  { id:5,  slug:'brakes',      name:'Brakes',            emoji:'🛑', price:'₹899',   time:'1 hr',   desc:'Pads & fluid',          category:'safety'      },
  { id:6,  slug:'engine',      name:'Engine Check',      emoji:'⚙️', price:'₹799',   time:'1.5 hr', desc:'Full diagnostics',      category:'diagnostics' },
  { id:7,  slug:'emergency',   name:'Emergency SOS',     emoji:'🚨', price:'₹999',   time:'15 min', desc:'24/7 breakdown',        category:'emergency'   },
  { id:8,  slug:'wash',        name:'Car Wash',          emoji:'✨', price:'₹249',   time:'1 hr',   desc:'Premium detailing',     category:'detailing'   },
  { id:9,  slug:'towing',      name:'Towing',            emoji:'🚛', price:'₹1,499', time:'30 min', desc:'Doorstep tow',          category:'emergency'   },
  { id:10, slug:'diagnostics', name:'Full Diagnostics',  emoji:'🔬', price:'₹699',   time:'1 hr',   desc:'OBD + visual scan',     category:'diagnostics' },
  { id:11, slug:'suspension',  name:'Suspension',        emoji:'🔗', price:'₹1,099', time:'1.5 hr', desc:'Shock & alignment',     category:'maintenance' },
  { id:12, slug:'electrical',  name:'Electrical Fix',    emoji:'💡', price:'₹499',   time:'45 min', desc:'Wiring & sensors',      category:'electrical'  },
];

/* ── Features ───────────────────────────────────────────────── */
export const FEATURES = [
  { icon:'🤖', title:'AI Mechanic Matching',   desc:"Our intelligent algorithm analyzes location, skills, rating, and availability to assign the perfect mechanic in seconds.",  tag:'AI Powered'     },
  { icon:'📍', title:'Real-Time Tracking',     desc:'Track your mechanic live on the map. Know exactly when they arrive — no more waiting and wondering.',                        tag:'Live GPS'        },
  { icon:'🔐', title:'Verified Network',        desc:'Every mechanic is background-checked, certified, and rated. Only the best pass our 3-tier verification process.',           tag:'Verified'        },
  { icon:'💳', title:'Transparent Pricing',    desc:'Upfront quotes before you confirm. Zero hidden charges. Multiple payment options including UPI, cards, and wallet.',          tag:'No Hidden Fees'  },
  { icon:'🎮', title:'Rewards & Gamification', desc:'Earn points for every service, safe driving, and timely maintenance. Unlock badges and exclusive perks.',                     tag:'Points System'   },
  { icon:'⛓️', title:'Blockchain History',     desc:"Every service is recorded on a tamper-proof ledger. Your vehicle's complete history — always accurate, always yours.",       tag:'Web3'            },
  { icon:'📞', title:'24/7 Emergency',         desc:'Breakdown at 3 AM on a highway? We have mechanics on standby round the clock, every day of the year.',                       tag:'Always On'       },
  { icon:'🌐', title:'Multi-Language',         desc:'Available in 10+ Indian languages including Hindi, Gujarati, Tamil, Telugu, Marathi, and Bengali.',                          tag:'Localised'       },
  { icon:'🔔', title:'Smart Reminders',        desc:'AI predicts your next service interval based on driving patterns. Get notified before a problem becomes expensive.',          tag:'Predictive'      },
];

/* ── Mechanics (demo) ───────────────────────────────────────── */
export const MECHANICS = [
  { id:1, name:'Rajan Kumar',  spec:'Engine & General',    rating:4.9, reviews:312, eta:'12 min', avatar:'RK', verified:true,  badge:'Top Rated',  price:'₹350/hr' },
  { id:2, name:'Suresh Patel', spec:'Tyres & Brakes',      rating:4.8, reviews:198, eta:'18 min', avatar:'SP', verified:true,  badge:'Expert',     price:'₹300/hr' },
  { id:3, name:'Vijay Singh',  spec:'Electrical & Battery', rating:4.7, reviews:145, eta:'22 min', avatar:'VS', verified:true,  badge:'Certified',  price:'₹280/hr' },
  { id:4, name:'Amit Sharma',  spec:'AC & Cooling',         rating:4.6, reviews:89,  eta:'28 min', avatar:'AS', verified:false, badge:null,         price:'₹320/hr' },
];

/* ── Plans ──────────────────────────────────────────────────── */
export const PLANS = [
  {
    id:'free', name:'Raksha Free', price:null, color:'#888',
    features:    ['3 bookings/month','Standard matching','Email support','Basic tracking','Community ratings'],
    notFeatures: ['Priority matching','Emergency SOS','Free diagnostics','VIP concierge'],
  },
  {
    id:'silver', name:'Silver', price:199, color:'#c0bab2', featured:true,
    features:    ['Unlimited bookings','Priority AI matching','24/7 phone support','Live tracking + ETA','10% discount on services','Emergency SOS button','Free monthly inspection'],
    notFeatures: ['Free diagnostics','VIP concierge'],
  },
  {
    id:'gold', name:'Gold', price:499, color:'#FFB800',
    features:    ['Everything in Silver','Free diagnostics quarterly','VIP concierge service','Dedicated mechanic','20% discount on services','Family plan (2 vehicles)','Blockchain records access','Surge pricing immunity'],
    notFeatures: [],
  },
];

/* ── Testimonials ───────────────────────────────────────────── */
export const TESTIMONIALS = [
  { text:'My car broke down at midnight on NH48. Within 14 minutes a verified mechanic arrived. Ride Raksha literally saved my night. The tracking was spot-on.', author:'Priya Nair',   role:'Software Engineer, Bangalore', avatar:'PN', stars:5 },
  { text:'As a fleet manager with 40 vehicles, Ride Raksha cut our maintenance downtime by 60%. The dashboard and bulk booking is a game changer.',              author:'Deepak Joshi', role:'Fleet Manager, Mumbai',        avatar:'DJ', stars:5 },
  { text:'The AI matched me with a specialist for my EV battery in under 3 minutes. Transparent pricing, no surprises. Switched from the dealership permanently.',author:'Riya Kapoor', role:'Business Owner, Delhi',        avatar:'RK', stars:5 },
];

/* ── Reward Levels ──────────────────────────────────────────── */
export const REWARD_LEVELS = [
  { name:'Bronze',   min:0,     max:999,     color:'#CD7F32', icon:'🥉', bg:'rgba(205,127,50,0.1)'  },
  { name:'Silver',   min:1000,  max:2999,    color:'#C0C0C0', icon:'🥈', bg:'rgba(192,192,192,0.1)' },
  { name:'Gold',     min:3000,  max:5999,    color:'#FFD700', icon:'🥇', bg:'rgba(255,215,0,0.1)'   },
  { name:'Platinum', min:6000,  max:9999,    color:'#E5E4E2', icon:'💎', bg:'rgba(229,228,226,0.1)' },
  { name:'Diamond',  min:10000, max:Infinity,color:'#B9F2FF', icon:'💠', bg:'rgba(185,242,255,0.1)' },
];

/* ── Badges ─────────────────────────────────────────────────── */
export const BADGES = [
  { icon:'🔥', name:'10 Services'  },
  { icon:'⚡', name:'Speed King'   },
  { icon:'🌟', name:'5-Star Driver'},
  { icon:'🛡️', name:'Safety Pro'   },
  { icon:'🏆', name:'Loyal Member' },
  { icon:'🚀', name:'Early Bird'   },
  { icon:'💯', name:'100 Points'   },
  { icon:'🌍', name:'Eco Driver'   },
];

/* ── How it Works Steps ─────────────────────────────────────── */
export const HOW_STEPS = [
  { n:'01', icon:'📱', title:'Open the App',       desc:'Launch Ride Raksha and describe your vehicle issue or select from our service menu.' },
  { n:'02', icon:'🤖', title:'AI Matches Mechanic',desc:'Our algorithm finds the nearest verified mechanic with the right skills for your issue.' },
  { n:'03', icon:'📍', title:'Track in Real-Time', desc:'Watch your mechanic navigate to you on a live map. Get precise ETA updates.' },
  { n:'04', icon:'✅', title:'Problem Solved',      desc:'Mechanic arrives, fixes the issue. Pay digitally. Rate and earn reward points.' },
];

/* ── Demo User (for testing without backend) ────────────────── */
export const DEMO_USER = {
  id: 'demo-001', name:'Arjun Mehta', phone:'9876543210', email:'arjun@demo.com',
  avatar:'AM', role:'user', subscription:{ plan:'gold', isActive:true },
  rewards:{ points:2840, level:'Gold', totalEarned:3200 },
  vehicles:[
    { _id:'v1', type:'car',         make:'Honda',  model:'City',  year:2021, licensePlate:'GJ-01-AB-1234', icon:'🚗', fuelType:'petrol', isDefault:true  },
    { _id:'v2', type:'two_wheeler', make:'Yamaha', model:'R15',   year:2022, licensePlate:'GJ-01-XY-5678', icon:'🏍️', fuelType:'petrol', isDefault:false },
  ],
  totalBookings:14, completedBookings:12, totalSpent:18600,
};
