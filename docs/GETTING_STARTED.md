# Getting Started - Your First Week

Welcome! This guide will take you through your first week of development. I (Claude) will be helping you every step of the way.

## 📅 Week 1: Foundation (10 hours)

By the end of this week, you'll have:
- ✅ Development environment fully set up
- ✅ React Native basics understood
- ✅ Your first app running on iOS Simulator
- ✅ Database configured and ready

---

## Day 1: Environment Setup (2-3 hours)

### What You'll Do
Set up all the software you need to build the app.

### Steps

1. **Follow SETUP.md completely**
   - Install Homebrew, Node.js, Python, Xcode
   - Create all accounts (Apple Developer, Expo, Supabase, The Odds API)
   - This is the most tedious day, but you only do it once!

2. **Test that everything works**
   ```bash
   node --version
   python3 --version
   expo --version
   xcode-select --version
   ```

3. **Take a break!** You've done the hard part.

### Expected Outcome
All software installed, all accounts created, all keys saved.

### If You Get Stuck
- Check the "Troubleshooting" section in SETUP.md
- Ask me (Claude) for help - just describe the error you're seeing
- Google the error message - 90% of the time someone else had the same issue

---

## Day 2: Create Your First React Native App (2 hours)

### What You'll Do
Create the initial project and see it running on your simulator.

### Steps

1. **Create the Expo project**
   ```bash
   cd ~/Documents
   npx create-expo-app Sports-Betting-App
   cd Sports-Betting-App
   ```

2. **Start the development server**
   ```bash
   npx expo start
   ```

3. **Launch iOS Simulator**
   - Press `i` in the terminal
   - Wait for simulator to open and app to load
   - You should see "Open up App.js to start working on your app!"

4. **Make your first edit**
   - Open `App.js` in a text editor (VS Code recommended)
   - Change the text to "My NBA Betting Assistant"
   - Save the file
   - Watch the app automatically reload in the simulator!

### Expected Outcome
You see your app running in the iOS Simulator and can make changes that appear automatically.

### If You Get Stuck
- Make sure Xcode is fully installed and updated
- Try `npx expo start --clear` to clear the cache
- Close and reopen the Terminal

---

## Day 3: Learn React Native Basics (2 hours)

### What You'll Do
Learn the fundamentals of React Native through hands-on practice.

### Recommended Tutorial

**Option A: Official React Native Tutorial**
https://reactnative.dev/docs/tutorial

**Option B: Expo Tutorial**
https://docs.expo.dev/tutorial/introduction/

**Option C: YouTube Crash Course**
Search for "React Native Tutorial for Beginners 2024" (pick one ~1-2 hours long)

### Key Concepts to Understand
- **Components**: Building blocks of your app (like LEGO pieces)
- **Props**: How you pass data to components
- **State**: How you manage changing data
- **Styling**: How to make things look good (similar to CSS)
- **Lists**: How to display multiple items (like a list of games)

### Practice Exercise

In your `App.js`, try to create:
1. A text component that says "NBA Games Today"
2. A list of 3 fake games (e.g., "Lakers vs Celtics")
3. A button that shows an alert when pressed

Don't worry about making it perfect - just get familiar with the syntax!

### Expected Outcome
You understand the basics of how React Native works and feel comfortable reading the code.

---

## Day 4: Set Up Database (2 hours)

### What You'll Do
Configure Supabase database and create the tables for NBA data.

### Steps

1. **Go to your Supabase project**
   - Login to https://app.supabase.com
   - Select your project

2. **Create the database tables**
   - Click "SQL Editor"
   - Copy the SQL from SETUP.md (the big CREATE TABLE section)
   - Paste and run it
   - Verify: Click "Table Editor" - you should see 5 tables

3. **Get your API credentials**
   - Settings → API
   - Copy your Project URL and anon/public key
   - Save these in a note - you'll need them tomorrow

4. **Create a test entry**
   - Go to Table Editor → teams
   - Click "Insert row"
   - Add: team_id: 1, name: "Test Team", abbreviation: "TST"
   - Click Save

### Expected Outcome
Database tables created, test data inserted successfully.

---

## Day 5: Connect App to Database (3 hours)

### What You'll Do
Make your React Native app talk to your Supabase database.

### Steps

1. **Install Supabase client**
   ```bash
   npm install @supabase/supabase-js
   ```

2. **Create environment variables**
   ```bash
   touch .env
   ```

   Add your Supabase credentials:
   ```
   SUPABASE_URL=your_url_here
   SUPABASE_ANON_KEY=your_key_here
   ```

3. **Create Supabase client file**

   Ask me: "Claude, help me create src/services/supabase.js"

   I'll give you the exact code to copy and paste.

4. **Test the connection**

   Ask me: "Claude, help me fetch and display the test team from Supabase"

   I'll help you write code to:
   - Fetch data from the database
   - Display it in your app
   - See "Test Team" appear on screen!

### Expected Outcome
Your app successfully fetches data from Supabase and displays it.

---

## End of Week 1 Checklist

- [ ] All software installed and working
- [ ] Expo app created and running on iOS Simulator
- [ ] Understand basic React Native concepts
- [ ] Supabase database set up with tables
- [ ] App can fetch data from Supabase
- [ ] Git repository initialized and first commit made

---

## Week 1 Review

### What You've Accomplished
🎉 You've set up a complete development environment and connected a mobile app to a cloud database! That's a huge achievement, especially with no prior experience.

### Skills You've Learned
- Terminal/command line basics
- Package management (npm, pip)
- React Native fundamentals
- Database concepts
- API integration

### Next Week Preview
Week 2 you'll start building real features:
- Fetching actual NBA data
- Displaying a list of games
- Creating navigation between screens
- Making it look good with styling

---

## Daily Time Breakdown

| Day | Activity | Time |
|-----|----------|------|
| 1 | Environment setup | 2-3 hours |
| 2 | First React Native app | 2 hours |
| 3 | Learn RN basics | 2 hours |
| 4 | Database setup | 2 hours |
| 5 | Connect app to DB | 3 hours |
| **Total** | | **~11 hours** |

---

## Tips for Success

### 🎯 Stay Focused
- Don't try to learn everything at once
- Follow the steps in order
- It's okay to not understand everything deeply yet

### 💪 Embrace the Struggle
- Errors are normal - you'll see lots of them
- Each error you fix makes you better
- Google is your friend (so am I!)

### 📝 Take Notes
- Keep a document with:
  - Commands that work
  - Errors you've solved
  - Useful links
  - Questions for later

### ⏰ Take Breaks
- Step away when frustrated
- Fresh eyes solve problems faster
- 2-3 hour sessions with breaks work better than marathon coding

### 🤝 Ask for Help
- Ask me (Claude) - I'm here to help!
  - "Claude, I'm getting this error: [paste error]"
  - "Claude, what does this code do?"
  - "Claude, how do I [task]?"
- Screenshot errors - they're easier to diagnose
- Don't spend more than 30 minutes stuck on one thing

---

## Common Beginner Mistakes

### ❌ Skipping the boring setup stuff
**Why it matters**: One missing tool = hours of debugging later

### ❌ Not reading error messages
**Why it matters**: Errors tell you exactly what's wrong (once you learn to read them)

### ❌ Copying code without understanding it
**Why it matters**: You can't fix what you don't understand

### ❌ Not committing to Git regularly
**Why it matters**: You'll want to undo things - Git lets you do that

### ❌ Trying to make it perfect
**Why it matters**: Done is better than perfect. Make it work, then make it pretty.

---

## Helpful Resources

### Documentation
- **React Native**: https://reactnative.dev/docs/getting-started
- **Expo**: https://docs.expo.dev
- **Supabase**: https://supabase.com/docs
- **JavaScript**: https://javascript.info

### YouTube Channels
- Fireship (quick concepts)
- The Net Ninja (in-depth tutorials)
- Programming with Mosh (beginner-friendly)

### Tools You Should Install
- **VS Code**: Best code editor - https://code.visualstudio.com
- **VS Code Extensions**:
  - ES7+ React/Redux/React-Native snippets
  - Prettier (code formatter)
  - ESLint (catches errors)
  - React Native Tools

---

## What to Do When You're Done with Week 1

1. **Celebrate!** You've accomplished a lot.

2. **Review your week**:
   - What was hardest?
   - What was easier than expected?
   - What questions do you still have?

3. **Prepare for Week 2**:
   - Make sure everything from Week 1 works
   - Read ahead in the documentation
   - Get excited - you're about to build real features!

4. **Tell me you're ready**:
   - Just say "Claude, I completed Week 1 and I'm ready for Week 2!"
   - I'll give you the detailed Week 2 roadmap

---

## Emergency Contacts

If you're completely stuck and I (Claude) can't help:

- **Expo Discord**: https://chat.expo.dev
- **React Native Community**: https://www.reactnative.dev/community/overview
- **Stack Overflow**: Tag your questions with `react-native` and `expo`
- **Reddit**: r/reactnative, r/expo

---

## Final Encouragement

You're building a complex, production-quality mobile app with no prior experience. That's ambitious and impressive!

Everyone who codes professionally started exactly where you are now. The difference between them and someone who gave up? They kept going when it was hard.

You've got this. And I'm here to help every step of the way.

Let's build something amazing! 🚀

---

**Ready to start? Begin with Day 1 of SETUP.md!**
