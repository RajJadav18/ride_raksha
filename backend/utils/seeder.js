/**
 * SEEDER — Run: node utils/seeder.js
 * Populates MongoDB with demo users, mechanics, and services
 */
require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('../models/User');
const Mechanic = require('../models/Mechanic');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/rideraksha';

/* ── Seed Data ───────────────────────────────────────────────── */
const USERS = [
  {
    name: 'Arjun Mehta', phone: '9876543210', email: 'arjun@demo.com',
    password: 'demo1234', role: 'user', isVerified: true,
    vehicles: [
      { type:'car',         make:'Honda',  model:'City', year:2021, licensePlate:'GJ01AB1234', fuelType:'petrol', isDefault:true  },
      { type:'two_wheeler', make:'Yamaha', model:'R15',  year:2022, licensePlate:'GJ01XY5678', fuelType:'petrol', isDefault:false },
    ],
    rewards: { points:2840, level:'Gold', totalEarned:3200 },
  },
  {
    name: 'Priya Nair', phone: '9123456789', email: 'priya@demo.com',
    password: 'demo1234', role: 'user', isVerified: true,
    vehicles: [{ type:'car', make:'Maruti', model:'Swift', year:2020, licensePlate:'KA01CD9012', fuelType:'petrol', isDefault:true }],
    rewards: { points:1200, level:'Silver', totalEarned:1500 },
  },
];

const MECHANIC_USERS = [
  {
    name:'Rajan Kumar',  phone:'9000000001', email:'rajan@demo.com',  password:'demo1234', role:'mechanic', isVerified:true,
    mechanic: {
      businessName: 'Rajan Auto Works', bio: 'Expert engine mechanic with 12+ years experience.',
      specializations: ['engine','oil_change','general'], vehicleTypes: ['car','two_wheeler'],
      location: { type:'Point', coordinates: [72.8777, 19.0760], address:'Andheri West, Mumbai', city:'Mumbai', state:'Maharashtra' },
      isAvailable: true, isOnline: true, isVerified: true, approvalStatus: 'approved',
      rating: 4.9, totalRatings: 312, completedJobs: 850, hourlyRate: 350,
    },
  },
  {
    name:'Suresh Patel',  phone:'9000000002', email:'suresh@demo.com', password:'demo1234', role:'mechanic', isVerified:true,
    mechanic: {
      businessName: 'Suresh Tyre & Brake Centre', bio: 'Certified tyre specialist.',
      specializations: ['tyres','brakes'], vehicleTypes: ['car','truck'],
      location: { type:'Point', coordinates: [72.5714, 23.0225], address:'Navrangpura, Ahmedabad', city:'Ahmedabad', state:'Gujarat' },
      isAvailable: true, isOnline: true, isVerified: true, approvalStatus: 'approved',
      rating: 4.8, totalRatings: 198, completedJobs: 620, hourlyRate: 300,
    },
  },
  {
    name:'Vijay Singh',   phone:'9000000003', email:'vijay@demo.com',  password:'demo1234', role:'mechanic', isVerified:true,
    mechanic: {
      businessName: 'Vijay Electronics Auto', bio: 'EV & electrical specialist.',
      specializations: ['electrical','battery','ev_specialist'], vehicleTypes: ['car','two_wheeler'],
      location: { type:'Point', coordinates: [77.2090, 28.6139], address:'Connaught Place, Delhi', city:'Delhi', state:'Delhi' },
      isAvailable: true, isOnline: false, isVerified: true, approvalStatus: 'approved',
      rating: 4.7, totalRatings: 145, completedJobs: 380, hourlyRate: 280,
    },
  },
];

/* ── Run Seeder ──────────────────────────────────────────────── */
const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ MongoDB connected');

    // Clear existing
    await User.deleteMany({});
    await Mechanic.deleteMany({});
    console.log('🗑  Collections cleared');

    // Create users
    for (const u of USERS) {
      await User.create(u);
      console.log(`👤 User created: ${u.name}`);
    }

    // Create mechanic users + profiles
    for (const m of MECHANIC_USERS) {
      const { mechanic: mechanicData, ...userData } = m;
      const user = await User.create(userData);
      await Mechanic.create({ ...mechanicData, user: user._id });
      console.log(`🔧 Mechanic created: ${m.name}`);
    }

    console.log('\n✅ Database seeded successfully!');
    console.log('Demo credentials: 9876543210 / demo1234');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeder error:', err);
    process.exit(1);
  }
};

seed();
