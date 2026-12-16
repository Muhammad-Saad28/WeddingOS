import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const TEST_ACCOUNTS = [
  { email: 'planner01@weddingos.test', role: 'planner', name: 'Ayesha Siddiqui' },
  { email: 'planner02@weddingos.test', role: 'planner', name: 'Usman Tariq' },
  { email: 'hall01@weddingos.test', role: 'business', name: 'Shalimar Grand Marquee' },
  { email: 'hall02@weddingos.test', role: 'business', name: 'Pearl Continental Banquet' },
  { email: 'catering01@weddingos.test', role: 'business', name: 'Lahori Dastarkhwan' },
  { email: 'catering02@weddingos.test', role: 'business', name: 'Mughal Darbar Caterers' },
  { email: 'decor01@weddingos.test', role: 'business', name: 'Gulab & Gota Events' },
  { email: 'decor02@weddingos.test', role: 'business', name: 'Noor Floral Studio' },
  { email: 'photo01@weddingos.test', role: 'business', name: 'Zaytun Films' },
  { email: 'photo02@weddingos.test', role: 'business', name: 'Qalam & Lens Studio' },
  { email: 'salon01@weddingos.test', role: 'business', name: 'Mahnoor Bridal Salon' },
  { email: 'salon02@weddingos.test', role: 'business', name: 'Sana Glam Studio' },
  { email: 'clothing01@weddingos.test', role: 'business', name: 'Zari & Velvet Couture' },
  { email: 'clothing02@weddingos.test', role: 'business', name: 'Shahi Sherwani House' },
  { email: 'jewellery01@weddingos.test', role: 'business', name: 'Kundan & Polki Jewels' },
  { email: 'jewellery02@weddingos.test', role: 'business', name: 'Nizam Heritage Jewellers' },
  { email: 'transport01@weddingos.test', role: 'business', name: 'Royal Bridal Limos' },
  { email: 'transport02@weddingos.test', role: 'business', name: 'Lahore Luxury Coaches' },
  { email: 'rental01@weddingos.test', role: 'business', name: 'Al-Noor Event Rentals' },
  { email: 'rental02@weddingos.test', role: 'business', name: 'Prime Sound & Stage' },
  { email: 'other01@weddingos.test', role: 'business', name: 'Dhol & Qawwali Ensemble' },
  { email: 'other02@weddingos.test', role: 'business', name: 'Kaghaz Invitations' },
];

async function main() {
  const { data: existingList, error: listErr } = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (listErr) {
    console.error('Failed to list users:', listErr.message);
    process.exit(1);
  }
  const existingEmails = new Set(existingList.users.map((u) => u.email?.toLowerCase()));

  let created = 0;
  let skipped = 0;

  for (const acc of TEST_ACCOUNTS) {
    if (existingEmails.has(acc.email.toLowerCase())) {
      skipped++;
      continue;
    }
    const password = process.env.SEED_TEST_PASSWORD || `Wos_${crypto.randomBytes(6).toString('hex')}!`;
    const { error } = await admin.auth.admin.createUser({
      email: acc.email,
      password,
      email_confirm: true,
    });
    if (error) {
      console.error(`Error creating ${acc.email}:`, error.message);
    } else {
      created++;
    }
  }

  console.log(`Provisioning complete. Created: ${created}, Skipped existing: ${skipped}`);
}

main();
