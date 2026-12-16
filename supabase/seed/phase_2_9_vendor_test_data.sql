-- WeddingOS Phase 2.9: Idempotent Test Data Seed
-- Prerequisites: Run scripts/seed-test-users.ts first so auth.users rows exist.

begin;

-- 1. PROFILES (Planners & Businesses)
insert into public.profiles (id, full_name, email, city, account_type)
select u.id, v.full_name, u.email, v.city, v.account_type
from auth.users u
join (values
  ('planner01@weddingos.test', 'Ayesha Siddiqui', 'Lahore', 'planner'),
  ('planner02@weddingos.test', 'Usman Tariq', 'Karachi', 'planner'),
  ('hall01@weddingos.test', 'Tariq Mahmood', 'Lahore', 'business'),
  ('hall02@weddingos.test', 'Kamran Sheikh', 'Islamabad', 'business'),
  ('catering01@weddingos.test', 'Chef Bilal Qureshi', 'Lahore', 'business'),
  ('catering02@weddingos.test', 'Chef Nadeem', 'Karachi', 'business'),
  ('decor01@weddingos.test', 'Sana Raza', 'Lahore', 'business'),
  ('decor02@weddingos.test', 'Hira Malik', 'Islamabad', 'business'),
  ('photo01@weddingos.test', 'Hamza Ali', 'Lahore', 'business'),
  ('photo02@weddingos.test', 'Zainab Farooq', 'Karachi', 'business'),
  ('salon01@weddingos.test', 'Mahnoor Siddiqui', 'Lahore', 'business'),
  ('salon02@weddingos.test', 'Sana Glam', 'Karachi', 'business'),
  ('clothing01@weddingos.test', 'Amina Sheikh', 'Lahore', 'business'),
  ('clothing02@weddingos.test', 'Faisal Mansoor', 'Islamabad', 'business'),
  ('jewellery01@weddingos.test', 'Raza Jewellers', 'Lahore', 'business'),
  ('jewellery02@weddingos.test', 'Nizam Heritage', 'Karachi', 'business'),
  ('transport01@weddingos.test', 'Imran Fleet', 'Lahore', 'business'),
  ('transport02@weddingos.test', 'Salman Coaches', 'Islamabad', 'business'),
  ('rental01@weddingos.test', 'Al-Noor Rentals', 'Lahore', 'business'),
  ('rental02@weddingos.test', 'Prime Stage', 'Karachi', 'business'),
  ('other01@weddingos.test', 'Ustad Qawwal', 'Lahore', 'business'),
  ('other02@weddingos.test', 'Kaghaz Studio', 'Karachi', 'business')
) as v(email, full_name, city, account_type) on lower(u.email) = lower(v.email)
on conflict (id) do update set full_name = excluded.full_name, city = excluded.city;

-- 2. BUSINESS PROFILES (2 per category across all 10 categories)
insert into public.business_profiles (owner_id, business_name, category, city, email, description, status)
select u.id, v.biz_name, v.category, v.city, u.email, v.descr, 'active'
from auth.users u
join (values
  ('hall01@weddingos.test', 'Shalimar Grand Marquee', 'Marriage Hall / Marquee', 'Lahore', 'Luxury 600-guest marquee with central AC, valet parking & backup generators.'),
  ('hall02@weddingos.test', 'Pearl Continental Banquet', 'Marriage Hall / Marquee', 'Islamabad', 'Five-star ballroom & outdoor Margalla lawn for up to 800 guests.'),
  ('catering01@weddingos.test', 'Lahori Dastarkhwan', 'Catering', 'Lahore', 'Traditional Mughlai, BBQ & live stations catering.'),
  ('catering02@weddingos.test', 'Mughal Darbar Caterers', 'Catering', 'Karachi', 'Bespoke Karachi biryani, karahi & continental wedding menus.'),
  ('decor01@weddingos.test', 'Gulab & Gota Events', 'Decoration', 'Lahore', 'Fresh marigold, gota-patti & royal maroon stage designs.'),
  ('decor02@weddingos.test', 'Noor Floral Studio', 'Decoration', 'Islamabad', 'Minimalist ivory, champagne & crystal floral installations.'),
  ('photo01@weddingos.test', 'Zaytun Films', 'Photography & Videography', 'Lahore', 'Editorial wedding photography, 4K cinema & drone coverage.'),
  ('photo02@weddingos.test', 'Qalam & Lens Studio', 'Photography & Videography', 'Karachi', 'Candid storytelling, same-day edits & heirloom albums.'),
  ('salon01@weddingos.test', 'Mahnoor Bridal Salon', 'Makeup & Salon', 'Lahore', 'Signature HD bridal makeup, dupatta setting & hairstyling.'),
  ('salon02@weddingos.test', 'Sana Glam Studio', 'Makeup & Salon', 'Karachi', 'Bridal, Walima & groom grooming packages.'),
  ('clothing01@weddingos.test', 'Zari & Velvet Couture', 'Bridal & Groom Clothing', 'Lahore', 'Hand-embellished bridal lehengas & custom formal wear.'),
  ('clothing02@weddingos.test', 'Shahi Sherwani House', 'Bridal & Groom Clothing', 'Islamabad', 'Bespoke jamawar sherwanis, prince coats & fittings.'),
  ('jewellery01@weddingos.test', 'Kundan & Polki Jewels', 'Jewellery', 'Lahore', 'Bridal kundan, polki & jhumar sets (rental & purchase).'),
  ('jewellery02@weddingos.test', 'Nizam Heritage Jewellers', 'Jewellery', 'Karachi', '22k gold-plated & heirloom bridal jewellery sets.'),
  ('transport01@weddingos.test', 'Royal Bridal Limos', 'Transportation', 'Lahore', 'Decorated bridal sedans & VIP Baraat fleet.'),
  ('transport02@weddingos.test', 'Lahore Luxury Coaches', 'Transportation', 'Islamabad', 'Air-conditioned 30-seater guest coaches.'),
  ('rental01@weddingos.test', 'Al-Noor Event Rentals', 'Wedding Equipment Rental', 'Lahore', 'Chiavari chairs, round tables, chandeliers & generators.'),
  ('rental02@weddingos.test', 'Prime Sound & Stage', 'Wedding Equipment Rental', 'Karachi', 'Line-array sound systems, LED walls & truss lighting.'),
  ('other01@weddingos.test', 'Dhol & Qawwali Ensemble', 'Other Wedding Services', 'Lahore', 'Live Mehndi dholki, qawwali night & percussionists.'),
  ('other02@weddingos.test', 'Kaghaz Invitations', 'Other Wedding Services', 'Karachi', 'Laser-cut wedding cards, wax seals & digital invites.')
) as v(email, biz_name, category, city, descr) on lower(u.email) = lower(v.email)
on conflict (owner_id) do update set business_name = excluded.business_name, category = excluded.category, city = excluded.city;

-- 3. SAMPLE SERVICES & PACKAGES (idempotent by business_id + name check)
insert into public.business_packages (business_id, name, description, price, minimum_guests)
select bp.id, bp.business_name || ' — Signature Package', bp.description, 250000, 200
from public.business_profiles bp
where bp.email like '%@weddingos.test'
  and not exists (select 1 from public.business_packages p where p.business_id = bp.id);

-- 4. PLANNER SAMPLE WEDDINGS (for planner01 & planner02)
insert into public.weddings (planner_id, title, bride_name, groom_name, city, guest_count, estimated_budget, status)
select p.id, 'Bilal & Hira Wedding', 'Hira', 'Bilal', 'Lahore', 450, 4200000, 'Active'
from public.profiles p
where p.email = 'planner01@weddingos.test'
  and not exists (select 1 from public.weddings w where w.planner_id = p.id);

insert into public.weddings (planner_id, title, bride_name, groom_name, city, guest_count, estimated_budget, status)
select p.id, 'Saad & Mariam Wedding', 'Mariam', 'Saad', 'Karachi', 350, 3100000, 'Active'
from public.profiles p
where p.email = 'planner02@weddingos.test'
  and not exists (select 1 from public.weddings w where w.planner_id = p.id);

commit;
