# Development Roadmap - 6 Month Plan

**Timeline**: 24 weeks (~6 months) at 10 hours/week = 240 hours total
**Goal**: Closed alpha with 20 testers
**Platform**: iOS first, Android later

**ACTUAL PROGRESS** (Updated: December 27, 2024):
- Sessions Completed: 6
- Time Spent: ~8-10 hours
- Status: ✅ Ahead of Schedule (Week 3 complete in Session 6)
- Platform: Windows 11 + Expo Go on iPhone 16 Pro Max

---

## Phase 1: Foundation (Weeks 1-4) - 40 hours

### Week 1: Environment Setup & React Native Basics
**Hours**: 10
**Goal**: Development environment ready, understand RN fundamentals
**✅ COMPLETED** (Session 1)

**Tasks**:
- [x] Install all required software (Node v24.12.0, Python 3.14.0, Git 2.52.0)
- [x] Create Expo app and run on iPhone 16 Pro Max via Expo Go
- [x] Set up Supabase database (5 tables created)
- [x] Connect app to database (test data: Lakers, Celtics, 1 test game)
- [x] Test query working

**Deliverable**: ✅ App running on iPhone, fetching test data from Supabase

---

### Week 2: Project Structure & Navigation
**Hours**: 10
**Goal**: Proper folder structure, navigation working
**✅ COMPLETED** (Sessions 2-4)

**Tasks**:
- [x] Create folder structure (src/screens, src/services created)
- [x] Install React Navigation (@react-navigation/native, @react-navigation/bottom-tabs, @react-navigation/stack)
- [x] Set up tab navigation (Games, Teams, About)
- [x] Create 5 screens (GamesScreen, GameDetailScreen, TeamsScreen, TeamDetailScreen, SettingsScreen)
- [x] Implement professional dark theme (#1a1a2e background, #16c172 accent)
- [x] Stack navigation within tabs for detail screens

**Deliverable**: ✅ App with 3-tab navigation + detail screens with professional dark UI

---

### Week 3: Data Pipeline - Part 1 (Python)
**Hours**: 10
**Goal**: NBA data fetching and storage
**✅ COMPLETED** (Sessions 2-3)

**Tasks**:
- [x] Set up Python virtual environment (venv/ with Python 3.14.0)
- [x] Install nba_api package (plus supabase, python-dotenv, requests)
- [x] Write script to fetch team data (backend/fetch_teams.py)
- [x] Write script to fetch schedule data (backend/fetch_games_and_odds.py)
- [x] Store data in Supabase (30 teams, 9 games)
- [x] Test: Verified data in Supabase dashboard
- [x] Bonus: Created check_games.py for database verification

**Deliverable**: ✅ Python scripts successfully populating Supabase with all 30 NBA teams and 9 games

---

### Week 4: Data Pipeline - Part 2 (Odds & Stats)
**Hours**: 10
**Goal**: Betting odds and advanced stats integrated
**⚠️ PARTIALLY COMPLETED** (Session 3) - **IN PROGRESS** (Session 7)

**Tasks**:
- [x] Integrate The Odds API (API key obtained, 497/500 requests remaining)
- [ ] ⚠️ Fetch and store odds - **BLOCKED**: API ID mismatch (hash IDs vs numeric IDs)
- [ ] 🔄 Fetch team stats from NBA API - **NEXT UP** (Session 7)
- [ ] Calculate team offensive/defensive ratings
- [ ] Set up daily cron job (manual for now)

**Known Issues**:
- Odds API uses hash-based game IDs (e.g., `c24173f63b65a07191959a05eef00aad`)
- NBA API uses numeric IDs (e.g., `0022500432`)
- Foreign key constraint prevents odds insertion - need to match by team names + date

**Deliverable**: ⏳ Partial - Team stats being added in Session 7, odds integration deferred

---

## Phase 2: Core Features (Weeks 5-12) - 80 hours

### Week 5: Home Screen - Games List
**Hours**: 10
**Goal**: Display today's games with basic info
**✅ COMPLETED** (Sessions 3-5)

**Tasks**:
- [x] Create GameCard component (styled cards with matchup info)
- [x] Fetch games from Supabase (shows recent 20 games)
- [x] Display team names, date, status
- [x] Add loading states (ActivityIndicator)
- [x] Add error handling (error messages displayed)
- [x] Implement pull-to-refresh (RefreshControl with green accent)

**Deliverable**: ✅ Games screen showing NBA games with real data, pull-to-refresh, and tappable cards

---

### Week 6: Game Detail Screen
**Hours**: 10
**Goal**: Detailed view of each game
**✅ COMPLETED** (Session 5)

**Tasks**:
- [x] Create GameDetail screen
- [x] Display full game info (teams, date, season, game ID, status)
- [x] Show team comparison (conference, division)
- [x] Navigation from game cards to detail screen
- [x] Beautiful UI with team matchup display
- [ ] ⏳ Display betting lines - deferred (odds API issue)
- [ ] ⏳ Show matchup stats - deferred (team stats not yet populated)

**Deliverable**: ✅ Clickable game cards leading to detailed game view with team comparison

---

### Week 7: Situational Analysis - Part 1
**Hours**: 10
**Goal**: Calculate and display rest/schedule factors

**Tasks**:
- [ ] Calculate days since last game for each team
- [ ] Identify back-to-back situations
- [ ] Calculate rest advantage
- [ ] Create visual indicators (badges, icons)
- [ ] Display on game cards and detail screen

**Deliverable**: Games showing B2B alerts and rest advantages

---

### Week 8: Situational Analysis - Part 2
**Hours**: 10
**Goal**: Travel, injuries, and home/away splits

**Tasks**:
- [ ] Add home/away indicators
- [ ] Calculate travel distance (later - skip for MVP)
- [ ] Create injuries table in database
- [ ] Build simple injury reporting interface (manual entry)
- [ ] Display injury alerts on games
- [ ] Show home/away splits for teams

**Deliverable**: Complete situational analysis visible on all games

---

### Week 9: Basic Prediction Model - ELO
**Hours**: 10
**Goal**: Implement ELO rating system

**Tasks**:
- [ ] Research ELO calculation for NBA
- [ ] Write Python function to calculate ELO ratings
- [ ] Backfill historical ELO ratings
- [ ] Update ELO after each game
- [ ] Generate win probabilities from ELO
- [ ] Store predictions in database

**Deliverable**: ELO-based predictions for all games

---

### Week 10: Basic Prediction Model - Simple Statistical
**Hours**: 10
**Goal**: Create a simple statistical prediction model

**Tasks**:
- [ ] Calculate team strength ratings
- [ ] Adjust for home court (+3 points)
- [ ] Adjust for rest advantage
- [ ] Adjust for pace matchup
- [ ] Generate predicted spread and total
- [ ] Calculate confidence level

**Deliverable**: Two prediction models (ELO + Statistical) for comparison

---

### Week 11: Display Predictions in App
**Hours**: 10
**Goal**: Show predictions to users

**Tasks**:
- [ ] Create PredictionCard component
- [ ] Display win probability
- [ ] Show predicted spread
- [ ] Show predicted total
- [ ] Add confidence indicator
- [ ] Style it to look professional

**Deliverable**: Predictions visible on game detail screen

---

### Week 12: Expected Value Calculator
**Hours**: 10
**Goal**: Calculate and display +EV opportunities

**Tasks**:
- [ ] Write EV calculation function
- [ ] Compare model predictions vs Vegas odds
- [ ] Identify +EV opportunities (>3 point difference)
- [ ] Create EV indicator badges (green/gray/red)
- [ ] Add sort/filter by EV on home screen
- [ ] Show EV for spread, total, and moneyline

**Deliverable**: EV calculations displayed for all betting markets

---

## Phase 3: User Features (Weeks 13-16) - 40 hours

### Week 13: Bet Tracker - Database & Logic
**Hours**: 10
**Goal**: Backend for bet tracking

**Tasks**:
- [ ] Design bet tracking data structure (AsyncStorage)
- [ ] Create utility functions to save/load bets
- [ ] Write calculation functions (profit/loss, ROI, win %)
- [ ] Test with mock data

**Deliverable**: Bet tracking logic working (not yet visible in app)

---

### Week 14: Bet Tracker - UI (Add Bet)
**Hours**: 10
**Goal**: Interface to log new bets

**Tasks**:
- [ ] Create "Add Bet" screen/modal
- [ ] Form to select game
- [ ] Bet type selector (spread/total/moneyline)
- [ ] Amount and odds inputs
- [ ] Validation (required fields, format)
- [ ] Save to AsyncStorage

**Deliverable**: Users can log bets through the app

---

### Week 15: Bet Tracker - UI (View Bets)
**Hours**: 10
**Goal**: Display bet history and stats

**Tasks**:
- [ ] Create Bets tab screen
- [ ] List all logged bets
- [ ] Show pending bets separately from settled
- [ ] Display individual bet details
- [ ] Calculate and display aggregate stats:
  - Total wagered
  - Total profit/loss
  - Win %
  - ROI
- [ ] Add filters (date range, bet type, outcome)

**Deliverable**: Complete bet tracking interface

---

### Week 16: Team Stats Pages
**Hours**: 10
**Goal**: Detailed team information
**⚠️ PARTIALLY COMPLETED** (Session 6) - **IN PROGRESS** (Session 7)

**Tasks**:
- [x] Create TeamDetail screen
- [x] Create TeamsScreen with all 30 teams
- [x] Show last 5 games for each team
- [x] Display team info (conference, division, city)
- [x] Make teams clickable from team list
- [x] Pull-to-refresh on teams list
- [ ] 🔄 Display season stats (W-L, off/def rating) - **NEXT UP** (Session 7)
- [ ] ⏳ Display home/away splits - deferred
- [ ] ⏳ Show ATS record - requires odds data
- [ ] ⏳ Add team logos/colors - future enhancement

**Deliverable**: ✅ Team detail screens created with placeholders, stats being added in Session 7

---

## Phase 4: Polish & Testing (Weeks 17-20) - 40 hours

### Week 17: UI/UX Improvements
**Hours**: 10
**Goal**: Make the app look professional

**Tasks**:
- [ ] Consistent color scheme and theme
- [ ] Improve typography and spacing
- [ ] Add animations (subtle screen transitions)
- [ ] Better loading states
- [ ] Improve error messages
- [ ] Add empty states ("No games today")
- [ ] Icons for all actions

**Deliverable**: Polished, professional-looking interface

---

### Week 18: Settings & Onboarding
**Hours**: 10
**Goal**: User preferences and first-time experience

**Tasks**:
- [ ] Create Settings screen
- [ ] Add preferences:
  - Units (dollars vs betting units)
  - Favorite team
  - Notification preferences (future)
- [ ] Create welcome/onboarding flow
- [ ] Add tooltips/help text
- [ ] About page with disclaimers

**Deliverable**: Settings and onboarding complete

---

### Week 19: Testing & Bug Fixes
**Hours**: 10
**Goal**: Find and fix all bugs

**Tasks**:
- [ ] Test all features systematically
- [ ] Create bug list (prioritize Critical/High/Medium/Low)
- [ ] Fix critical bugs
- [ ] Fix high priority bugs
- [ ] Test edge cases:
  - No internet connection
  - Empty data states
  - Invalid inputs
  - Past games vs future games
- [ ] Test on different iOS versions/devices

**Deliverable**: Bug-free, stable app

---

### Week 20: App Store Preparation
**Hours**: 10
**Goal**: Everything ready for TestFlight

**Tasks**:
- [ ] Create app icon (hire designer or use Canva)
- [ ] Design splash screen
- [ ] Write privacy policy (use generator)
- [ ] Write terms of service
- [ ] Take screenshots for App Store
- [ ] Write app description
- [ ] Set up App Store Connect listing
- [ ] Create TestFlight beta information

**Deliverable**: All App Store materials ready

---

## Phase 5: TestFlight & Feedback (Weeks 21-24) - 40 hours

### Week 21: TestFlight Submission & Launch
**Hours**: 10
**Goal**: App in testers' hands

**Tasks**:
- [ ] Build production version
- [ ] Submit to TestFlight
- [ ] Wait for Apple review (24-48 hours)
- [ ] Once approved, invite testers
- [ ] Send launch email with instructions
- [ ] Create feedback form (Google Forms)
- [ ] Set up Discord/Slack for tester communication

**Deliverable**: 20 testers have the app installed

---

### Week 22: Monitor & Support
**Hours**: 10
**Goal**: Ensure smooth alpha testing

**Tasks**:
- [ ] Monitor crash reports
- [ ] Respond to tester questions
- [ ] Track feature usage (if analytics added)
- [ ] Daily check-ins with 5 core testers
- [ ] Document all feedback
- [ ] Triage bugs (critical ones get immediate fixes)

**Deliverable**: Active testing with feedback flowing in

---

### Week 23: Critical Fixes & Iteration
**Hours**: 10
**Goal**: Fix showstopper issues

**Tasks**:
- [ ] Fix any critical bugs
- [ ] Make small UX improvements based on feedback
- [ ] Update predictions if accuracy is poor
- [ ] Improve performance if app is slow
- [ ] Submit updated build to TestFlight

**Deliverable**: Updated app addressing major feedback

---

### Week 24: Analysis & Beta Planning
**Hours**: 10
**Goal**: Evaluate alpha, plan beta

**Tasks**:
- [ ] Analyze feedback data
- [ ] Calculate key metrics:
  - Daily active users
  - Features most/least used
  - Prediction accuracy
  - User satisfaction (survey)
- [ ] Prioritize features for beta
- [ ] Create beta roadmap
- [ ] Decide: continue, pivot, or abandon?
- [ ] Document learnings

**Deliverable**: Alpha complete, beta plan ready

---

## Success Metrics (End of Week 24)

### Technical Metrics
- [ ] App runs without crashes for 7 consecutive days
- [ ] Data updates daily without manual intervention
- [ ] Prediction accuracy >60% (aim for ~68%)
- [ ] App loads in <3 seconds

### User Metrics
- [ ] 15+ of 20 testers actively using app
- [ ] 5 daily active users (as planned)
- [ ] Average session time >5 minutes
- [ ] 80%+ tester satisfaction

### Feature Completeness
- [ ] All MVP features working
- [ ] EV calculations accurate
- [ ] Bet tracker functional
- [ ] Situational analysis displaying correctly

---

## After Alpha (Optional - Beyond Week 24)

If alpha is successful, here's what comes next:

### Beta Phase (Weeks 25-36)
- Add machine learning models
- Implement customizable weighting system
- Add player props
- Push notifications
- Expand to 100+ testers
- Prepare for public launch

### Public Launch (Weeks 37-40)
- App Store submission for public release
- Marketing & growth
- Freemium model implementation
- Payment integration (Stripe/RevenueCat)

### Post-Launch (Week 41+)
- Android version
- Additional sports (NFL, NHL, MLB)
- DFS features
- Community features
- Continuous improvement

---

## Budget Tracking

### Alpha Phase ($3,000 budget)

| Item | Cost | When |
|------|------|------|
| Apple Developer Account | $99 | Week 1 |
| Expo (paid tier if needed) | $0-50/mo | Week 10 |
| Domain name | $15 | Week 1 |
| Supabase | $0 | Free tier |
| The Odds API | $0 | Free tier |
| ChatGPT Plus | $60 | $20/mo × 3 |
| Legal consultation | $500-1000 | Week 18 |
| App icon design | $50-200 | Week 20 |
| Privacy policy generator | $50 | Week 20 |
| Learning resources | $100 | Ongoing |
| Contingency | $500 | Reserve |
| **TOTAL** | **$1,374-2,074** | Well under budget! |

**Money saved: $926-1,626** for beta phase or premium tools

---

## Weekly Time Allocation

Each 10-hour week typically breaks down as:

- **Coding/Building**: 6 hours
- **Learning**: 2 hours
- **Debugging/Testing**: 1.5 hours
- **Planning/Research**: 0.5 hours

---

## Checkpoints & Decision Points

### Week 8 Checkpoint
**Question**: Is the app displaying real data correctly?
- If YES: Continue to predictions
- If NO: Debug data pipeline before moving on

### Week 12 Checkpoint
**Question**: Are predictions reasonably accurate (>55%)?
- If YES: Move to user features
- If NO: Improve models before proceeding

### Week 16 Checkpoint
**Question**: Would you use this app yourself?
- If YES: Polish and prepare for TestFlight
- If NO: Identify what's missing and address it

### Week 24 Checkpoint
**Question**: Are testers finding value in the app?
- If YES: Plan beta and scale up
- If NO: Analyze feedback and pivot if needed

---

## Risk Mitigation

### Risk: Taking too long
**Mitigation**: Cut features, not quality. A simpler working app beats a complex broken one.

### Risk: Predictions are inaccurate
**Mitigation**: Set realistic expectations. Even 60% accuracy has value if EV is calculated correctly.

### Risk: Data APIs change/break
**Mitigation**: Build flexible data layer. Have backup data sources identified.

### Risk: Losing motivation
**Mitigation**: Share progress weekly with friends. Visible progress = motivation.

### Risk: Getting stuck on bugs
**Mitigation**: Don't spend more than 2 hours stuck. Ask for help (Claude, Stack Overflow, Discord).

---

## Daily Development Flow

### Ideal Coding Session (2-3 hours)

1. **Start (10 min)**
   - Review what you did last time
   - Check what's next on the roadmap
   - Pull latest code if working with others

2. **Plan (10 min)**
   - Break task into smaller steps
   - Identify what you might need to learn
   - Set a goal for this session

3. **Build (90-120 min)**
   - Write code
   - Test frequently
   - Commit working code often (`git commit -m "description"`)
   - Take 5-min break every 30 minutes

4. **Test (20 min)**
   - Test what you just built
   - Check for edge cases
   - Make notes of bugs to fix later

5. **Wrap Up (10 min)**
   - Commit final changes
   - Update roadmap/todo list
   - Note any blockers for next time

---

## Motivation & Mindset

### Remember Why You're Building This
- You want to make smarter betting decisions
- You're learning valuable skills
- You're creating something people will use
- This could become a real business

### Celebrate Small Wins
- First time app runs: 🎉
- First API call that works: 🎉
- First real NBA game displayed: 🎉
- First prediction generated: 🎉
- First tester gives positive feedback: 🎉

### When It Gets Hard
- It's supposed to be hard. That's how you learn.
- Every professional developer has felt exactly how you feel.
- The difference between success and failure is not giving up.
- You have Claude (me!) to help every step of the way.

---

**Ready to start? Go to GETTING_STARTED.md for Week 1!**
