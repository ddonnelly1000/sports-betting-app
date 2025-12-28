"""
Fetch all 30 NBA teams and insert them into Supabase database
"""

import os
from dotenv import load_dotenv
from nba_api.stats.static import teams
from supabase import create_client, Client

# Load environment variables
load_dotenv()

# Supabase credentials
SUPABASE_URL = os.getenv('EXPO_PUBLIC_SUPABASE_URL')
SUPABASE_KEY = os.getenv('EXPO_PUBLIC_SUPABASE_ANON_KEY')

def get_all_nba_teams():
    """Fetch all NBA teams using nba_api"""
    print("Fetching NBA teams from nba_api...")
    all_teams = teams.get_teams()
    print(f"Found {len(all_teams)} NBA teams!")
    return all_teams

def insert_teams_to_supabase(nba_teams):
    """Insert teams into Supabase database"""
    print("\nConnecting to Supabase...")

    # Create Supabase client
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

    print("Connected to Supabase!")
    print(f"\nInserting {len(nba_teams)} teams into database...")

    inserted_count = 0
    updated_count = 0

    for team in nba_teams:
        team_data = {
            'team_id': team['id'],
            'name': team['full_name'],
            'abbreviation': team['abbreviation'],
            'city': team['city'],
            'conference': 'Eastern' if team['full_name'] in [
                'Boston Celtics', 'Brooklyn Nets', 'New York Knicks', 'Philadelphia 76ers', 'Toronto Raptors',
                'Chicago Bulls', 'Cleveland Cavaliers', 'Detroit Pistons', 'Indiana Pacers', 'Milwaukee Bucks',
                'Atlanta Hawks', 'Charlotte Hornets', 'Miami Heat', 'Orlando Magic', 'Washington Wizards'
            ] else 'Western',
            'division': get_division(team['full_name'])
        }

        try:
            # Try to insert, if team exists it will update
            result = supabase.table('teams').upsert(team_data, on_conflict='team_id').execute()

            if result.data:
                inserted_count += 1
                print(f"  + {team['full_name']} ({team['abbreviation']})")

        except Exception as e:
            print(f"  - Error with {team['full_name']}: {str(e)}")

    print(f"\nSuccess! Inserted/Updated {inserted_count} teams!")
    return inserted_count

def get_division(team_name):
    """Get division for a team"""
    divisions = {
        'Atlantic': ['Boston Celtics', 'Brooklyn Nets', 'New York Knicks', 'Philadelphia 76ers', 'Toronto Raptors'],
        'Central': ['Chicago Bulls', 'Cleveland Cavaliers', 'Detroit Pistons', 'Indiana Pacers', 'Milwaukee Bucks'],
        'Southeast': ['Atlanta Hawks', 'Charlotte Hornets', 'Miami Heat', 'Orlando Magic', 'Washington Wizards'],
        'Northwest': ['Denver Nuggets', 'Minnesota Timberwolves', 'Oklahoma City Thunder', 'Portland Trail Blazers', 'Utah Jazz'],
        'Pacific': ['Golden State Warriors', 'LA Clippers', 'Los Angeles Lakers', 'Phoenix Suns', 'Sacramento Kings'],
        'Southwest': ['Dallas Mavericks', 'Houston Rockets', 'Memphis Grizzlies', 'New Orleans Pelicans', 'San Antonio Spurs']
    }

    for division, team_list in divisions.items():
        if team_name in team_list:
            return division

    return 'Unknown'

def main():
    print("=" * 60)
    print("NBA TEAMS DATA FETCHER")
    print("=" * 60)

    # Step 1: Fetch teams from NBA API
    nba_teams = get_all_nba_teams()

    # Step 2: Insert teams into Supabase
    inserted = insert_teams_to_supabase(nba_teams)

    print("\n" + "=" * 60)
    print(f"DONE! {inserted} teams now in your database!")
    print("=" * 60)
    print("\nNext step: Check your Supabase dashboard to see the teams!")
    print("   https://app.supabase.com")

if __name__ == "__main__":
    main()
