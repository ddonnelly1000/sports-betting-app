"""
Fetch upcoming NBA games for the next few days
"""

import os
from datetime import datetime, timedelta
from dotenv import load_dotenv
from nba_api.stats.endpoints import scoreboardv2
from supabase import create_client, Client

load_dotenv()

SUPABASE_URL = os.getenv('EXPO_PUBLIC_SUPABASE_URL')
SUPABASE_KEY = os.getenv('EXPO_PUBLIC_SUPABASE_ANON_KEY')

def fetch_games_for_date_range(start_date, num_days=3):
    """Fetch games for a date range"""
    print("=" * 70)
    print("NBA UPCOMING GAMES FETCHER")
    print("=" * 70)

    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
    total_games = 0

    for i in range(num_days):
        current_date = start_date + timedelta(days=i)
        api_date = current_date.strftime('%m/%d/%Y')
        db_date = current_date.strftime('%Y-%m-%d')

        print(f"\nFetching games for {api_date}...")

        try:
            scoreboard = scoreboardv2.ScoreboardV2(game_date=api_date)
            games_dict = scoreboard.get_normalized_dict()

            game_headers = games_dict.get('GameHeader', [])
            line_scores = games_dict.get('LineScore', [])

            print(f"Found {len(game_headers)} games")

            if not game_headers:
                continue

            # Create scores map
            scores_map = {}
            for line_score in line_scores:
                game_id = str(line_score['GAME_ID'])
                team_id = line_score['TEAM_ID']
                pts = line_score.get('PTS')

                if game_id not in scores_map:
                    scores_map[game_id] = {}
                scores_map[game_id][team_id] = pts

            # Process each game
            for game in game_headers:
                game_id = str(game['GAME_ID'])
                home_team_id = game['HOME_TEAM_ID']
                away_team_id = game['VISITOR_TEAM_ID']
                game_status_id = game.get('GAME_STATUS_ID', 1)

                game_scores = scores_map.get(game_id, {})
                home_score = game_scores.get(home_team_id)
                away_score = game_scores.get(away_team_id)

                status_map = {1: 'scheduled', 2: 'live', 3: 'final'}
                status = status_map.get(game_status_id, 'scheduled')

                home_team = supabase.table('teams').select('abbreviation').eq('team_id', home_team_id).single().execute()
                away_team = supabase.table('teams').select('abbreviation').eq('team_id', away_team_id).single().execute()

                if not home_team.data or not away_team.data:
                    continue

                home_abbr = home_team.data['abbreviation']
                away_abbr = away_team.data['abbreviation']

                game_data = {
                    'game_id': game_id,
                    'game_date': db_date,
                    'season': 2025,
                    'home_team_id': home_team_id,
                    'away_team_id': away_team_id,
                    'home_score': home_score,
                    'away_score': away_score,
                    'status': status
                }

                try:
                    existing = supabase.table('games').select('game_id').eq('game_id', game_id).execute()

                    if existing.data:
                        result = supabase.table('games').update(game_data).eq('game_id', game_id).execute()
                    else:
                        result = supabase.table('games').insert(game_data).execute()

                    if result.data:
                        total_games += 1
                        if home_score and away_score:
                            print(f"  + {away_abbr} {away_score} @ {home_abbr} {home_score} ({status.upper()})")
                        else:
                            print(f"  + {away_abbr} @ {home_abbr} ({status.upper()})")

                except Exception as e:
                    print(f"  - Error: {str(e)}")

        except Exception as e:
            print(f"Error fetching {api_date}: {str(e)}")

    print("\n" + "=" * 70)
    print(f"Total games added/updated: {total_games}")
    print("=" * 70)

if __name__ == "__main__":
    # Fetch games starting from today for next 3 days
    today = datetime.now()
    fetch_games_for_date_range(today, num_days=3)
