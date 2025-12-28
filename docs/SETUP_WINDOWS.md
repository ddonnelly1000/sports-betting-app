# Development Setup Guide - WINDOWS EDITION

This guide is specifically for Windows users building an iOS React Native app. The original SETUP.md was for macOS - this version is for you!

## 🎯 The Windows + iOS Strategy

**Here's the truth:** You cannot develop iOS apps directly on Windows without a Mac... BUT you can use **Expo** to develop on Windows and test on a real iPhone!

### How This Works:
1. **Develop on Windows** - Write all your code on your PC
2. **Test on iPhone** - Use the free "Expo Go" app to see your app on your actual iPhone in real-time
3. **Build with Cloud** - When ready for TestFlight, use Expo's EAS Build service (runs on their Macs)
4. **No Mac needed!** - Everything else happens on your Windows machine

---

## System Requirements

**You MUST have:**
- **Windows 10 or Windows 11**
- **At least 50GB free disk space**
- **8GB RAM minimum** (16GB recommended)
- **Stable internet connection**
- **An iPhone** (for testing) OR willingness to build Android version first

---

## Install Required Software

### Step 1: Install Node.js

Node.js is the JavaScript runtime for React Native.

1. Go to https://nodejs.org
2. Download the **LTS version** (Long Term Support)
3. Run the installer
4. **Important**: Check the box that says "Automatically install necessary tools"
5. Restart your computer after installation

**Verify installation:**
Open Command Prompt (Win + R, type `cmd`, press Enter) and run:
```bash
node --version
npm --version
```

You should see versions like `v20.x.x` and `10.x.x`

---

### Step 2: Install Python

Python will run your data pipeline and prediction models.

**You already have Python 3.14.0 installed! ✅**

Verify by running:
```bash
python --version
```

If you need to reinstall or update:
1. Go to https://www.python.org/downloads/
2. Download latest Python 3.11 or 3.12
3. Run installer
4. **IMPORTANT**: Check "Add Python to PATH"
5. Click "Install Now"

---

### Step 3: Install Git

**You already have Git installed! ✅** (version 2.52.0)

If you need it later:
1. Go to https://git-scm.com/download/win
2. Download and run installer
3. Use default settings
4. Restart Command Prompt after installation

---

### Step 4: Install Visual Studio Code

VS Code is the best code editor for React Native on Windows.

1. Go to https://code.visualstudio.com
2. Download for Windows
3. Run installer
4. **Recommended**: Check all boxes during installation:
   - "Add 'Open with Code' to context menu"
   - "Add to PATH"

**Install VS Code Extensions:**

Open VS Code, press Ctrl+Shift+X, and install:
- **ES7+ React/Redux/React-Native snippets**
- **Prettier - Code formatter**
- **ESLint**
- **React Native Tools**
- **Python** (by Microsoft)

---

### Step 5: Install Windows Terminal (Optional but Recommended)

Better than Command Prompt!

1. Open Microsoft Store
2. Search for "Windows Terminal"
3. Install (it's free)
4. Set as default terminal

---

### Step 6: Install Expo CLI

```bash
npm install -g expo-cli
```

**Verify:**
```bash
expo --version
```

---

### Step 7: Install EAS CLI (for building iOS apps)

```bash
npm install -g eas-cli
```

**Verify:**
```bash
eas --version
```

---

## Install Expo Go on Your iPhone

This is how you'll test your app!

1. Open App Store on your iPhone
2. Search for "Expo Go"
3. Install (it's free)
4. Open it once to grant permissions

**Make sure your iPhone and Windows PC are on the same WiFi network!**

---

## Create Accounts

### Step 1: Expo Account

**Free**

1. Go to https://expo.dev
2. Click "Sign Up"
3. Create account
4. Verify email

**Login on your computer:**
```bash
expo login
```

Enter your email and password.

---

### Step 2: Apple Developer Account

**Cost: $99/year (REQUIRED for TestFlight eventually)**

You can skip this for now and create it later when you're ready for TestFlight.

1. Go to https://developer.apple.com
2. Sign in with your Apple ID
3. Enroll in Apple Developer Program
4. Pay $99
5. Wait 24-48 hours for approval

---

### Step 3: Supabase Account

**Free tier is perfect**

1. Go to https://supabase.com
2. Click "Start your project"
3. Sign in with GitHub
4. Create new project:
   - Name: "nba-betting-assistant"
   - Database password: **SAVE THIS!**
   - Region: Choose closest to you (US East, US West, Europe, etc.)
5. Wait 2-3 minutes for project creation

**Save these** (Settings → API):
- Project URL (looks like: https://xxxxx.supabase.co)
- anon/public key

---

### Step 4: The Odds API

**Free tier: 500 requests/month**

1. Go to https://the-odds-api.com
2. Click "Get API Key"
3. Fill out form
4. Check email for API key
5. **SAVE THIS KEY**

---

### Step 5: GitHub Account

**Free**

1. Go to https://github.com
2. Sign up if you don't have an account
3. Verify email

**Configure Git:**
```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

---

## Create Your React Native Project

### Step 1: Navigate to Your Projects Folder

```bash
# Create a projects folder if you don't have one
mkdir C:\Projects
cd C:\Projects
```

Or navigate to wherever you want your code:
```bash
cd Documents
```

---

### Step 2: Create Expo Project

```bash
npx create-expo-app Sports-Betting-App
```

Wait 2-3 minutes for creation.

```bash
cd Sports-Betting-App
```

---

### Step 3: Start the Development Server

```bash
npx expo start
```

You should see:
- A QR code
- Options to press 'w' for web, etc.
- A URL like `exp://192.168.x.x:8081`

**Keep this terminal window open!**

---

### Step 4: Test on Your iPhone

1. **Make sure iPhone and PC are on the SAME WiFi**
2. Open Expo Go app on your iPhone
3. **Scan the QR code** from your terminal
4. Wait 10-30 seconds for the app to load
5. You should see "Open up App.js to start working on your app!"

🎉 **IT WORKS!**

---

### Step 5: Make Your First Edit

1. Open VS Code in your project folder:
```bash
code .
```

2. Open `App.js`
3. Find the text: `"Open up App.js to start working on your app!"`
4. Change it to: `"My NBA Betting Assistant!"`
5. Save the file (Ctrl+S)
6. Watch your iPhone - the app should automatically reload!
7. You should now see your new text!

🎊 **You just made your first change to a React Native app!**

---

## Install Project Dependencies

```bash
# React Navigation
npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack

# Required dependencies
npx expo install react-native-screens react-native-safe-area-context

# Supabase
npm install @supabase/supabase-js

# AsyncStorage
npx expo install @react-native-async-storage/async-storage

# Date utilities
npm install date-fns

# Icons
npx expo install @expo/vector-icons

# Environment variables
npm install react-native-dotenv
```

---

## Set Up Python Environment

```bash
# Create virtual environment
python -m venv venv

# Activate it (Windows)
venv\Scripts\activate

# Install packages
pip install nba_api requests python-dotenv supabase pandas numpy
```

---

## Set Up the Database

### Step 1: Go to Supabase Dashboard

1. Login to https://app.supabase.com
2. Select your project
3. Click "SQL Editor" in left sidebar
4. Click "New query"

### Step 2: Create Tables

Copy and paste this SQL:

```sql
-- Teams table
CREATE TABLE teams (
  id SERIAL PRIMARY KEY,
  team_id INTEGER UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  abbreviation VARCHAR(5) NOT NULL,
  city VARCHAR(100),
  conference VARCHAR(20),
  division VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Games table
CREATE TABLE games (
  id SERIAL PRIMARY KEY,
  game_id VARCHAR(50) UNIQUE NOT NULL,
  game_date DATE NOT NULL,
  season INTEGER NOT NULL,
  home_team_id INTEGER REFERENCES teams(team_id),
  away_team_id INTEGER REFERENCES teams(team_id),
  home_score INTEGER,
  away_score INTEGER,
  status VARCHAR(20) DEFAULT 'scheduled',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Team stats table
CREATE TABLE team_stats (
  id SERIAL PRIMARY KEY,
  team_id INTEGER REFERENCES teams(team_id),
  season INTEGER NOT NULL,
  games_played INTEGER,
  wins INTEGER,
  losses INTEGER,
  offensive_rating DECIMAL(5,2),
  defensive_rating DECIMAL(5,2),
  pace DECIMAL(5,2),
  true_shooting_pct DECIMAL(5,4),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(team_id, season)
);

-- Odds table
CREATE TABLE odds (
  id SERIAL PRIMARY KEY,
  game_id VARCHAR(50) REFERENCES games(game_id),
  sportsbook VARCHAR(50),
  spread_home DECIMAL(4,1),
  spread_away DECIMAL(4,1),
  total DECIMAL(5,1),
  moneyline_home INTEGER,
  moneyline_away INTEGER,
  last_updated TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Predictions table
CREATE TABLE predictions (
  id SERIAL PRIMARY KEY,
  game_id VARCHAR(50) REFERENCES games(game_id),
  model_type VARCHAR(50) NOT NULL,
  predicted_home_score DECIMAL(5,1),
  predicted_away_score DECIMAL(5,1),
  win_probability_home DECIMAL(5,4),
  predicted_spread DECIMAL(4,1),
  predicted_total DECIMAL(5,1),
  confidence DECIMAL(5,4),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_games_date ON games(game_date);
CREATE INDEX idx_games_status ON games(status);
CREATE INDEX idx_odds_game_id ON odds(game_id);
CREATE INDEX idx_predictions_game_id ON predictions(game_id);
```

Click **Run** (or press Ctrl + Enter)

You should see: "Success. No rows returned"

**Verify:** Click "Table Editor" - you should see 5 tables!

---

## Configure Environment Variables

### Step 1: Create .env file

In VS Code, create a new file called `.env` in your project root:

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
ODDS_API_KEY=your-odds-api-key-here
```

Replace with your actual values!

### Step 2: Update .gitignore

Make sure `.env` is in your `.gitignore` file (it should already be there).

---

## Building for iOS (When Ready for TestFlight)

When you're ready to build the actual iOS app for TestFlight:

```bash
# Login to Expo
eas login

# Configure your project
eas build:configure

# Build for iOS (happens in the cloud!)
eas build --platform ios
```

This uses Expo's Mac servers to build your iOS app - **no Mac needed on your end!**

**Cost**: Free for first few builds, then $29/month for unlimited builds.

---

## Testing Your Setup

Run through this checklist:

- [ ] `node --version` works
- [ ] `python --version` works
- [ ] `git --version` works
- [ ] `expo --version` works
- [ ] `npx expo start` starts the dev server
- [ ] Expo Go on iPhone can connect and show the app
- [ ] You can edit App.js and see changes on your iPhone
- [ ] Supabase tables are created
- [ ] .env file has your API keys

---

## Android Development (Optional)

If you want to also build for Android on Windows:

### Install Android Studio

1. Download from https://developer.android.com/studio
2. Run installer (takes 30-60 minutes)
3. Open Android Studio
4. Tools → SDK Manager → Install Android SDK
5. Tools → AVD Manager → Create Virtual Device
6. Choose a phone (Pixel 5 recommended)
7. Download system image (Android 13 recommended)

### Test Android

```bash
npx expo start
```

Press `a` to open in Android emulator.

---

## Troubleshooting

### "Expo Go won't connect to my app"

1. Make sure iPhone and PC are on the **same WiFi network**
2. Check Windows Firewall isn't blocking ports
3. Try using the tunnel option: `npx expo start --tunnel`
4. Restart both the dev server and Expo Go app

### "Cannot find module..."

```bash
rm -rf node_modules
npm install
npx expo start --clear
```

### Python virtual environment issues

Make sure you're activating it correctly on Windows:
```bash
venv\Scripts\activate
```

(Not `source venv/bin/activate` - that's for Mac/Linux)

### Port already in use

```bash
# Kill process on port 8081
npx kill-port 8081

# Or start on different port
npx expo start --port 8082
```

---

## The Windows + iOS Development Workflow

Here's your daily workflow:

1. **Morning**:
   ```bash
   cd C:\Projects\Sports-Betting-App
   npx expo start
   ```

2. **Development**:
   - Edit code in VS Code on Windows
   - Save files (Ctrl+S)
   - App automatically reloads on your iPhone
   - See changes instantly!

3. **Testing**:
   - Shake your iPhone to open Expo Go menu
   - Can reload, open debugger, etc.

4. **Debugging**:
   - Press `j` in terminal for debugger
   - Opens Chrome DevTools
   - Can inspect console, network, etc.

5. **Building** (later):
   ```bash
   eas build --platform ios
   ```
   - Happens in cloud on Expo's Macs
   - Get .ipa file to upload to TestFlight

---

## Cost Summary for Windows Users

| Item | Cost | When |
|------|------|------|
| Development (Windows) | FREE | Now |
| Expo Go app | FREE | Now |
| Expo account | FREE | Now |
| Supabase | FREE | Now (free tier) |
| The Odds API | FREE | Now (500 req/month) |
| VS Code | FREE | Now |
| Node.js, Python, Git | FREE | Now |
| Apple Developer Account | $99/year | When ready for TestFlight |
| EAS Build (for iOS builds) | $29/month | When ready to build |
| **Total for development** | **$0** | |
| **Total for TestFlight** | **$128** first month | Later |

---

## Advantages of This Approach

✅ **No Mac needed** for development
✅ **Test on real iPhone** - better than simulator anyway
✅ **Same code works** for both iOS and Android
✅ **Cheaper** than buying a Mac
✅ **Cloud builds** are actually faster than local builds
✅ **Your Windows PC** is probably more powerful for coding

---

## When You'll Need to Pay

- **Week 1-20**: Everything is FREE ✅
- **Week 21** (TestFlight):
  - Apple Developer Account: $99
  - EAS Build: $29/month
  - Total: $128

So you can develop for **5 months completely free**, then pay only when you're ready to ship!

---

## Next Steps

Now that you're set up for Windows:

1. ✅ Create the Expo project
2. ✅ Run it on your iPhone
3. ✅ Set up database
4. ✅ Configure environment variables
5. 🎉 Start building features!

**Say: "Claude, I'm ready to start building the app!"**

---

## Resources for Windows + React Native

- **Expo Docs**: https://docs.expo.dev (excellent for Windows)
- **React Native on Windows**: https://reactnative.dev/docs/environment-setup (choose "Expo Go")
- **EAS Build**: https://docs.expo.dev/build/introduction/
- **Windows Terminal**: https://aka.ms/terminal

You're all set! Windows is actually a great platform for React Native development with Expo. Let's build! 🚀
