"""
Quick verification script to check team_stats in Supabase
"""

import os
from dotenv import load_dotenv
from supabase import create_client, Client

# Load environment variables
load_dotenv()

# Supabase credentials
SUPABASE_URL = os.getenv('EXPO_PUBLIC_SUPABASE_URL')
SUPABASE_KEY = os.getenv('EXPO_PUBLIC_SUPABASE_ANON_KEY')

# Create Supabase client
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

print("Checking team_stats table...")
print("=" * 80)

# Fetch all team stats
result = supabase.table('team_stats').select('*').order('wins', desc=True).execute()

if result.data:
    print(f"\nFound {len(result.data)} teams with statistics!\n")

    # Show top 5 teams by wins
    print("Top 5 Teams by Wins:")
    print("-" * 80)
    for i, team_stat in enumerate(result.data[:5], 1):
        # Get team name
        team_result = supabase.table('teams').select('name, abbreviation').eq('team_id', team_stat['team_id']).single().execute()
        team_name = team_result.data['name'] if team_result.data else 'Unknown'
        team_abbr = team_result.data['abbreviation'] if team_result.data else '???'

        print(f"{i}. {team_name} ({team_abbr})")
        print(f"   Record: {team_stat['wins']}-{team_stat['losses']} ({team_stat['games_played']} GP)")
        print(f"   Off Rating: {team_stat['offensive_rating']:.1f} | Def Rating: {team_stat['defensive_rating']:.1f}")
        print(f"   Pace: {team_stat['pace']:.1f} | TS%: {(team_stat['true_shooting_pct'] * 100):.1f}%")
        print()

    print("=" * 80)
    print("✅ Team statistics successfully populated!")
    print("\nNow test the app on your iPhone:")
    print("  1. Open the app in Expo Go")
    print("  2. Navigate to the Teams tab")
    print("  3. Tap on any team")
    print("  4. You should see real stats instead of placeholders!")

else:
    print("❌ No team statistics found!")
    print("Run 'python backend/fetch_team_stats.py' to populate the data.")
