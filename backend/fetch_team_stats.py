"""
Fetch NBA team statistics and insert them into Supabase database
"""

import os
from dotenv import load_dotenv
from nba_api.stats.endpoints import leaguedashteamstats
from supabase import create_client, Client
import time

# Load environment variables
load_dotenv()

# Supabase credentials
SUPABASE_URL = os.getenv('EXPO_PUBLIC_SUPABASE_URL')
SUPABASE_KEY = os.getenv('EXPO_PUBLIC_SUPABASE_ANON_KEY')

def get_team_stats(season='2024-25'):
    """
    Fetch team statistics from NBA API

    Args:
        season (str): NBA season in format 'YYYY-YY' (e.g., '2024-25')

    Returns:
        dict: Dictionary with 'base' and 'advanced' stats
    """
    print(f"Fetching team statistics for {season} season from NBA API...")

    try:
        # Fetch basic stats (W-L, games played, points)
        print("  - Fetching basic stats...")
        base_stats = leaguedashteamstats.LeagueDashTeamStats(
            season=season,
            measure_type_detailed_defense='Base',
            per_mode_detailed='PerGame'
        )
        base_dict = base_stats.get_normalized_dict()
        base_data = base_dict['LeagueDashTeamStats']

        # Fetch advanced stats (offensive/defensive rating, pace, TS%)
        print("  - Fetching advanced stats...")
        advanced_stats = leaguedashteamstats.LeagueDashTeamStats(
            season=season,
            measure_type_detailed_defense='Advanced',
            per_mode_detailed='PerGame'
        )
        advanced_dict = advanced_stats.get_normalized_dict()
        advanced_data = advanced_dict['LeagueDashTeamStats']

        print(f"Found statistics for {len(base_data)} teams!")

        # Combine the data - create a dict indexed by team_id
        combined = {}
        for team in base_data:
            combined[team['TEAM_ID']] = team

        for team in advanced_data:
            if team['TEAM_ID'] in combined:
                combined[team['TEAM_ID']]['ADVANCED'] = team

        return list(combined.values())

    except Exception as e:
        print(f"Error fetching team stats: {str(e)}")
        return []

def insert_stats_to_supabase(stats_data, season_year=2025):
    """
    Insert team statistics into Supabase database

    Args:
        stats_data (list): List of team statistics from NBA API
        season_year (int): Season year (e.g., 2025 for 2024-25 season)

    Returns:
        int: Number of records inserted
    """
    print("\nConnecting to Supabase...")

    # Create Supabase client
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

    print("Connected to Supabase!")
    print(f"\nInserting statistics for {len(stats_data)} teams...")

    inserted_count = 0

    for team in stats_data:
        # Get advanced stats if available
        advanced = team.get('ADVANCED', {})

        # Map NBA API field names to our database schema
        team_stat_data = {
            'team_id': team['TEAM_ID'],
            'season': season_year,
            'games_played': team['GP'],
            'wins': team['W'],
            'losses': team['L'],
            'offensive_rating': round(advanced['OFF_RATING'], 2) if advanced.get('OFF_RATING') else None,
            'defensive_rating': round(advanced['DEF_RATING'], 2) if advanced.get('DEF_RATING') else None,
            'pace': round(advanced['PACE'], 2) if advanced.get('PACE') else None,
            'true_shooting_pct': round(advanced['TS_PCT'], 4) if advanced.get('TS_PCT') else None
        }

        try:
            # Upsert (insert or update if exists)
            result = supabase.table('team_stats').upsert(
                team_stat_data,
                on_conflict='team_id,season'
            ).execute()

            if result.data:
                inserted_count += 1
                off_rtg = advanced.get('OFF_RATING', 0)
                def_rtg = advanced.get('DEF_RATING', 0)
                print(f"  + {team['TEAM_NAME']}: {team['W']}-{team['L']} (ORtg: {off_rtg:.1f}, DRtg: {def_rtg:.1f})")

        except Exception as e:
            print(f"  - Error with {team['TEAM_NAME']}: {str(e)}")

    print(f"\nSuccess! Inserted/Updated {inserted_count} team statistics!")
    return inserted_count

def main():
    print("=" * 70)
    print("NBA TEAM STATISTICS FETCHER")
    print("=" * 70)

    # Current NBA season (2024-25)
    season = '2024-25'
    season_year = 2025

    print(f"\nTarget Season: {season}")
    print(f"Season Year: {season_year}")

    # Step 1: Fetch team stats from NBA API
    stats_data = get_team_stats(season=season)

    if not stats_data:
        print("\n❌ Failed to fetch team statistics!")
        return

    # Step 2: Insert stats into Supabase
    inserted = insert_stats_to_supabase(stats_data, season_year=season_year)

    print("\n" + "=" * 70)
    print(f"DONE! {inserted} team statistics now in your database!")
    print("=" * 70)
    print("\nNext steps:")
    print("  1. Check your Supabase dashboard to verify the data")
    print("     https://app.supabase.com")
    print("  2. Restart the Expo app to see the stats on TeamDetailScreen")
    print("     Pull to refresh on any screen to reload data")

if __name__ == "__main__":
    main()
