# Limbo

**Let shared experiences spark genuine conversations.**

Limbo is a social connection platform designed for new graduates and young professionals (22-28) that restores the missing scaffolding of post-college social life by reintroducing structure and randomness through AI-powered prompts, experience-based discovery, and authentic connection tools.

## Overview

Limbo addresses the post-grad social friction by providing:
- **Daily AI-Powered Prompts** - Gemini-generated prompts that spark meaningful reflection
- **Experience-Based Discovery** - Match with others based on shared experiences, not stated preferences
- **Postcards** - Low-friction way to reach out and spark conversations
- **Temporary Shared Spaces** - Explore connections with built-in expiration (extendable if meaningful)
- **Comprehensive Messaging** - Multi-modal communication that stays in-app
- **Private Friend Groups** - Intimate spaces for close friend circles

## Project Structure

This is a monorepo containing:

```
Limbo/
├── mobile/          # React Native mobile app (iOS & Android)
├── backend/         # Node.js + Express API server
├── shared/          # Shared TypeScript types and utilities
├── docs/            # Documentation
│   └── database/    # Database schema and setup
└── .github/         # GitHub workflows and CI/CD
```

## Tech Stack

### Mobile App
- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Navigation**: React Navigation
- **State Management**: Zustand
- **API Client**: Axios
- **Real-time**: Socket.IO Client

### Backend API
- **Framework**: Node.js + Express
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **Real-time**: Socket.IO
- **AI**: Google Gemini API
- **Authentication**: Supabase Auth + JWT
- **Logging**: Winston
- **Scheduling**: node-cron

### Shared
- **TypeScript types** for all entities
- **API response interfaces**
- **Utility types**

## Getting Started

### Prerequisites

- Node.js 18+ and npm 9+
- Expo CLI (`npm install -g expo-cli`)
- Supabase account
- Google Gemini API key
- iOS Simulator (for iOS development) or Android Studio (for Android)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Limbo
```

### 2. Install Dependencies

```bash
npm run install:all
```

This will install dependencies for all workspaces (mobile, backend, shared).

### 3. Set Up Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Fill in your credentials:

```env
# Supabase
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# Backend
PORT=3000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here

# Mobile App
API_BASE_URL=http://localhost:3000
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Set Up the Database

Follow the instructions in [`docs/database/README.md`](docs/database/README.md) to:
1. Create a Supabase project
2. Run the database schema
3. Configure storage buckets
4. Set up authentication

### 5. Build Shared Types

```bash
npm run shared
```

### 6. Run the Backend

```bash
npm run backend
```

The API will be available at `http://localhost:3000`.

### 7. Run the Mobile App

In a new terminal:

```bash
npm run mobile
```

This will start the Expo development server. You can then:
- Press `i` to open iOS Simulator
- Press `a` to open Android Emulator
- Scan the QR code with Expo Go app on your physical device

## Development

### Workspace Commands

```bash
# Run mobile app
npm run mobile

# Run backend in dev mode (with hot reload)
npm run backend

# Build shared types
npm run shared

# Run backend in production mode
npm run backend:prod

# Run linting across all workspaces
npm run lint

# Run tests across all workspaces
npm run test

# Type check all workspaces
npm run type-check

# Clean all node_modules and build artifacts
npm run clean
```

### Mobile App Structure

```
mobile/
├── src/
│   ├── screens/       # Screen components
│   ├── components/    # Reusable UI components
│   ├── navigation/    # Navigation configuration
│   ├── services/      # API and external services
│   ├── store/         # State management (Zustand)
│   ├── hooks/         # Custom React hooks
│   ├── utils/         # Utility functions
│   ├── constants/     # App constants
│   └── types/         # TypeScript types
├── assets/            # Images, fonts, etc.
└── App.tsx           # Root component
```

### Backend Structure

```
backend/
├── src/
│   ├── routes/        # API route definitions
│   ├── controllers/   # Request handlers
│   ├── services/      # Business logic
│   ├── middleware/    # Express middleware
│   ├── config/        # Configuration files
│   ├── utils/         # Utility functions
│   └── types/         # TypeScript types
└── logs/             # Application logs
```

## Key Features

### Phase 1: Core Experience (MVP)
- ✅ Daily prompt system with Gemini integration
- ✅ Multi-modal response capabilities
- ✅ Friend network and response discovery
- ✅ Postcard feature for lightweight messaging
- ✅ Temporary shared spaces with expiration/extension
- ✅ Basic 1:1 messaging with multi-modal support
- ✅ Private Mode toggle
- ✅ Private friend count/list management

### Phase 2: Communication & Groups (In Progress)
- [ ] Enhanced in-app messaging (media gallery, voice memos, prompt sharing)
- [ ] Group creation and group chat functionality
- [ ] Group feed for shared prompt responses
- [ ] Optional read receipts and typing indicators
- [ ] Comprehensive notification system

### Phase 3: Discovery & Refinement (Planned)
- [ ] Explore view with algorithmic matching
- [ ] Progressive reveal card design
- [ ] Anti-streak randomness implementation
- [ ] "Not Now" soft decline mechanics
- [ ] Profile curation options (user-controlled vs. algorithmic)
- [ ] Prompt Library expansion and categorization

### Phase 4: Advanced Features (Future)
- [ ] Moments view (fleeting, situational responses)
- [ ] Group-specific prompts
- [ ] Advanced matching signals and vibe indicators
- [ ] Personalized prompt suggestions (Gemini-powered)
- [ ] Analytics dashboard for users

## API Documentation

### Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Key Endpoints

- `GET /api/prompts/daily` - Get today's daily prompt
- `GET /api/prompts/library` - Get prompt library (categorized)
- `POST /api/prompts/responses` - Submit a prompt response
- `GET /api/users/:id` - Get user profile
- `POST /api/messages` - Send a message
- `POST /api/postcards` - Send a postcard
- `GET /api/groups` - Get user's groups
- `POST /api/groups` - Create a new group

(Full API documentation coming soon)

## Environment Variables

See `.env.example` for all required environment variables.

## Testing

```bash
# Run all tests
npm run test

# Run tests for specific workspace
npm run test --workspace=backend
npm run test --workspace=mobile
```

## Deployment

### Backend Deployment

The backend can be deployed to:
- Heroku
- AWS (ECS, Elastic Beanstalk)
- Google Cloud Platform
- DigitalOcean App Platform
- Railway
- Render

Make sure to set all environment variables in your deployment platform.

### Mobile App Deployment

Build and deploy using Expo EAS:

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas build:configure

# Build for iOS
npm run build:ios

# Build for Android
npm run build:android

# Submit to stores
eas submit
```

## Contributing

1. Create a feature branch from `main`
2. Make your changes
3. Ensure all tests pass
4. Submit a pull request

## Design Principles

### What We Must Avoid
❌ Public engagement metrics (likes, follower counts, streaks)
❌ Binary accept/reject mechanics
❌ Performance or virality incentives
❌ Photo-first, dating-app-style interfaces
❌ Optimization anxiety (numerical scores, rankings)

### What We Must Preserve
✅ Psychological safety for lightweight interaction
✅ Authentic self-expression without judgment
✅ Social flexibility (extend or let expire naturally)
✅ Non-transactional, non-competitive interactions
✅ Reversible, low-commitment social actions
✅ Serendipity through controlled randomness
✅ Intimacy and privacy (friend counts private, groups private)

## License

MIT

## Support

For questions or issues, please open an issue on GitHub.

---

**Limbo** - Let shared experiences spark genuine conversations.
