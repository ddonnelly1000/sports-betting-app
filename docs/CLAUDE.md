# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**NBA Sports Betting & Daily Fantasy Assistant** - A React Native mobile application that provides data-driven analytics, predictions, and tools to help users make informed sports betting decisions. The app focuses on NBA basketball, providing situational analysis, predictive modeling, expected value calculations, and bet tracking.

**Key Differentiator**: Users can customize the weight of various statistical metrics and heuristics to model their own decision-making process.

**Legal Status**: This is an informational/analytics tool only. We DO NOT facilitate real-money gambling, take deposits, or process bets. Similar to FantasyLabs, RotoGrinders, and other sports analytics platforms.

**Development Stage**: Alpha MVP (Closed testing with 20 users)

**Budget**: $3,000 for MVP, up to $50,000 for full production

## Development Commands

### Setup
```bash
# Install dependencies
npm install

# Install iOS dependencies (macOS only)
cd ios && pod install && cd ..

# Start development server
npx expo start
```

### Running the Application
```bash
# Run on iOS simulator (macOS only)
npx expo run:ios

# Run on Android emulator
npx expo run:android

# Run on physical device (scan QR code)
npx expo start
```

### Testing
```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run specific test file
npm test -- path/to/test.test.js
```

### Building
```bash
# Build for iOS (requires macOS and Apple Developer Account)
eas build --platform ios

# Build for Android
eas build --platform android

# Build for both platforms
eas build --platform all
```

### Linting
```bash
# Run ESLint
npm run lint

# Fix auto-fixable issues
npm run lint:fix
```

## Architecture

### High-Level Structure
- **Frontend**: React Native with Expo (iOS initially, Android later)
- **Backend**: Python scripts for data fetching and prediction models
- **Database**: Supabase (PostgreSQL) for data storage
- **APIs**:
  - NBA stats: swar/nba_api (free)
  - Odds data: The Odds API (free tier)
  - Basketball-Reference scraping for advanced metrics

### Key Components

**Mobile App (React Native)**
- `src/screens/`: UI screens (Home, GameDetail, TeamStats, BetTracker)
- `src/components/`: Reusable components (GameCard, PredictionBadge, etc.)
- `src/services/`: API calls and data fetching
- `src/utils/`: Helper functions (EV calculation, date formatting, etc.)
- `src/context/`: Global state management (React Context or Zustand)
- `src/navigation/`: React Navigation setup

**Data Pipeline (Python)**
- `backend/data_pipeline/`: Scripts to fetch and process NBA data
- `backend/models/`: Prediction models (ELO, regression, ML models)
- `backend/api/`: Optional FastAPI endpoints for real-time predictions

**Database (Supabase)**
- `teams`: NBA team information
- `games`: Schedule and results
- `team_stats`: Advanced metrics (off/def rating, pace, etc.)
- `odds`: Betting lines from sportsbooks
- `predictions`: Model outputs
- `user_bets`: Bet tracking (local storage in MVP, cloud later)

### Data Flow

1. **Daily at 6am EST**: Python script fetches fresh NBA data and odds
2. **Data Storage**: Results stored in Supabase PostgreSQL database
3. **Prediction Generation**: Python models calculate predictions and EV
4. **Mobile App**: Fetches data from Supabase via REST API
5. **User Interaction**: Views games, predictions, situational factors
6. **Bet Logging**: User logs bets, stored locally (AsyncStorage for MVP)
7. **Performance Tracking**: Track model accuracy and user bet results

### External Dependencies

**Free Tier (MVP)**
- swar/nba_api: NBA.com stats (free, open source)
- The Odds API: Betting odds (500 requests/month free)
- Supabase: Database and auth (500MB, 1GB bandwidth/day free)
- Expo: React Native development and builds (free tier available)

**Premium (Future)**
- Sportradar NBA API: Official NBA data provider (enterprise pricing)
- SportsDataIO: Comprehensive stats and projections
- FantasyLabs API: DFS-specific data

**Development Tools**
- GitHub: Version control
- Expo EAS: App builds and deployment
- TestFlight: iOS beta testing

## Project-Specific Conventions

### Code Style
- Use functional components with hooks (no class components)
- TypeScript preferred but JavaScript acceptable for MVP
- ESLint with Airbnb style guide
- Prettier for formatting

### File Naming
- Components: PascalCase (e.g., `GameCard.js`)
- Utilities: camelCase (e.g., `calculateEV.js`)
- Screens: PascalCase with "Screen" suffix (e.g., `HomeScreen.js`)

### State Management
- React Context for global state (MVP)
- Zustand or Redux Toolkit for production
- AsyncStorage for local persistence

### API Conventions
- All API calls in `src/services/`
- Error handling with try/catch
- Loading states for all async operations

### Git Workflow
- `main`: Production-ready code
- `develop`: Integration branch
- Feature branches: `feature/[name]` (e.g., `feature/bet-tracker`)
- Bug fixes: `fix/[name]` (e.g., `fix/prediction-calculation`)

### Important Notes
- **Legal compliance**: Always include disclaimers that we don't facilitate gambling
- **Data respect**: Follow rate limits (Basketball-Reference: 20 req/min)
- **User privacy**: No personal data collection in MVP (local storage only)
- **Testing**: All 5 daily active testers must test new features before merge

---

## Current Development Status (Updated: December 28, 2024)

### Sessions Completed: 11 of 24
**Status**: ✅ MVP FULLY FUNCTIONAL - Well ahead of schedule!
**Platform**: Windows 11 + iPhone 16 Pro Max (via Expo Go)
**Testing Device**: iPhone 16 Pro Max

### Working Features:
- ✅ Full 3-tab navigation system (Games, Teams, About)
- ✅ Stack navigation within tabs for detail screens
- ✅ 30 NBA teams loaded in database
- ✅ 32 games with live scores displayed
- ✅ Game detail screen with team comparison
- ✅ Team detail screen with recent games and statistics
- ✅ Team statistics (2024-25 season) - Record, ORtg, DRtg, Pace, TS%
- ✅ **Statistical prediction model** (win probability, predicted scores, spreads, totals)
- ✅ **Live game scores** with proper date formatting
- ✅ **Betting odds from 9 sportsbooks** (expandable dropdown)
- ✅ **Expected Value (EV) analysis** showing best value bets
- ✅ Pull-to-refresh on all list screens
- ✅ Professional dark UI theme
- ✅ Loading states and error handling
- ✅ Supabase database integration

### Current Navigation Architecture:
```
Tab Navigator
├── Games Tab (basketball icon)
│   └── Stack Navigator
│       ├── GamesList (default)
│       └── GameDetail (tap any game)
├── Teams Tab (list icon)
│   └── Stack Navigator
│       ├── TeamsList (default)
│       └── TeamDetail (tap any team)
└── About Tab (info icon)
    └── SettingsScreen
```

### UI Theme (Dark Mode):
- Background: `#1a1a2e`
- Card background: `#16213e`
- Accent color: `#16c172` (green)
- Text primary: `#ffffff`
- Text secondary: `#a0a0a0`
- Border color: `#2a2a3e`
- Tab bar height: 72px (20% larger for iPhone 16 Pro Max gesture area)

### Database Status:

**Tables & Current Data:**
- `teams`: 30 rows (all NBA teams with city, conference, division)
- `games`: 32 rows (live games with scores from Dec 25-28, 2024)
- `team_stats`: 30 rows (✅ 2024-25 season stats for all teams)
- `odds`: 54 rows (✅ betting lines from 9 sportsbooks for 6 games)
- `predictions`: 32 rows (✅ statistical predictions for all games)
- `expected_value`: 54 rows (✅ EV analysis for all game/sportsbook combos)

**Key Schema:**
```sql
team_stats (
  id, team_id, season,
  games_played, wins, losses,
  offensive_rating, defensive_rating,
  pace, true_shooting_pct,
  created_at, updated_at
)

predictions (
  id, game_id, model_type,
  predicted_home_score, predicted_away_score,
  win_probability_home, predicted_spread, predicted_total,
  created_at, updated_at
)

expected_value (
  id, game_id, sportsbook,
  ml_home_ev, ml_away_ev, spread_home_ev,
  total_over_ev, total_under_ev,
  best_bet_type, best_bet_ev,
  created_at, updated_at
)
```

### Resolved Issues (All Fixed! ✅):

**1. Odds API ID Mismatch - RESOLVED ✅**
- **Solution**: Match odds by team names + date instead of IDs
- **Implementation**: `backend/fetch_odds.py` with team name mapping
- **Result**: 54 odds entries successfully linked to games
- **Status**: FIXED in Session 10

**2. Game Scores Missing - RESOLVED ✅**
- **Solution**: Use NBA API's LineScore data instead of GameHeader
- **Implementation**: Updated fetch scripts to extract PTS from LineScore
- **Result**: Live scores displaying for all games
- **Status**: FIXED in Session 9

**3. Date Display Timezone Bug - RESOLVED ✅**
- **Problem**: Dates showing one day earlier due to UTC conversion
- **Solution**: Parse date strings as local dates (avoid UTC conversion)
- **Implementation**: `const [year, month, day] = game_date.split('-'); const localDate = new Date(year, month - 1, day);`
- **Applied to**: GamesScreen.js, GameDetailScreen.js, TeamDetailScreen.js
- **Status**: FIXED in Session 9-10

### Current Known Issues:

**None!** All critical issues have been resolved.

### Python Backend:

**Virtual Environment**: `venv\` (Python 3.14.0)
**Activation**: `venv\Scripts\activate` (Windows)

**Backend Scripts:**
- `backend/fetch_teams.py` - Fetches all 30 NBA teams ✅ Working
- `backend/fetch_team_stats.py` - Fetches team statistics for 2024-25 season ✅ Working
- `backend/fetch_christmas_games.py` - Fetches Dec 25 games with scores ✅ Working
- `backend/fetch_upcoming_games.py` - Fetches games for date range ✅ Working
- `backend/fetch_odds.py` - Fetches betting odds from The Odds API ✅ Working
- `backend/generate_predictions.py` - Statistical prediction model ✅ Working
- `backend/calculate_ev.py` - Expected value calculator ✅ Working
- `backend/check_games.py` - Database verification script ✅ Working
- `backend/verify_team_stats.py` - Verifies team stats in database ✅ Working

**Required Packages:**
```
nba_api
supabase
python-dotenv
requests
```

### Sessions 7-11 Summary:

**Session 7 - Team Statistics ✅**
- Created `fetch_team_stats.py` fetching Base + Advanced stats from NBA API
- Populated `team_stats` table with 2024-25 season data for all 30 teams
- Updated TeamDetailScreen to display offensive rating, defensive rating, pace, TS%

**Session 8 - Game Predictions ✅**
- Created `generate_predictions.py` with statistical prediction model
- Model uses offensive/defensive ratings, pace, and home court advantage
- Calculates win probability, predicted scores, spreads, and totals
- Generated predictions for all 32 games in database

**Session 9 - Live Game Scores ✅**
- Created `fetch_christmas_games.py` and `fetch_upcoming_games.py`
- Fixed score extraction using LineScore data (not GameHeader)
- Fixed timezone bug with local date parsing pattern
- Updated GamesScreen to display live scores with large green numbers

**Session 10 - Betting Odds Integration ✅**
- Created `fetch_odds.py` solving API ID mismatch with team name matching
- Fetched odds from 9 sportsbooks via The Odds API
- Updated GameDetailScreen with expandable odds dropdown
- Fixed all date displays across codebase (GamesScreen, GameDetailScreen, TeamDetailScreen)

**Session 11 - Expected Value Analysis ✅**
- Created `calculate_ev.py` with EV calculation formulas
- Created `expected_value` table in Supabase
- Calculated EV for moneyline, spread, and total bets
- Found 118 positive EV opportunities across 6 games
- Updated GameDetailScreen with EV section showing top 3 value bets
- Visual indicators: green for positive EV, red for negative EV

**NBA API Endpoints Used:**
- `nba_api.stats.endpoints.leaguedashteamstats` - Team statistics ✅
- `nba_api.stats.endpoints.scoreboardv2` - Live scores ✅

### Development Workflow:

**Starting Development:**
```bash
cd C:\Users\ddonn\Sports-Betting-App
npx expo start
```

**Python Scripts:**
```bash
# Activate virtual environment
venv\Scripts\activate

# Run any Python script
venv\Scripts\python backend\[script_name].py
```

**Database Access:**
- Dashboard: https://app.supabase.com
- Project: nba-betting-assistant
- URL: https://hxcgyjndrqhoxkonavds.supabase.co
- Credentials stored in `.env` file

### Important Files:

**Screens:**
- `src/screens/GamesScreen.js` - Games list with pull-to-refresh
- `src/screens/GameDetailScreen.js` - Individual game details
- `src/screens/TeamsScreen.js` - Teams list with pull-to-refresh
- `src/screens/TeamDetailScreen.js` - Team details with real 2024-25 season stats
- `src/screens/SettingsScreen.js` - About/info screen

**Core:**
- `App.js` - Navigation setup (Tab + Stack navigators)
- `src/services/supabase.js` - Supabase client configuration
- `.env` - Environment variables (Supabase credentials, API keys)

**Backend:**
- `backend/fetch_teams.py` - Team data fetcher
- `backend/fetch_team_stats.py` - Team statistics fetcher
- `backend/fetch_christmas_games.py` - Christmas games with scores
- `backend/fetch_upcoming_games.py` - Upcoming games fetcher
- `backend/fetch_odds.py` - Betting odds from The Odds API
- `backend/generate_predictions.py` - Statistical prediction model
- `backend/calculate_ev.py` - Expected value calculator
- `backend/check_games.py` - Database checker
- `backend/verify_team_stats.py` - Team stats verifier

### Code Patterns Established:

**Navigation:**
```javascript
// Navigate to detail screen with parameter
navigation.navigate('TeamDetail', { teamId: team.team_id })

// Receive parameter in detail screen
const { teamId } = route.params;
```

**Tappable Cards:**
```javascript
<TouchableOpacity
  style={styles.card}
  onPress={() => navigation.navigate('Detail', { id: item.id })}
  activeOpacity={0.7}
>
```

**Pull-to-Refresh:**
```javascript
const [refreshing, setRefreshing] = useState(false);

async function onRefresh() {
  setRefreshing(true);
  await fetchData();
  setRefreshing(false);
}

<FlatList
  refreshControl={
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor="#16c172"
    />
  }
/>
```

**Supabase Queries:**
```javascript
// Simple select
const { data, error } = await supabase
  .from('teams')
  .select('*')
  .order('name');

// With filters
const { data, error } = await supabase
  .from('games')
  .or(`home_team_id.eq.${teamId},away_team_id.eq.${teamId}`)
  .order('game_date', { ascending: false })
  .limit(5);
```

**Timezone-Safe Date Formatting (CRITICAL PATTERN):**
```javascript
// ❌ WRONG - causes timezone issues
new Date(game.game_date).toLocaleDateString()

// ✅ CORRECT - parse as local date to avoid UTC conversion
const [year, month, day] = game.game_date.split('-');
const localDate = new Date(year, month - 1, day);
return localDate.toLocaleDateString('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric'
});
```

**Expected Value Calculation:**
```javascript
// Convert American odds to decimal
const decimal = americanOdds > 0
  ? (americanOdds / 100) + 1
  : (100 / Math.abs(americanOdds)) + 1;

// Calculate EV
const ev = (winProbability * decimal - 1) * 100; // Returns as percentage
```

### Environment Setup:

**Required in `.env`:**
```
SUPABASE_URL=https://hxcgyjndrqhoxkonavds.supabase.co
SUPABASE_ANON_KEY=[your-anon-key]
ODDS_API_KEY=[your-odds-api-key]
```

**API Rate Limits:**
- The Odds API: 497/500 requests remaining
- NBA API: Unlimited (respect rate limits, no official hard cap)

### Next Steps for Session 12+:

**High Priority:**
- Bet Tracker - Log bets and track performance/ROI
- Conference Standings - Live NBA standings by conference/division
- Head-to-Head Stats - Historical matchup data between teams

**Medium Priority:**
- Player Stats & Injuries - Player info and injury reports
- Add search/filter functionality
- Team colors and logos

**Lower Priority:**
- Advanced analytics and visualizations
- Social features (share bets, leaderboards)
- Push notifications for game starts/value bets

### Testing Notes:
- Always test on actual iPhone 16 Pro Max via Expo Go
- Restart Expo when `.env` changes: `npx expo start --clear`
- Keep Supabase dashboard open for quick data verification
- Use pull-to-refresh to see data updates without app restart
