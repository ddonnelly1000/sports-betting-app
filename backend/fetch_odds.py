"""
Fetch betting odds from The Odds API and match to our games
"""

import os
import requests
from datetime import datetime, timedelta
from dotenv import load_dotenv
from supabase import create_client, Client

# Load environment variables
load_dotenv()

# API credentials
ODDS_API_KEY = os.getenv('EXPO_PUBLIC_ODDS_API_KEY')
SUPABASE_URL = os.getenv('EXPO_PUBLIC_SUPABASE_URL')
SUPABASE_KEY = os.getenv('EXPO_PUBLIC_SUPABASE_ANON_KEY')

# Team name mapping (Odds API name -> Our team abbreviation)
TEAM_NAME_MAP = {
    'Atlanta Hawks': 'ATL',
    'Boston Celtics': 'BOS',
    'Brooklyn Nets': 'BKN',
    'Charlotte Hornets': 'CHA',
    'Chicago Bulls': 'CHI',
    'Cleveland Cavaliers': 'CLE',
    'Dallas Mavericks': 'DAL',
    'Denver Nuggets': 'DEN',
    'Detroit Pistons': 'DET',
    'Golden State Warriors': 'GSW',
    'Houston Rockets': 'HOU',
    'Indiana Pacers': 'IND',
    'LA Clippers': 'LAC',
    'Los Angeles Clippers': 'LAC',  # Alternative name
    'Los Angeles Lakers': 'LAL',
    'Memphis Grizzlies': 'MEM',
    'Miami Heat': 'MIA',
    'Milwaukee Bucks': 'MIL',
    'Minnesota Timberwolves': 'MIN',
    'New Orleans Pelicans': 'NOP',
    'New York Knicks': 'NYK',
    'Oklahoma City Thunder': 'OKC',
    'Orlando Magic': 'ORL',
    'Philadelphia 76ers': 'PHI',
    'Phoenix Suns': 'PHX',
    'Portland Trail Blazers': 'POR',
    'Sacramento Kings': 'SAC',
    'San Antonio Spurs': 'SAS',
    'Toronto Raptors': 'TOR',
    'Utah Jazz': 'UTA',
    'Washington Wizards': 'WAS'
}

def fetch_odds_from_api():
    """Fetch NBA odds from The Odds API"""
    print("Fetching odds from The Odds API...")

    url = 'https://api.the-odds-api.com/v4/sports/basketball_nba/odds'

    params = {
        'apiKey': ODDS_API_KEY,
        'regions': 'us',
        'markets': 'h2h,spreads,totals',
        'oddsFormat': 'american',
        'dateFormat': 'iso'
    }

    try:
        response = requests.get(url, params=params)
        response.raise_for_status()

        data = response.json()
        print(f"Found {len(data)} games with odds")

        # Check remaining requests
        remaining = response.headers.get('x-requests-remaining')
        if remaining:
            print(f"API requests remaining: {remaining}")

        return data

    except requests.exceptions.RequestException as e:
        print(f"Error fetching odds: {str(e)}")
        return []

def match_odds_to_games(odds_data):
    """Match odds to our games by team names and date"""
    print("\nMatching odds to games in database...")

    # Create Supabase client
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

    # Fetch all our games
    games_result = supabase.table('games').select('*').execute()
    our_games = games_result.data

    # Fetch all teams to get name mappings
    teams_result = supabase.table('teams').select('*').execute()
    teams_by_abbr = {team['abbreviation']: team for team in teams_result.data}
    teams_by_id = {team['team_id']: team for team in teams_result.data}

    matched_count = 0
    unmatched_count = 0
    odds_inserted = 0

    for odds_game in odds_data:
        # Extract team names from Odds API
        home_team_name = odds_game.get('home_team')
        away_team_name = odds_game.get('away_team')
        commence_time = odds_game.get('commence_time')  # ISO format

        # Map to our abbreviations
        home_abbr = TEAM_NAME_MAP.get(home_team_name)
        away_abbr = TEAM_NAME_MAP.get(away_team_name)

        if not home_abbr or not away_abbr:
            print(f"  Skipping: Unknown team names ({away_team_name} @ {home_team_name})")
            unmatched_count += 1
            continue

        # Parse game date from ISO timestamp
        game_datetime = datetime.fromisoformat(commence_time.replace('Z', '+00:00'))
        game_date = game_datetime.date()

        # Find matching game in our database
        matching_game = None
        for game in our_games:
            our_date = datetime.strptime(game['game_date'], '%Y-%m-%d').date()

            # Check if date matches (within 1 day to handle timezone differences)
            date_diff = abs((game_date - our_date).days)
            if date_diff <= 1:
                # Check if teams match
                home_team = teams_by_id.get(game['home_team_id'])
                away_team = teams_by_id.get(game['away_team_id'])

                if (home_team and away_team and
                    home_team['abbreviation'] == home_abbr and
                    away_team['abbreviation'] == away_abbr):
                    matching_game = game
                    break

        if not matching_game:
            print(f"  No match: {away_abbr} @ {home_abbr} on {game_date}")
            unmatched_count += 1
            continue

        matched_count += 1

        # Extract odds from bookmakers
        bookmakers = odds_game.get('bookmakers', [])

        for bookmaker in bookmakers:
            sportsbook = bookmaker.get('title')
            markets = bookmaker.get('markets', [])

            odds_data = {
                'game_id': matching_game['game_id'],
                'sportsbook': sportsbook,
                'spread_home': None,
                'spread_away': None,
                'total': None,
                'moneyline_home': None,
                'moneyline_away': None
            }

            # Extract data from each market
            for market in markets:
                market_key = market.get('key')
                outcomes = market.get('outcomes', [])

                if market_key == 'spreads':
                    for outcome in outcomes:
                        if outcome['name'] == home_team_name:
                            odds_data['spread_home'] = outcome.get('point')
                        elif outcome['name'] == away_team_name:
                            odds_data['spread_away'] = outcome.get('point')

                elif market_key == 'totals':
                    if outcomes:
                        odds_data['total'] = outcomes[0].get('point')

                elif market_key == 'h2h':  # Moneyline
                    for outcome in outcomes:
                        if outcome['name'] == home_team_name:
                            odds_data['moneyline_home'] = outcome.get('price')
                        elif outcome['name'] == away_team_name:
                            odds_data['moneyline_away'] = outcome.get('price')

            # Insert odds into database
            try:
                # Check if odds already exist for this game/sportsbook
                existing = supabase.table('odds').select('id').eq('game_id', matching_game['game_id']).eq('sportsbook', sportsbook).execute()

                if existing.data:
                    # Update existing
                    result = supabase.table('odds').update(odds_data).eq('game_id', matching_game['game_id']).eq('sportsbook', sportsbook).execute()
                else:
                    # Insert new
                    result = supabase.table('odds').insert(odds_data).execute()

                if result.data:
                    odds_inserted += 1

            except Exception as e:
                print(f"  Error inserting odds: {str(e)}")

    print(f"\nMatched {matched_count} games")
    print(f"Unmatched {unmatched_count} games")
    print(f"Inserted/Updated {odds_inserted} odds entries")

    return matched_count, odds_inserted

def main():
    print("=" * 70)
    print("NBA BETTING ODDS FETCHER")
    print("=" * 70)

    if not ODDS_API_KEY:
        print("\nError: ODDS_API_KEY not found in .env file!")
        return

    # Fetch odds from API
    odds_data = fetch_odds_from_api()

    if not odds_data:
        print("\nNo odds data available")
        return

    # Match and store odds
    matched, inserted = match_odds_to_games(odds_data)

    print("\n" + "=" * 70)
    print(f"SUCCESS! Matched {matched} games, inserted {inserted} odds")
    print("=" * 70)
    print("\nNext steps:")
    print("  1. Check Supabase to verify odds data")
    print("  2. Update GameDetailScreen to display odds")
    print("  3. Compare odds vs predictions!")

if __name__ == "__main__":
    main()
