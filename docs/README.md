# NBA Sports Betting & Daily Fantasy Assistant

A React Native mobile application that provides data-driven analytics, predictions, and tools to help users make informed NBA sports betting decisions.

## 🎯 Project Status

**Stage**: Alpha MVP Development (Sessions 6/24 Complete)
**Platform**: iOS via Expo Go (Android coming later)
**Development**: In Active Development - Ahead of Schedule
**Target**: Closed alpha with 20 testers
**Last Updated**: December 27, 2024

### Current Progress:
- ✅ Full navigation system (3 tabs + detail screens)
- ✅ 30 NBA teams loaded
- ✅ Games display with matchup info
- ✅ Team and game detail screens
- ✅ Database integration (Supabase)
- 🔄 Team statistics (in progress)
- ⏳ Betting odds integration (pending)
- ⏳ Prediction models (planned)

## ⚖️ Legal Disclaimer

This application is for **informational and educational purposes only**. We do NOT:
- Facilitate real-money gambling
- Accept deposits or process bets
- Operate as a sportsbook or gambling platform

This is a sports analytics tool similar to FantasyLabs, RotoGrinders, and other prediction platforms.

## 🚀 Features (MVP)

### Core Features
- **Daily Games Dashboard**: View all NBA games with odds and predictions
- **Situational Analysis**: Back-to-back alerts, rest days, home/away splits
- **Prediction System**: Statistical models predicting game outcomes
- **Expected Value Calculator**: Compare predictions vs market odds
- **Bet Tracker**: Log and track your betting performance
- **Team Stats**: Advanced metrics (Off/Def rating, Pace, etc.)

### Coming Soon
- Player props analysis
- Customizable weighting system
- Machine learning models
- Daily fantasy (DFS) features
- Push notifications

## 🛠️ Tech Stack

- **Frontend**: React Native with Expo
- **Backend**: Python (data pipeline & predictions)
- **Database**: Supabase (PostgreSQL)
- **APIs**:
  - NBA stats (swar/nba_api)
  - Odds (The Odds API)
  - Advanced metrics (Basketball-Reference scraping)

## 📋 Prerequisites

Before you begin, ensure you have:

- **Windows 11** or **macOS** (both supported via Expo Go)
- **Node.js** (v18 or higher - currently using v24.12.0)
- **npm** (included with Node.js)
- **Python 3.9+** (for data pipeline - currently using 3.14.0)
- **Git** (v2.52.0 or higher)
- **Expo Go app** on iOS or Android device for testing
- **Apple Developer Account** ($99/year - only required for production TestFlight/App Store)

## 🏁 Getting Started

### Quick Start

```bash
# Clone the repository
git clone <your-repo-url>
cd Sports-Betting-App

# Install dependencies
npm install

# Start the development server
npx expo start
```

For detailed setup instructions, see [SETUP.md](SETUP.md)

## 📖 Documentation

- [SETUP.md](SETUP.md) - Detailed setup instructions
- [CLAUDE.md](CLAUDE.md) - Development guidelines for Claude Code
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) - System architecture (coming soon)
- [docs/API.md](docs/API.md) - API documentation (coming soon)

## 🗂️ Project Structure

```
Sports-Betting-App/
├── src/                    # React Native app source code
│   ├── screens/           # Screen components (5 screens created)
│   │   ├── GamesScreen.js
│   │   ├── GameDetailScreen.js
│   │   ├── TeamsScreen.js
│   │   ├── TeamDetailScreen.js
│   │   └── SettingsScreen.js
│   └── services/          # API calls and data fetching
│       └── supabase.js    # Supabase client configuration
├── backend/               # Python backend for data processing
│   ├── fetch_teams.py     # Fetch all 30 NBA teams
│   ├── fetch_games_and_odds.py  # Fetch games and odds
│   └── check_games.py     # Database verification script
├── docs/                  # Documentation
│   ├── CLAUDE.md          # Claude Code development guide
│   ├── README.md          # This file
│   ├── SESSION_NOTES.md   # Detailed session history
│   ├── NEXT_SESSION.md    # Quick start for next session
│   └── ROADMAP.md         # 24-session development plan
├── assets/                # App icons and splash screens
├── venv/                  # Python virtual environment
├── App.js                 # Main app entry point with navigation
├── database-schema.sql    # Database schema definition
├── .env                   # Environment variables (not in git)
└── package.json           # Node.js dependencies

```

## 🔑 Environment Variables

Create a `.env` file in the root directory:

```
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
ODDS_API_KEY=your_odds_api_key
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch
```

## 📱 Building & Deployment

```bash
# Build for iOS
eas build --platform ios

# Submit to TestFlight
eas submit --platform ios
```

## 🤝 Contributing

This is a private project currently in alpha development. Contributing guidelines will be added once the project moves to beta.

## 📄 License

Proprietary - All rights reserved

## 👥 Team

- Developer: [Your Name]
- AI Assistance: Claude (Anthropic)

## 📞 Support

For alpha testers: [Add your contact method]

---

**Built with ❤️ for smarter sports betting decisions**
