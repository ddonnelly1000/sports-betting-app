"""
Fetch today's NBA games with live scores
"""

import os
from datetime import datetime
from dotenv import load_dotenv
from nba_api.stats.endpoints import scoreboardv2
from supabase import create_client, Client

# Load environment variables
load_dotenv()

# Supabase credentials
SUPABASE_URL = os.getenv('EXPO_PUBLIC_SUPABASE_URL')
SUPABASE_KEY = os.getenv('EXPO_PUBLIC_SUPABASE_ANON_KEY')

def fetch_and_store_todays_games():
    """Fetch today's games from NBA API and store in database"""
    print("=" * 70)
    print("NBA TODAY'S GAMES FETCHER")
    print("=" * 70)

    # Get today's date
    today = datetime.now()
    today_str = today.strftime('%m/%d/%Y')  # NBA API format
    db_date = today.strftime('%Y-%m-%d')    # Database format

    print(f"\nFetching games for: {today_str}")

    try:
        # Fetch scoreboard
        scoreboard = scoreboardv2.ScoreboardV2(game_date=today_str)
        games_dict = scoreboard.get_normalized_dict()

        # Get game headers
        game_headers = games_dict.get('GameHeader', [])

        print(f"Found {len(game_headers)} games today!")

        if not game_headers:
            print("\nNo games scheduled for today.")
            print("Try running this script on a day when there are NBA games.")
            return

        # Create Supabase client
        supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

        # Clear existing games for today (optional - comment out to keep old games)
        # supabase.table('games').delete().eq('game_date', db_date).execute()

        inserted_count = 0

        for game in game_headers:
            # Extract game data
            game_id = str(game['GAME_ID'])
            home_team_id = game['HOME_TEAM_ID']
            away_team_id = game['VISITOR_TEAM_ID']
            home_score = game.get('HOME_TEAM_POINTS', 0)
            away_score = game.get('VISITOR_TEAM_POINTS', 0)
            game_status_id = game.get('GAME_STATUS_ID', 1)

            # Map status
            status_map = {1: 'scheduled', 2: 'live', 3: 'final'}
            status = status_map.get(game_status_id, 'scheduled')

            # Get team names for display
            home_team = supabase.table('teams').select('name, abbreviation').eq('team_id', home_team_id).single().execute()
            away_team = supabase.table('teams').select('name, abbreviation').eq('team_id', away_team_id).single().execute()

            if not home_team.data or not away_team.data:
                print(f"  Skipping game: Team not in database")
                continue

            home_abbr = home_team.data['abbreviation']
            away_abbr = away_team.data['abbreviation']

            # Prepare game data
            game_data = {
                'game_id': game_id,
                'game_date': db_date,
                'season': 2025,  # 2024-25 season
                'home_team_id': home_team_id,
                'away_team_id': away_team_id,
                'home_score': home_score if home_score > 0 else None,
                'away_score': away_score if away_score > 0 else None,
                'status': status
            }

            try:
                # Check if game exists
                existing = supabase.table('games').select('game_id').eq('game_id', game_id).execute()

                if existing.data:
                    # Update existing game
                    result = supabase.table('games').update(game_data).eq('game_id', game_id).execute()
                else:
                    # Insert new game
                    result = supabase.table('games').insert(game_data).execute()

                if result.data:
                    inserted_count += 1
                    if status == 'final':
                        print(f"  + {away_abbr} {away_score} @ {home_abbr} {home_score} (Final)")
                    elif status == 'live':
                        print(f"  + {away_abbr} {away_score} @ {home_abbr} {home_score} (LIVE)")
                    else:
                        print(f"  + {away_abbr} @ {home_abbr} (Scheduled)")

            except Exception as e:
                print(f"  - Error with game: {str(e)}")

        print("\n" + "=" * 70)
        print(f"Processed {inserted_count} games for {db_date}")
        print("=" * 70)
        print("\nNext steps:")
        print("  1. Reload the app to see today's games")
        print("  2. Tap any game to see scores")
        print(f"  3. Run this script again to update live scores")

    except Exception as e:
        print(f"\nError: {str(e)}")
        print("\nNote: If there are no games today, try on a game day")
        print("Or use fetch_game_scores.py to update existing games")

if __name__ == "__main__":
    fetch_and_store_todays_games()
