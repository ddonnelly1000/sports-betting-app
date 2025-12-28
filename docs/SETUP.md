# Development Setup Guide

This guide will walk you through setting up your development environment from scratch. This is written for beginners with little to no coding experience.

## Table of Contents

1. [System Requirements](#system-requirements)
2. [Install Required Software](#install-required-software)
3. [Create Accounts](#create-accounts)
4. [Initialize the Project](#initialize-the-project)
5. [Set Up the Database](#set-up-the-database)
6. [Configure Environment Variables](#configure-environment-variables)
7. [Run the App](#run-the-app)
8. [Troubleshooting](#troubleshooting)

---

## System Requirements

**You MUST have:**
- **macOS** (Big Sur or later) - Required for iOS development
- **At least 50GB free disk space**
- **8GB RAM minimum** (16GB recommended)
- **Stable internet connection**

**Your machine must be:**
- Intel or Apple Silicon (M1/M2/M3) Mac
- Running the latest macOS updates

---

## Install Required Software

### Step 1: Install Homebrew (Package Manager)

Homebrew makes it easy to install other software.

1. Open **Terminal** (Cmd + Space, type "Terminal", press Enter)
2. Copy and paste this command:

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

3. Press Enter and follow the prompts
4. Enter your Mac password when asked (it won't show on screen - that's normal)
5. Wait 5-10 minutes for installation

**Verify installation:**
```bash
brew --version
```
You should see something like `Homebrew 4.x.x`

---

### Step 2: Install Node.js

Node.js is the JavaScript runtime we'll use for React Native.

```bash
brew install node
```

**Verify installation:**
```bash
node --version
npm --version
```

You should see versions like `v20.x.x` and `10.x.x`

---

### Step 3: Install Python

Python will run our data pipeline and prediction models.

```bash
brew install python@3.11
```

**Verify installation:**
```bash
python3 --version
pip3 --version
```

You should see `Python 3.11.x` and `pip 23.x.x`

---

### Step 4: Install Xcode

Xcode is Apple's development environment, required for iOS apps.

**THIS IS THE BIGGEST DOWNLOAD (~15GB and takes 30-60 minutes)**

1. Open **App Store** on your Mac
2. Search for "Xcode"
3. Click "Get" or "Install"
4. Wait for download and installation (grab a coffee!)
5. Once installed, open Xcode
6. Accept the license agreement
7. Let Xcode install additional components

**Verify installation:**
```bash
xcode-select --version
```

---

### Step 5: Install Xcode Command Line Tools

```bash
xcode-select --install
```

Click "Install" in the popup window.

---

### Step 6: Install CocoaPods

CocoaPods manages iOS dependencies.

```bash
sudo gem install cocoapods
```

Enter your Mac password when prompted.

**Verify installation:**
```bash
pod --version
```

---

### Step 7: Install Watchman

Watchman watches files for changes (makes development faster).

```bash
brew install watchman
```

---

### Step 8: Install Expo CLI

Expo makes React Native development easier.

```bash
npm install -g expo-cli
```

**Verify installation:**
```bash
expo --version
```

---

### Step 9: Install Git

Git is for version control (saving your code history).

```bash
brew install git
```

**Configure Git:**
```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

---

## Create Accounts

### Step 1: Apple Developer Account

**Cost: $99/year (REQUIRED for TestFlight)**

1. Go to https://developer.apple.com
2. Click "Account"
3. Sign in with your Apple ID
4. Enroll in the Apple Developer Program
5. Pay the $99 annual fee
6. Wait 24-48 hours for approval

---

### Step 2: Expo Account

**Free**

1. Go to https://expo.dev
2. Click "Sign Up"
3. Create account (free tier is fine)
4. Verify your email

---

### Step 3: Supabase Account

**Free tier is perfect for MVP**

1. Go to https://supabase.com
2. Click "Start your project"
3. Sign in with GitHub (you'll need a GitHub account)
4. Create a new project:
   - Give it a name: "nba-betting-assistant"
   - Choose a database password (SAVE THIS!)
   - Select a region (closest to you)
   - Click "Create new project"
5. Wait 2-3 minutes for setup

**Save these values** (you'll need them later):
- Project URL (looks like: https://xxxxx.supabase.co)
- Project API keys (anon/public key)

Find these in: Settings → API

---

### Step 4: The Odds API

**Free tier: 500 requests/month**

1. Go to https://the-odds-api.com
2. Click "Get API Key"
3. Fill out the form (use your real email)
4. Check your email for the API key
5. **SAVE THIS KEY** - you'll need it later

---

### Step 5: GitHub Account

**Free**

1. Go to https://github.com
2. Sign up (if you don't have an account)
3. Verify your email

---

## Initialize the Project

### Step 1: Create the React Native Project

```bash
# Navigate to where you want your project
cd ~/Documents

# Create the project with Expo
npx create-expo-app Sports-Betting-App

# Navigate into the project
cd Sports-Betting-App
```

---

### Step 2: Install Additional Dependencies

```bash
# React Navigation (for screens)
npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack

# React Native screens and safe area
npx expo install react-native-screens react-native-safe-area-context

# Supabase client
npm install @supabase/supabase-js

# AsyncStorage for local data
npx expo install @react-native-async-storage/async-storage

# Date handling
npm install date-fns

# Icons
npx expo install @expo/vector-icons

# Environment variables
npm install react-native-dotenv
```

---

### Step 3: Install Python Dependencies

```bash
# Create a virtual environment
python3 -m venv venv

# Activate it
source venv/bin/activate

# Install required packages
pip3 install nba_api requests python-dotenv supabase pandas numpy
```

---

## Set Up the Database

### Step 1: Create Database Tables

1. Go to your Supabase dashboard: https://app.supabase.com
2. Select your project
3. Click on "SQL Editor" in the left sidebar
4. Click "New query"
5. Copy and paste this SQL:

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

6. Click "Run" (or press Cmd + Enter)
7. You should see "Success. No rows returned" - that's good!

---

## Configure Environment Variables

### Step 1: Create .env File

In your project root directory:

```bash
touch .env
```

### Step 2: Add Your Keys

Open `.env` in a text editor and add:

```
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
ODDS_API_KEY=your_odds_api_key_here
```

Replace with your actual values from earlier.

### Step 3: Create .env.example

```bash
cp .env .env.example
```

Edit `.env.example` and remove the actual values:

```
SUPABASE_URL=your_supabase_url_here
SUPABASE_ANON_KEY=your_supabase_anon_key_here
ODDS_API_KEY=your_odds_api_key_here
```

This file goes in Git, `.env` does not.

### Step 4: Update .gitignore

Make sure `.env` is in `.gitignore`:

```bash
echo ".env" >> .gitignore
```

---

## Run the App

### Step 1: Start the Development Server

```bash
npx expo start
```

You should see a QR code and some options.

### Step 2: Run on iOS Simulator

Press `i` in the terminal (or click "Run on iOS simulator" if you see it).

Xcode Simulator should open and load your app.

### Step 3: You Should See...

A basic Expo starter screen! 🎉

---

## Troubleshooting

### "Command not found: expo"

```bash
npm install -g expo-cli
```

### "Unable to resolve module..."

```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npx expo start --clear
```

### "CocoaPods not found"

```bash
sudo gem install cocoapods
cd ios && pod install && cd ..
```

### Simulator won't open

1. Open Xcode
2. Go to Xcode → Preferences → Locations
3. Make sure "Command Line Tools" is set to your Xcode version
4. Close and reopen Terminal

### Python module not found

```bash
# Make sure virtual environment is activated
source venv/bin/activate

# Reinstall packages
pip3 install -r requirements.txt
```

---

## Next Steps

Now that you're set up, you're ready to start building!

See the main [README.md](README.md) for the full project overview and development workflow.

**Recommended next steps:**
1. Familiarize yourself with React Native basics
2. Explore the Expo documentation
3. Set up your code editor (VS Code recommended)
4. Join the Expo Discord for help

---

## Getting Help

- **React Native Docs**: https://reactnative.dev/docs/getting-started
- **Expo Docs**: https://docs.expo.dev
- **Supabase Docs**: https://supabase.com/docs
- **Stack Overflow**: Tag questions with `react-native` and `expo`

**You can also ask Claude (me!) for help with any step in this process.**
