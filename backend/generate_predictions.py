"""
Generate predictions for NBA games using team statistics
"""

import os
import math
from dotenv import load_dotenv
from supabase import create_client, Client

# Load environment variables
load_dotenv()

# Supabase credentials
SUPABASE_URL = os.getenv('EXPO_PUBLIC_SUPABASE_URL')
SUPABASE_KEY = os.getenv('EXPO_PUBLIC_SUPABASE_ANON_KEY')

# Constants
HOME_COURT_ADVANTAGE = 3.5  # Points (NBA average)
LEAGUE_AVG_PACE = 100.0  # Possessions per game (approximate)

def calculate_win_probability(point_differential):
    """
    Convert point differential to win probability using logistic function

    Formula: P(win) = 1 / (1 + e^(-k * point_diff))
    where k ≈ 0.15 for NBA games
    """
    k = 0.15
    probability = 1 / (1 + math.exp(-k * point_differential))
    return probability

def predict_game(home_stats, away_stats):
    """
    Predict game outcome using offensive/defensive ratings and pace

    Args:
        home_stats: Dict with home team stats (offensive_rating, defensive_rating, pace)
        away_stats: Dict with away team stats (offensive_rating, defensive_rating, pace)

    Returns:
        Dict with predictions
    """
    # Get team stats
    home_ortg = home_stats['offensive_rating']
    home_drtg = home_stats['defensive_rating']
    home_pace = home_stats['pace']

    away_ortg = away_stats['offensive_rating']
    away_drtg = away_stats['defensive_rating']
    away_pace = away_stats['pace']

    # Calculate average pace for this matchup
    game_pace = (home_pace + away_pace) / 2

    # Calculate expected points per 100 possessions
    # Home team scoring against away defense
    home_expected_ortg = (home_ortg + away_drtg) / 2
    # Away team scoring against home defense
    away_expected_ortg = (away_ortg + home_drtg) / 2

    # Convert to actual points (per 100 possessions * pace / 100)
    home_expected_points = (home_expected_ortg * game_pace / 100) + HOME_COURT_ADVANTAGE
    away_expected_points = (away_expected_ortg * game_pace / 100)

    # Calculate point differential and spread
    point_differential = home_expected_points - away_expected_points
    predicted_spread = point_differential  # Negative means home is underdog

    # Calculate win probability for home team
    win_prob_home = calculate_win_probability(point_differential)

    # Calculate predicted total
    predicted_total = home_expected_points + away_expected_points

    # Calculate confidence (based on margin of victory)
    # Higher differential = higher confidence
    confidence = min(abs(point_differential) / 20.0, 1.0)  # Max 1.0

    return {
        'predicted_home_score': round(home_expected_points, 1),
        'predicted_away_score': round(away_expected_points, 1),
        'win_probability_home': round(win_prob_home, 4),
        'predicted_spread': round(predicted_spread, 1),
        'predicted_total': round(predicted_total, 1),
        'confidence': round(confidence, 4)
    }

def generate_all_predictions():
    """Generate predictions for all games in the database"""
    print("=" * 70)
    print("NBA GAME PREDICTIONS GENERATOR")
    print("=" * 70)

    # Create Supabase client
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

    # Fetch all games
    print("\nFetching games from database...")
    games_result = supabase.table('games').select('*').execute()
    games = games_result.data

    if not games:
        print("No games found in database!")
        return

    print(f"Found {len(games)} games")

    # Fetch all team stats (season 2025)
    print("\nFetching team statistics...")
    stats_result = supabase.table('team_stats').select('*').eq('season', 2025).execute()
    team_stats = {stat['team_id']: stat for stat in stats_result.data}

    print(f"Found statistics for {len(team_stats)} teams")

    # Generate predictions for each game
    print(f"\nGenerating predictions for {len(games)} games...")
    print("-" * 70)

    predictions_created = 0
    predictions_skipped = 0

    for game in games:
        home_team_id = game['home_team_id']
        away_team_id = game['away_team_id']
        game_id = game['game_id']

        # Get team stats
        home_stats = team_stats.get(home_team_id)
        away_stats = team_stats.get(away_team_id)

        if not home_stats or not away_stats:
            print(f"  ⚠️  Skipping game {game_id}: Missing stats")
            predictions_skipped += 1
            continue

        # Check if all required stats are available
        required_fields = ['offensive_rating', 'defensive_rating', 'pace']
        if not all(home_stats.get(field) for field in required_fields):
            print(f"  ⚠️  Skipping game {game_id}: Incomplete home stats")
            predictions_skipped += 1
            continue
        if not all(away_stats.get(field) for field in required_fields):
            print(f"  ⚠️  Skipping game {game_id}: Incomplete away stats")
            predictions_skipped += 1
            continue

        # Generate prediction
        prediction = predict_game(home_stats, away_stats)

        # Get team names for display
        home_team_result = supabase.table('teams').select('abbreviation').eq('team_id', home_team_id).single().execute()
        away_team_result = supabase.table('teams').select('abbreviation').eq('team_id', away_team_id).single().execute()

        home_abbr = home_team_result.data['abbreviation'] if home_team_result.data else '???'
        away_abbr = away_team_result.data['abbreviation'] if away_team_result.data else '???'

        # Prepare prediction data for database
        prediction_data = {
            'game_id': game_id,
            'model_type': 'statistical_v1',
            **prediction
        }

        try:
            # Check if prediction already exists
            existing = supabase.table('predictions').select('id').eq('game_id', game_id).eq('model_type', 'statistical_v1').execute()

            if existing.data:
                # Update existing prediction
                result = supabase.table('predictions').update(prediction_data).eq('game_id', game_id).eq('model_type', 'statistical_v1').execute()
            else:
                # Insert new prediction
                result = supabase.table('predictions').insert(prediction_data).execute()

            if result.data:
                predictions_created += 1
                win_prob_pct = prediction['win_probability_home'] * 100
                print(f"  + {away_abbr} @ {home_abbr}: "
                      f"{prediction['predicted_away_score']:.1f} - {prediction['predicted_home_score']:.1f} "
                      f"(Home win: {win_prob_pct:.1f}%)")

        except Exception as e:
            print(f"  - Error for game {game_id}: {str(e)}")
            predictions_skipped += 1

    print("-" * 70)
    print(f"\n✅ Created {predictions_created} predictions")
    if predictions_skipped > 0:
        print(f"⚠️  Skipped {predictions_skipped} games")

    print("\n" + "=" * 70)
    print(f"DONE! {predictions_created} predictions now in your database!")
    print("=" * 70)
    print("\nNext steps:")
    print("  1. Check Supabase dashboard to verify predictions")
    print("  2. Update GameDetailScreen to display predictions")
    print("  3. Test on your iPhone!")

if __name__ == "__main__":
    generate_all_predictions()
