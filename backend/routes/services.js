const express = require('express');
const router  = express.Router();

const SERVICES = [
  { id:1,  slug:'oil_change',  name:'Oil Change',       emoji:'🔧', basePrice:599,  duration:45,  category:'maintenance' },
  { id:2,  slug:'tyres',       name:'Tyre Service',     emoji:'🔩', basePrice:399,  duration:30,  category:'maintenance' },
  { id:3,  slug:'battery',     name:'Battery',          emoji:'⚡', basePrice:299,  duration:20,  category:'electrical'  },
  { id:4,  slug:'ac',          name:'AC Repair',        emoji:'❄️', basePrice:1299, duration:120, category:'cooling'     },
  { id:5,  slug:'brakes',      name:'Brakes',           emoji:'🛑', basePrice:899,  duration:60,  category:'safety'      },
  { id:6,  slug:'engine',      name:'Engine Check',     emoji:'⚙️', basePrice:799,  duration:90,  category:'diagnostics' },
  { id:7,  slug:'emergency',   name:'Emergency SOS',    emoji:'🚨', basePrice:999,  duration:15,  category:'emergency'   },
  { id:8,  slug:'wash',        name:'Car Wash',         emoji:'✨', basePrice:249,  duration:60,  category:'detailing'   },
  { id:9,  slug:'towing',      name:'Towing',           emoji:'🚛', basePrice:1499, duration:30,  category:'emergency'   },
  { id:10, slug:'diagnostics', name:'Full Diagnostics', emoji:'🔬', basePrice:699,  duration:60,  category:'diagnostics' },
  { id:11, slug:'suspension',  name:'Suspension',       emoji:'🔗', basePrice:1099, duration:90,  category:'maintenance' },
  { id:12, slug:'electrical',  name:'Electrical Fix',   emoji:'💡', basePrice:499,  duration:45,  category:'electrical'  },
];

router.get('/',      (req, res) => res.json({ success: true, count: SERVICES.length, services: SERVICES }));
router.get('/:slug', (req, res) => {
  const s = SERVICES.find(x => x.slug === req.params.slug);
  if (!s) return res.status(404).json({ success: false, message: 'Service not found' });
  res.json({ success: true, service: s });
});

module.exports = router;
