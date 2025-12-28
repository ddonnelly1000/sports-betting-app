"""
Fetch today's NBA games and betting odds
"""

import os
from datetime import datetime, timedelta
from dotenv import load_dotenv
from nba_api.stats.endpoints import scoreboardv2
from supabase import create_client, Client
import requests

# Load environment variables
load_dotenv()

# Configuration
SUPABASE_URL = os.getenv('EXPO_PUBLIC_SUPABASE_URL')
SUPABASE_KEY = os.getenv('EXPO_PUBLIC_SUPABASE_ANON_KEY')
ODDS_API_KEY = os.getenv('EXPO_PUBLIC_ODDS_API_KEY')

def get_todays_games():
    """Fetch today's NBA games using nba_api"""
    print("\n" + "="*60)
    print("Fetching today's NBA games...")
    print("="*60)

    # Get today's date in the format the API expects
    today = datetime.now()
    date_str = today.strftime('%Y-%m-%d')

    print(f"Date: {date_str}")

    try:
        # Fetch scoreboard for today
        scoreboard = scoreboardv2.ScoreboardV2(game_date=date_str)
        games_data = scoreboard.get_dict()

        # Extract game headers
        game_headers = games_data['resultSets'][0]['rowSet']

        print(f"Found {len(game_headers)} games today!")

        games = []
        for game in game_headers:
            game_info = {
                'game_id': game[2],  # GAME_ID
                'game_date': date_str,
                'season': game[8],   # SEASON
                'home_team_id': game[6],  # HOME_TEAM_ID
                'away_team_id': game[7],  # VISITOR_TEAM_ID
                'status': 'scheduled' if game[4] == 1 else 'final'  # GAME_STATUS_ID
            }
            games.append(game_info)

        return games

    except Exception as e:
        print(f"Error fetching games: {str(e)}")
        # If no games today, try tomorrow
        print("\nNo games today. Trying tomorrow...")
        tomorrow = today + timedelta(days=1)
        date_str = tomorrow.strftime('%Y-%m-%d')
        print(f"Date: {date_str}")

        try:
            scoreboard = scoreboardv2.ScoreboardV2(game_date=date_str)
            games_data = scoreboard.get_dict()
            game_headers = games_data['resultSets'][0]['rowSet']

            print(f"Found {len(game_headers)} games tomorrow!")

            games = []
            for game in game_headers:
                game_info = {
                    'game_id': game[2],
                    'game_date': date_str,
                    'season': game[8],
                    'home_team_id': game[6],
                    'away_team_id': game[7],
                    'status': 'scheduled'
                }
                games.append(game_info)

            return games
        except Exception as e2:
            print(f"Error fetching tomorrow's games: {str(e2)}")
            return []

def get_betting_odds():
    """Fetch betting odds from The Odds API"""
    print("\n" + "="*60)
    print("Fetching betting odds...")
    print("="*60)

    if not ODDS_API_KEY or ODDS_API_KEY == 'your-odds-api-key-here':
        print("ERROR: No valid Odds API key found!")
        print("Please add your API key to the .env file")
        return []

    url = 'https://api.the-odds-api.com/v4/sports/basketball_nba/odds/'

    params = {
        'apiKey': ODDS_API_KEY,
        'regions': 'us',
        'markets': 'h2h,spreads,totals',
        'oddsFormat': 'american'
    }

    try:
        response = requests.get(url, params=params)
        response.raise_for_status()

        odds_data = response.json()
        print(f"Found odds for {len(odds_data)} games!")

        # Show remaining requests
        remaining = response.headers.get('x-requests-remaining')
        if remaining:
            print(f"API requests remaining: {remaining}")

        return odds_data

    except requests.exceptions.RequestException as e:
        print(f"Error fetching odds: {str(e)}")
        return []

def insert_games_to_supabase(games):
    """Insert games into Supabase database"""
    print("\n" + "="*60)
    print("Inserting games into database...")
    print("="*60)

    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

    inserted_count = 0

    for game in games:
        try:
            # Upsert game (insert or update if exists)
            result = supabase.table('games').upsert(game, on_conflict='game_id').execute()

            if result.data:
                inserted_count += 1
                print(f"  + Game ID: {game['game_id']}")

        except Exception as e:
            print(f"  - Error inserting game {game['game_id']}: {str(e)}")

    print(f"\nInserted {inserted_count} games!")
    return inserted_count

def insert_odds_to_supabase(odds_data):
    """Insert betting odds into Supabase database"""
    print("\n" + "="*60)
    print("Inserting odds into database...")
    print("="*60)

    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

    inserted_count = 0

    for game in odds_data:
        game_id = game.get('id')

        # Get all bookmakers for this game
        for bookmaker in game.get('bookmakers', []):
            sportsbook = bookmaker.get('title')

            # Extract odds for different markets
            spreads = {}
            totals = {}
            moneyline = {}

            for market in bookmaker.get('markets', []):
                if market['key'] == 'spreads':
                    for outcome in market['outcomes']:
                        if outcome['name'] == game['home_team']:
                            spreads['home'] = outcome.get('point')
                        else:
                            spreads['away'] = outcome.get('point')

                elif market['key'] == 'totals':
                    for outcome in market['outcomes']:
                        if outcome['name'] == 'Over':
                            totals['total'] = outcome.get('point')

                elif market['key'] == 'h2h':
                    for outcome in market['outcomes']:
                        if outcome['name'] == game['home_team']:
                            moneyline['home'] = outcome.get('price')
                        else:
                            moneyline['away'] = outcome.get('price')

            # Create odds record
            odds_record = {
                'game_id': game_id,
                'sportsbook': sportsbook,
                'spread_home': spreads.get('home'),
                'spread_away': spreads.get('away'),
                'total': totals.get('total'),
                'moneyline_home': moneyline.get('home'),
                'moneyline_away': moneyline.get('away')
            }

            try:
                result = supabase.table('odds').insert(odds_record).execute()

                if result.data:
                    inserted_count += 1
                    print(f"  + {sportsbook}: {game_id}")

            except Exception as e:
                print(f"  - Error: {str(e)}")

    print(f"\nInserted {inserted_count} odds records!")
    return inserted_count

def main():
    print("\n" + "="*60)
    print("NBA GAMES & ODDS FETCHER")
    print("="*60)

    # Step 1: Fetch today's games
    games = get_todays_games()

    if not games:
        print("\nNo games found for today or tomorrow.")
        print("The NBA might be on a break, or there's an issue with the API.")
        return

    # Step 2: Insert games into database
    games_inserted = insert_games_to_supabase(games)

    # Step 3: Fetch betting odds
    odds_data = get_betting_odds()

    # Step 4: Insert odds into database
    if odds_data:
        odds_inserted = insert_odds_to_supabase(odds_data)
    else:
        print("\nSkipping odds insertion (no odds data)")
        odds_inserted = 0

    print("\n" + "="*60)
    print("SUMMARY")
    print("="*60)
    print(f"Games inserted: {games_inserted}")
    print(f"Odds records inserted: {odds_inserted}")
    print("\nCheck your Supabase dashboard:")
    print("https://app.supabase.com")
    print("="*60)

if __name__ == "__main__":
    main()
