"""
Quick script to check what fields are available in the NBA team stats API
"""

from nba_api.stats.endpoints import leaguedashteamstats

# Fetch team stats
team_stats = leaguedashteamstats.LeagueDashTeamStats(
    season='2024-25',
    measure_type_detailed_defense='Base',
    per_mode_detailed='PerGame'
)

# Get the data
stats_dict = team_stats.get_normalized_dict()
stats_data = stats_dict['LeagueDashTeamStats']

if stats_data:
    print("Available fields in the first team's data:")
    print("=" * 60)
    for key in stats_data[0].keys():
        print(f"  {key}: {stats_data[0][key]}")
    print("=" * 60)
    print(f"\nTotal fields: {len(stats_data[0].keys())}")
