# Firebase Setup Guide

## ✅ What's Already Done

1. Firebase SDK installed
2. Firebase configuration added to the app
3. Authentication context updated to use Firebase Auth
4. Firestore queries implemented for prompts and responses

## 🔧 What You Need to Do

### Step 1: Enable Firebase Services

Go to your Firebase Console: https://console.firebase.google.com/project/limbo-e8bd1

#### Enable Authentication

1. Click **"Authentication"** in the left sidebar
2. Click **"Get Started"**
3. Click **"Email/Password"** under Sign-in providers
4. Toggle **"Enable"**
5. Click **"Save"**

#### Enable Firestore Database

1. Click **"Firestore Database"** in the left sidebar
2. Click **"Create database"**
3. Choose **"Start in test mode"** (we'll add rules next)
4. Select a region (choose one close to you)
5. Click **"Enable"**

### Step 2: Set Up Firestore Security Rules

1. In the Firestore Database page, click the **"Rules"** tab
2. Copy the contents of `/firestore.rules` from this project
3. Paste it into the Rules editor
4. Click **"Publish"**

### Step 3: Add Initial Data

Run this command to add today's daily prompt:

```bash
node web/init-firestore.js
```

You should see:
```
✅ Daily prompt created successfully!
✨ Database is ready!
```

### Step 4: Create Firestore Indexes (Optional but Recommended)

For better query performance, you may need to create indexes. Firebase will automatically prompt you to create them when needed.

If you see an error about missing indexes:
1. Click the link in the error message
2. It will take you directly to create the index
3. Wait for the index to build (usually 1-2 minutes)

## 🎉 You're Done!

Your app is now running on Firebase!

Open http://localhost:5173 and:
1. Sign up for an account
2. See today's daily prompt
3. Submit your response

## 📊 Firebase Collections Structure

Your Firestore database has these collections:

- **users**: User profiles and settings
  - id (document ID = user UID)
  - email, username, displayName
  - createdAt, updatedAt
  - isPrivateMode, isDiscoverable

- **prompts**: Daily prompts
  - id (auto-generated)
  - text, category
  - isDaily, dailyDate
  - geminiGenerated, createdAt

- **prompt_responses**: User responses to prompts
  - id (auto-generated)
  - promptId, userId
  - responseType, content
  - isPublic, createdAt, updatedAt

- **groups**: User groups (for future features)
  - id (auto-generated)
  - name, description
  - createdBy, createdAt, isPrivate

- **group_members**: Group memberships
  - id (auto-generated)
  - groupId, userId
  - joinedAt, role

## 🔒 Security

The Firestore security rules ensure:
- Users can only edit their own data
- Anyone can read prompts
- Users can only read public responses or their own responses
- Proper authentication is enforced

## 🐛 Troubleshooting

**"Missing or insufficient permissions"**
- Make sure you've published the security rules from firestore.rules

**"No daily prompt showing"**
- Run `node web/init-firestore.js` to add today's prompt

**Authentication errors**
- Make sure Email/Password authentication is enabled in Firebase Console

**Build errors**
- Restart the dev server: Stop it and run `npm run dev` again
