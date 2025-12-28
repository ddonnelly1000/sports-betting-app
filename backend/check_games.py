"""Check games in database"""
import os
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

supabase = create_client(
    os.getenv('EXPO_PUBLIC_SUPABASE_URL'),
    os.getenv('EXPO_PUBLIC_SUPABASE_ANON_KEY')
)

# Get games with team info
result = supabase.table('games').select('*').execute()

print(f"\n{'='*60}")
print(f"Found {len(result.data)} games in database")
print(f"{'='*60}\n")

for game in result.data:
    print(f"Game ID: {game['game_id']}")
    print(f"  Date: {game['game_date']}")
    print(f"  Home Team ID: {game['home_team_id']}")
    print(f"  Away Team ID: {game['away_team_id']}")
    print(f"  Status: {game['status']}")
    print()
