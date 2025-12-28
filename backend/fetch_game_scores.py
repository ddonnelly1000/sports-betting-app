"""
Fetch live/final game scores from NBA API and update database
"""

import os
from datetime import datetime, timedelta
from dotenv import load_dotenv
from nba_api.stats.endpoints import scoreboardv2
from supabase import create_client, Client
import time

# Load environment variables
load_dotenv()

# Supabase credentials
SUPABASE_URL = os.getenv('EXPO_PUBLIC_SUPABASE_URL')
SUPABASE_KEY = os.getenv('EXPO_PUBLIC_SUPABASE_ANON_KEY')

def fetch_scores_for_date(game_date):
    """
    Fetch scoreboard data from NBA API for a specific date

    Args:
        game_date (str): Date in format 'YYYY-MM-DD' or 'MM/DD/YYYY'

    Returns:
        list: Game data from scoreboard
    """
    print(f"\nFetching scoreboard for {game_date}...")

    try:
        # NBA API expects MM/DD/YYYY format
        if '-' in game_date:
            # Convert from YYYY-MM-DD to MM/DD/YYYY
            date_obj = datetime.strptime(game_date, '%Y-%m-%d')
            api_date = date_obj.strftime('%m/%d/%Y')
        else:
            api_date = game_date

        # Fetch scoreboard
        scoreboard = scoreboardv2.ScoreboardV2(game_date=api_date)
        games_dict = scoreboard.get_normalized_dict()

        # Get game header data (contains scores and status)
        game_headers = games_dict.get('GameHeader', [])

        print(f"Found {len(game_headers)} games on {game_date}")
        return game_headers

    except Exception as e:
        print(f"Error fetching scoreboard: {str(e)}")
        return []

def update_game_scores():
    """Update game scores in the database"""
    print("=" * 70)
    print("NBA GAME SCORES UPDATER")
    print("=" * 70)

    # Create Supabase client
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

    # Fetch all games from our database
    print("\nFetching games from database...")
    games_result = supabase.table('games').select('*').execute()
    our_games = games_result.data

    if not our_games:
        print("No games found in database!")
        return

    print(f"Found {len(our_games)} games in database")

    # Group games by date
    games_by_date = {}
    for game in our_games:
        game_date = game['game_date']
        if game_date not in games_by_date:
            games_by_date[game_date] = []
        games_by_date[game_date].append(game)

    print(f"\nGames across {len(games_by_date)} different dates")

    # Fetch and update scores for each date
    total_updated = 0
    total_unchanged = 0

    for game_date, date_games in games_by_date.items():
        print(f"\n--- Processing {game_date} ({len(date_games)} games) ---")

        # Fetch scoreboard for this date
        nba_games = fetch_scores_for_date(game_date)

        if not nba_games:
            print(f"  No scoreboard data available for {game_date}")
            continue

        # Match our games with NBA API games by team IDs
        for our_game in date_games:
            home_team_id = our_game['home_team_id']
            away_team_id = our_game['away_team_id']
            game_id = our_game['game_id']

            # Find matching NBA game
            matching_nba_game = None
            for nba_game in nba_games:
                if (nba_game['HOME_TEAM_ID'] == home_team_id and
                    nba_game['VISITOR_TEAM_ID'] == away_team_id):
                    matching_nba_game = nba_game
                    break

            if not matching_nba_game:
                print(f"  ⚠️  No NBA data found for game {game_id}")
                total_unchanged += 1
                continue

            # Extract score and status
            home_score = matching_nba_game.get('HOME_TEAM_POINTS')
            away_score = matching_nba_game.get('VISITOR_TEAM_POINTS')
            game_status_id = matching_nba_game.get('GAME_STATUS_ID', 1)

            # Map NBA status to our status
            # 1 = Not started, 2 = Live, 3 = Final
            status_map = {
                1: 'scheduled',
                2: 'live',
                3: 'final'
            }
            status = status_map.get(game_status_id, 'scheduled')

            # Get team abbreviations for display
            home_team = supabase.table('teams').select('abbreviation').eq('team_id', home_team_id).single().execute()
            away_team = supabase.table('teams').select('abbreviation').eq('team_id', away_team_id).single().execute()

            home_abbr = home_team.data['abbreviation'] if home_team.data else '???'
            away_abbr = away_team.data['abbreviation'] if away_team.data else '???'

            # Check if we need to update
            needs_update = (
                our_game.get('home_score') != home_score or
                our_game.get('away_score') != away_score or
                our_game.get('status') != status
            )

            if needs_update:
                # Update game in database
                update_data = {
                    'home_score': home_score,
                    'away_score': away_score,
                    'status': status
                }

                try:
                    result = supabase.table('games').update(update_data).eq('game_id', game_id).execute()

                    if result.data:
                        total_updated += 1
                        if status == 'final':
                            print(f"  ✓ {away_abbr} {away_score} @ {home_abbr} {home_score} (Final)")
                        elif status == 'live':
                            print(f"  ✓ {away_abbr} {away_score} @ {home_abbr} {home_score} (LIVE)")
                        else:
                            print(f"  ✓ {away_abbr} @ {home_abbr} (Scheduled)")

                except Exception as e:
                    print(f"  ✗ Error updating game {game_id}: {str(e)}")
            else:
                total_unchanged += 1

        # Small delay between date requests to be nice to the API
        time.sleep(0.5)

    print("\n" + "=" * 70)
    print(f"Updated {total_updated} games")
    print(f"Unchanged {total_unchanged} games")
    print("=" * 70)
    print("\nNext steps:")
    print("  1. Check Supabase dashboard to verify scores")
    print("  2. Reload the app to see scores on GamesScreen")
    print("  3. Tap any game to see final score on GameDetailScreen")

if __name__ == "__main__":
    update_game_scores()
