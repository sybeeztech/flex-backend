import axios from 'axios';
// import { env } from 'node:process';

import dotenv from 'dotenv';
dotenv.config();

const HOSTAWAY_API_BASE = 'https://api.hostaway.com/v1';
const HOSTAWAY_ACCOUNT_ID = process.env.HOSTAWAY_ACCOUNT_ID;
const HOSTAWAY_API_KEY = process.env.HOSTAWAY_API_KEY;
const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY;



export const hostawayClient = axios.create({
  baseURL: HOSTAWAY_API_BASE,
  headers: {
    'Authorization': `Bearer ${HOSTAWAY_API_KEY}`,
  },
});
 
// Google Places API client (for future integration)
export const googleClient = axios.create({
  baseURL: 'https://places.googleapis.com/v1',
  headers: {
    'X-Goog-Api-Key': GOOGLE_PLACES_API_KEY,
  },
});