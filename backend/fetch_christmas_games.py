"""
Fetch Christmas Day 2024 NBA games (always has real games with scores)
"""

import os
from dotenv import load_dotenv
from nba_api.stats.endpoints import scoreboardv2
from supabase import create_client, Client

# Load environment variables
load_dotenv()

# Supabase credentials
SUPABASE_URL = os.getenv('EXPO_PUBLIC_SUPABASE_URL')
SUPABASE_KEY = os.getenv('EXPO_PUBLIC_SUPABASE_ANON_KEY')

def fetch_christmas_games():
    """Fetch Christmas 2024 games - guaranteed to have scores!"""
    print("=" * 70)
    print("NBA CHRISTMAS DAY 2024 GAMES FETCHER")
    print("=" * 70)

    # Christmas 2024
    christmas_date = '12/25/2024'
    db_date = '2024-12-25'

    print(f"\nFetching Christmas games: {christmas_date}")

    try:
        # Fetch scoreboard for Christmas
        scoreboard = scoreboardv2.ScoreboardV2(game_date=christmas_date)
        games_dict = scoreboard.get_normalized_dict()

        # Get game headers and line scores
        game_headers = games_dict.get('GameHeader', [])
        line_scores = games_dict.get('LineScore', [])

        print(f"Found {len(game_headers)} games on Christmas!")

        if not game_headers:
            print("\nNo games found. This is unexpected for Christmas Day!")
            return

        # Create Supabase client
        supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

        # Create a map of game_id -> {home_score, away_score} from line scores
        scores_map = {}
        for line_score in line_scores:
            game_id = str(line_score['GAME_ID'])
            team_id = line_score['TEAM_ID']
            pts = line_score.get('PTS')

            if game_id not in scores_map:
                scores_map[game_id] = {}

            # Store score by team_id
            scores_map[game_id][team_id] = pts

        inserted_count = 0

        for game in game_headers:
            # Extract game data
            game_id = str(game['GAME_ID'])
            home_team_id = game['HOME_TEAM_ID']
            away_team_id = game['VISITOR_TEAM_ID']
            game_status_id = game.get('GAME_STATUS_ID', 1)

            # Get scores from line scores map
            game_scores = scores_map.get(game_id, {})
            home_score = game_scores.get(home_team_id)
            away_score = game_scores.get(away_team_id)

            # Map status
            status_map = {1: 'scheduled', 2: 'live', 3: 'final'}
            status = status_map.get(game_status_id, 'scheduled')

            # Get team names
            home_team = supabase.table('teams').select('name, abbreviation').eq('team_id', home_team_id).single().execute()
            away_team = supabase.table('teams').select('name, abbreviation').eq('team_id', away_team_id).single().execute()

            if not home_team.data or not away_team.data:
                print(f"  Skipping: Team not in database")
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
                'home_score': home_score,
                'away_score': away_score,
                'status': status
            }

            try:
                # Check if game exists
                existing = supabase.table('games').select('game_id').eq('game_id', game_id).execute()

                if existing.data:
                    # Update
                    result = supabase.table('games').update(game_data).eq('game_id', game_id).execute()
                else:
                    # Insert
                    result = supabase.table('games').insert(game_data).execute()

                if result.data:
                    inserted_count += 1
                    if home_score and away_score:
                        print(f"  + {away_abbr} {away_score} @ {home_abbr} {home_score} ({status.upper()})")
                    else:
                        print(f"  + {away_abbr} @ {home_abbr} ({status.upper()})")

            except Exception as e:
                print(f"  - Error: {str(e)}")

        print("\n" + "=" * 70)
        print(f"SUCCESS! Added {inserted_count} Christmas games with real scores!")
        print("=" * 70)
        print("\nNext steps:")
        print("  1. Reload Expo to see Christmas games")
        print("  2. Tap any game to see final scores")
        print("  3. Predictions will work with these real games!")

    except Exception as e:
        print(f"\nError: {str(e)}")

if __name__ == "__main__":
    fetch_christmas_games()
