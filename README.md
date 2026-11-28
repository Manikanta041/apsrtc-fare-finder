# APSRTC Fare Finder

A public, free-to-use route fare lookup website with a private administrator dashboard. Fares are entered by the site administrator; this project does not fetch or verify official APSRTC fares automatically. It is an independent website and is not affiliated with APSRTC.

## Features
- Public visitors can search fares without creating an account.
- Admin signs in with Supabase email/password authentication.
- Only user IDs explicitly listed in `admin_users` can add, edit or delete fares.
- Supabase Row Level Security (RLS) protects database changes.
- Responsive layout for phones and computers.

## 1. Create the database
1. Create a project at https://supabase.com/.
2. Open **SQL Editor** in your Supabase project.
3. Paste and run all of `supabase/schema.sql`.

## 2. Create your admin account
1. In Supabase, open **Authentication → Users** and add your own email/password user (or enable email sign-up and create it).
2. Copy the user's UUID from the Users list.
3. In SQL Editor, run this statement after replacing the example UUID:

   ```sql
   insert into public.admin_users (user_id)
   values ('PASTE-ADMIN-USER-UUID-HERE');
   ```

4. Keep this UUID private. Do not add ordinary visitors to `admin_users`.
5. For a private admin-only site, disable public sign-ups in Supabase Authentication settings after creating your admin account.

## 3. Configure the website
1. Install Node.js (LTS) on your computer.
2. Copy `.env.example` to a new file named `.env`.
3. In Supabase **Project Settings → API**, copy the Project URL and the anon/publishable key into `.env`:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
   ```

   The anon/publishable key is intended for browser use when Row Level Security is correctly enabled. **Never put the Supabase service-role/secret key in this website.**

4. Open a terminal in this folder and run:

   ```bash
   npm install
   npm run dev
   ```

## 4. Publish online
1. Push this folder to a private or public GitHub repository.
2. Import the repository into https://vercel.com/ or https://www.netlify.com/.
3. Set the build command to `npm run build` and output directory to `dist`.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the hosting provider's environment variables.
5. Deploy. Add your deployed website URL to Supabase Authentication's allowed redirect/site URL settings if prompted.

## 5. Add fares
1. Open your deployed site and choose **Admin Login**.
2. Sign in with your admin email/password.
3. Open **Admin Dashboard**.
4. Add each direction separately. For example, Kadiri → Anantapur and Anantapur → Kadiri are separate records because fares may differ.
5. Visitors can search the exact place names you entered.

## Important notes
- The fare amounts are whatever the administrator enters. Confirm them against current APSRTC information before publishing.
- This is not an official APSRTC booking or ticketing service and does not sell tickets.
- Supabase and hosting have free plans with quotas and conditions. They are not guaranteed to remain unlimited or free forever.
- Do not share your admin password or Supabase secret/service-role key.
