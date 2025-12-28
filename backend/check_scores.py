"""
Check what scores are actually in the database
"""

import os
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

SUPABASE_URL = os.getenv('EXPO_PUBLIC_SUPABASE_URL')
SUPABASE_KEY = os.getenv('EXPO_PUBLIC_SUPABASE_ANON_KEY')

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

print("Checking games in database...")
print("=" * 70)

result = supabase.table('games').select('*').order('game_date', desc=True).limit(15).execute()

for game in result.data:
    home_team = supabase.table('teams').select('abbreviation').eq('team_id', game['home_team_id']).single().execute()
    away_team = supabase.table('teams').select('abbreviation').eq('team_id', game['away_team_id']).single().execute()

    home_abbr = home_team.data['abbreviation'] if home_team.data else '???'
    away_abbr = away_team.data['abbreviation'] if away_team.data else '???'

    print(f"\nGame ID: {game['game_id']}")
    print(f"Date: {game['game_date']}")
    print(f"Matchup: {away_abbr} @ {home_abbr}")
    print(f"Away Score: {game['away_score']}")
    print(f"Home Score: {game['home_score']}")
    print(f"Status: {game['status']}")

print("\n" + "=" * 70)
