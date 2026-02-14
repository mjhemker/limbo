# Limbo Quick Start Guide

Get up and running with Limbo in under 10 minutes!

## Prerequisites Checklist

Before you begin, make sure you have:
- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm 9+ installed (`npm --version`)
- [ ] Git installed
- [ ] A code editor (VS Code recommended)
- [ ] iOS Simulator (Mac only) or Android Studio

## Step-by-Step Setup

### 1. Get the Code

```bash
# Navigate to where you want the project
cd ~/Projects

# If you haven't cloned yet
git clone <repository-url>
cd Limbo
```

### 2. Install Everything

```bash
# Install all dependencies for all workspaces
npm run install:all
```

This will take a few minutes. Grab a coffee! ☕

### 3. Set Up Supabase (5 minutes)

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in:
   - Project name: "limbo-dev"
   - Database password: (save this!)
   - Region: Choose closest to you
4. Wait for project to be created (~2 minutes)
5. Once ready, go to **Settings > API**
6. Copy these values:
   - Project URL
   - `anon` `public` key
   - `service_role` `secret` key

### 4. Get Gemini API Key (2 minutes)

1. Go to [ai.google.dev](https://ai.google.dev)
2. Click "Get API Key"
3. Create a new API key
4. Copy the key

### 5. Configure Environment

```bash
# Copy the example env file
cp .env.example .env

# Open in your editor
code .env  # or vim .env, nano .env, etc.
```

Fill in these required values:
```env
SUPABASE_URL=<from step 3>
SUPABASE_ANON_KEY=<from step 3>
SUPABASE_SERVICE_ROLE_KEY=<from step 3>
GEMINI_API_KEY=<from step 4>
JWT_SECRET=<any random string, e.g., "my-super-secret-key-123">

# Mobile app needs these too
EXPO_PUBLIC_SUPABASE_URL=<same as SUPABASE_URL>
EXPO_PUBLIC_SUPABASE_ANON_KEY=<same as SUPABASE_ANON_KEY>
```

### 6. Set Up Database

1. Go to your Supabase project
2. Click **SQL Editor** in the left sidebar
3. Click "New Query"
4. Copy the contents of `docs/database/schema.sql`
5. Paste into the SQL editor
6. Click "Run" (bottom right)
7. Wait for success message

### 7. Set Up Storage Buckets

In your Supabase project:
1. Click **Storage** in the left sidebar
2. Create these buckets (click "New bucket"):
   - `prompt-responses` (Public)
   - `profile-photos` (Public)
   - `group-photos` (Public)
   - `messages` (Private)

### 8. Build Shared Types

```bash
npm run shared
```

### 9. Start the Backend

```bash
# In your first terminal
npm run backend
```

You should see:
```
Server running on port 3000 in development mode
Health check available at http://localhost:3000/health
```

Test it: Open [http://localhost:3000/health](http://localhost:3000/health) in your browser

### 10. Start the Mobile App

```bash
# In a NEW terminal (keep backend running)
npm run mobile
```

This will:
1. Start the Expo development server
2. Open a browser with QR code
3. Show you the console output

**To run the app:**
- Press `i` for iOS Simulator (Mac only)
- Press `a` for Android Emulator (requires Android Studio)
- Scan QR code with Expo Go app on your phone

## Verify Everything Works

1. **Backend**: Visit http://localhost:3000/health
   - Should return JSON with `"status": "healthy"`

2. **Mobile App**: App should load without errors
   - You should see placeholder screens for Home, Explore, Messages, Groups, Profile

3. **Database**: Go to Supabase Dashboard > Table Editor
   - You should see all tables (users, prompts, messages, etc.)

## Common Issues

### "Cannot find module '@limbo/shared'"
```bash
# Build the shared package
cd shared
npm run build
cd ..
```

### "EADDRINUSE: address already in use :::3000"
```bash
# Kill the process using port 3000
# Mac/Linux:
lsof -ti:3000 | xargs kill -9

# Then restart backend
npm run backend
```

### "Expo command not found"
```bash
# Install Expo CLI globally
npm install -g expo-cli
```

### iOS Simulator doesn't open
- Make sure Xcode is installed (Mac only)
- Open Xcode at least once to agree to license
- Run `sudo xcode-select --switch /Applications/Xcode.app`

### Android Emulator doesn't open
- Make sure Android Studio is installed
- Create a virtual device in Android Studio (AVD Manager)
- Make sure emulator is running before pressing `a`

## Next Steps

Now that you're set up:

1. **Explore the codebase**:
   - `mobile/src/` - Mobile app code
   - `backend/src/` - Backend API code
   - `shared/src/` - Shared TypeScript types

2. **Read the docs**:
   - `README.md` - Full project documentation
   - `docs/database/README.md` - Database documentation
   - PRD (Product Requirements Document) - Feature details

3. **Start developing**:
   - Create a feature branch: `git checkout -b feature/your-feature`
   - Make changes
   - Test locally
   - Commit and push

## Development Workflow

```bash
# Terminal 1: Backend
npm run backend

# Terminal 2: Mobile
npm run mobile

# Make changes, they auto-reload!
```

## Need Help?

- Check the main README.md for detailed documentation
- Open an issue on GitHub
- Ask in the team chat

Happy coding! 🚀
