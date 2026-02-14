# Limbo Web Application 🌟

A beautiful web application for daily prompts and reflections, now powered by **Firebase**!

## ✨ Features

- **🔐 User Authentication**: Secure signup and login with Firebase Auth
- **📝 Daily Prompts**: Get a new thought-provoking prompt every day
- **💬 Response System**: Write, edit, and save your responses to prompts
- **🎨 Beautiful UI**: Modern gradient-based design with smooth animations
- **⚡ Real-time Updates**: Powered by Firestore for instant data synchronization
- **🔒 Secure**: Firestore security rules protect user data

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- A Firebase account (free tier works perfectly)

### 1. Firebase Setup (Required - 5 minutes)

Your Firebase project is already created! Now you need to enable the services:

#### Enable Authentication
1. Go to: https://console.firebase.google.com/project/limbo-e8bd1/authentication
2. Click **"Get Started"**
3. Enable **"Email/Password"** provider
4. Click **"Save"**

#### Enable Firestore
1. Go to: https://console.firebase.google.com/project/limbo-e8bd1/firestore
2. Click **"Create database"**
3. Choose **"Start in test mode"**
4. Select your region
5. Click **"Enable"**

#### Set Security Rules
1. In Firestore, click the **"Rules"** tab
2. Copy contents from `/firestore.rules`
3. Paste and click **"Publish"**

### 2. Install Dependencies

```bash
cd web
npm install
```

### 3. Initialize Database

Add today's daily prompt to Firestore:

```bash
node init-firestore.js
```

You should see: `✅ Daily prompt created successfully!`

### 4. Run the App

```bash
npm run dev
```

The app will be available at **http://localhost:5173**

### 5. Create an Account

1. Open http://localhost:5173
2. Click **"Sign up"**
3. Enter your email, username, and password
4. Start responding to daily prompts!

## 📁 Project Structure

```
web/
├── src/
│   ├── components/          # React components
│   │   └── ProtectedRoute.tsx
│   ├── contexts/            # React contexts
│   │   └── AuthContext.tsx  (Firebase Auth)
│   ├── hooks/              # Custom React hooks
│   │   └── usePrompts.ts   (Firestore queries)
│   ├── lib/                # Config files
│   │   └── firebase.ts     (Firebase initialization)
│   ├── pages/              # Page components
│   │   ├── Home.tsx
│   │   ├── Login.tsx
│   │   └── Signup.tsx
│   ├── App.tsx             # Main app with routing
│   ├── App.css             # Styles
│   └── main.tsx            # Entry point
├── init-firestore.js       # Database initialization script
├── .env                    # Environment variables
└── package.json
```

## 🛠️ Technologies Used

- **React 19**: Latest React with hooks
- **TypeScript**: Type-safe development
- **Vite**: Lightning-fast build tool
- **React Router**: Client-side routing
- **TanStack Query**: Data fetching and caching
- **Firebase**: Backend-as-a-Service
  - **Firebase Auth**: User authentication
  - **Firestore**: NoSQL database
  - **Firebase Analytics**: Usage tracking
- **date-fns**: Date formatting

## 🔥 Firestore Collections

The app uses these collections:

### `users`
```typescript
{
  id: string (document ID = user UID)
  email: string
  username: string
  displayName: string
  photoUrl?: string
  bio?: string
  createdAt: Timestamp
  updatedAt: Timestamp
  isPrivateMode: boolean
  isDiscoverable: boolean
}
```

### `prompts`
```typescript
{
  id: string (auto-generated)
  text: string
  category: string
  isDaily: boolean
  dailyDate?: string (YYYY-MM-DD)
  geminiGenerated: boolean
  createdAt: Timestamp
}
```

### `prompt_responses`
```typescript
{
  id: string (auto-generated)
  promptId: string
  userId: string
  responseType: 'text' | 'photo' | 'video' | 'audio'
  content: {
    text?: string
    mediaUrl?: string
  }
  isPublic: boolean
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

## 📜 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Lint code

## 🔒 Security

Firestore security rules ensure:
- ✅ Users can only edit their own data
- ✅ Anyone can read prompts
- ✅ Users can only read public responses or their own
- ✅ All mutations require authentication

## 🐛 Troubleshooting

### "Missing or insufficient permissions"
- Make sure Firestore security rules are published
- Check that Authentication is enabled

### "No daily prompt showing"
- Run `node init-firestore.js` to add today's prompt
- Check Firestore console to see if prompt exists

### Authentication errors
- Verify Email/Password auth is enabled in Firebase Console
- Check browser console for detailed error messages

### Build errors
- Delete `node_modules` and run `npm install` again
- Restart the dev server

## 🎯 Next Features to Implement

- [ ] Photo/video responses
- [ ] Group sharing
- [ ] Friend system
- [ ] Response discovery feed
- [ ] User profiles
- [ ] Dark/light theme toggle
- [ ] AI-generated prompts with Gemini
- [ ] Push notifications

## 📝 Environment Variables

The `.env` file contains your Firebase configuration:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_MEASUREMENT_ID=...
```

## 📄 License

MIT

## 🤝 Contributing

This is a personal project, but feedback and suggestions are welcome!

---

**Built with ❤️ using React, TypeScript, and Firebase**
