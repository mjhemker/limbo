# Quick Start Guide - Limbo Web App

## Database Setup (Choose ONE method)

### Method 1: Manual Setup in Supabase Dashboard (RECOMMENDED - Most Reliable)

1. Go to: https://app.supabase.com/project/wycjulvhjjuafpvffuur/sql/new

2. Run each migration file **one at a time** in this order:

   **Step 1:** Copy and paste `/supabase/migrations/01_create_tables.sql` → Click "Run"

   **Step 2:** Copy and paste `/supabase/migrations/02_create_groups.sql` → Click "Run"

   **Step 3:** Copy and paste `/supabase/migrations/03_create_indexes.sql` → Click "Run"

   **Step 4:** Copy and paste `/supabase/migrations/04_enable_rls.sql` → Click "Run"

   **Step 5:** Copy and paste `/supabase/migrations/05_create_policies.sql` → Click "Run"

   **Step 6:** Copy and paste `/supabase/migrations/06_create_triggers.sql` → Click "Run"

   **Step 7:** Copy and paste `/supabase/migrations/07_insert_sample_data.sql` → Click "Run"

3. Done! All tables are created.

### Method 2: Automated Setup (If Method 1 doesn't work)

1. Open `web/setup-database.html` in your browser
2. Click "Start Setup"
3. Wait for all steps to complete

---

## Run the App

The dev server should already be running at:

**http://localhost:5173**

If it's not running:

```bash
cd web
npm run dev
```

## First Time Use

1. Open http://localhost:5173
2. Click "Sign up"
3. Create an account with:
   - Username
   - Email
   - Password (min 6 characters)
4. You'll be automatically logged in
5. See today's daily prompt and start responding!

## Troubleshooting

**Error: relation "public.users" does not exist**
- Run the database migrations (Method 1 above)

**Can't sign up/login**
- Make sure all migrations ran successfully
- Check browser console for errors

**No daily prompt showing**
- Make sure migration 07 ran successfully
- Or manually add a prompt in Supabase dashboard

**Connection timeout in SQL**
- Use Method 1 and run migrations one by one
- Wait a few seconds between each migration

---

That's it! You're ready to use Limbo. 🚀
