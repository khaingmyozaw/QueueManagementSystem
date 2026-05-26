import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { ROLES } from '../config/constants.js';

dotenv.config();
await connectDB();

await User.deleteMany({});

const users = [
  { name: 'System Admin', email: 'admin@hospital.local', password: 'Password123!', role: ROLES.ADMIN },
  { name: 'Reception One', email: 'reception@hospital.local', password: 'Password123!', role: ROLES.RECEPTION },
  { name: 'Doctor Staff', email: 'doctor@hospital.local', password: 'Password123!', role: ROLES.STAFF, department: 'Doctor' },
  { name: 'Counseling Staff', email: 'counseling@hospital.local', password: 'Password123!', role: ROLES.STAFF, department: 'Counseling' },
  { name: 'Lab Staff', email: 'lab@hospital.local', password: 'Password123!', role: ROLES.STAFF, department: 'Lab' },
  { name: 'Pharmacy Staff', email: 'pharmacy@hospital.local', password: 'Password123!', role: ROLES.STAFF, department: 'Pharmacy' },
  { name: 'TV Display 1', email: 'tv1@hospital.local', password: 'Password123!', role: ROLES.TV },
  { name: 'TV Display 2', email: 'tv2@hospital.local', password: 'Password123!', role: ROLES.TV }
];

await User.insertMany(users);
console.log('Seeded role users successfully');
process.exit(0);
