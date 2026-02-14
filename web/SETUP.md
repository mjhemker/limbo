# Limbo Web App Setup

## Database Setup

Before running the web app, you need to set up the database schema in Supabase.

### Option 1: Using Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard: https://app.supabase.com/project/wycjulvhjjuafpvffuur
2. Navigate to the SQL Editor
3. Copy the contents of `/supabase/schema.sql`
4. Paste it into the SQL Editor and run it

### Option 2: Using psql (if you have PostgreSQL installed)

```bash
psql "postgresql://postgres.wycjulvhjjuafpvffuur:kA17KwZX28xRmJXu@aws-0-us-west-1.pooler.supabase.com:6543/postgres" -f ../supabase/schema.sql
```

## Running the App

1. Make sure dependencies are installed:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser to the URL shown in the terminal (usually http://localhost:5173)

## Features

- User authentication (signup/login)
- Daily prompt display
- Submit and edit responses to prompts
- Responsive design

## Environment Variables

The `.env` file should already be configured with:
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key
