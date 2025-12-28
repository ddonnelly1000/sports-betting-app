"""
Calculate Expected Value (EV) for betting opportunities
Compares our predictions to sportsbook odds to find value bets
"""

import os
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

SUPABASE_URL = os.getenv('EXPO_PUBLIC_SUPABASE_URL')
SUPABASE_KEY = os.getenv('EXPO_PUBLIC_SUPABASE_ANON_KEY')


def american_to_decimal(american_odds):
    """Convert American odds to decimal odds"""
    if american_odds > 0:
        return (american_odds / 100) + 1
    else:
        return (100 / abs(american_odds)) + 1


def american_to_implied_prob(american_odds):
    """Convert American odds to implied probability"""
    if american_odds > 0:
        return 100 / (american_odds + 100)
    else:
        return abs(american_odds) / (abs(american_odds) + 100)


def calculate_moneyline_ev(win_probability, american_odds):
    """
    Calculate Expected Value for moneyline bet

    EV = (Win Probability × Decimal Odds) - 1
    Returns as percentage
    """
    decimal_odds = american_to_decimal(american_odds)
    ev = (win_probability * decimal_odds) - 1
    return ev * 100  # Return as percentage


def calculate_spread_ev(predicted_margin, spread_line, spread_odds=-110):
    """
    Calculate EV for spread bet

    predicted_margin: positive if home team favored
    spread_line: the spread (positive for underdog, negative for favorite)
    """
    # Simple model: if our prediction beats the spread, assign higher probability
    margin_difference = predicted_margin - spread_line

    # Convert margin difference to win probability using sigmoid function
    # Higher margin difference = higher probability of covering
    import math
    k = 0.15  # Sensitivity parameter
    cover_probability = 1 / (1 + math.exp(-k * margin_difference))

    # Calculate EV using standard -110 odds (or custom odds if provided)
    decimal_odds = american_to_decimal(spread_odds)
    ev = (cover_probability * decimal_odds) - 1
    return ev * 100  # Return as percentage


def calculate_total_ev(predicted_total, over_under_line, over_odds=-110, under_odds=-110):
    """
    Calculate EV for over/under bet

    Returns dict with 'over_ev' and 'under_ev'
    """
    # Simple model: distance from line affects probability
    import math

    difference = predicted_total - over_under_line

    # Convert difference to probability using sigmoid
    k = 0.15
    over_probability = 1 / (1 + math.exp(-k * difference))
    under_probability = 1 - over_probability

    # Calculate EV for both sides
    over_decimal = american_to_decimal(over_odds)
    under_decimal = american_to_decimal(under_odds)

    over_ev = (over_probability * over_decimal - 1) * 100
    under_ev = (under_probability * under_decimal - 1) * 100

    return {
        'over_ev': over_ev,
        'under_ev': under_ev,
        'over_probability': over_probability,
        'under_probability': under_probability
    }


def calculate_all_ev():
    """Calculate EV for all games with predictions and odds"""
    print("=" * 70)
    print("EXPECTED VALUE CALCULATOR")
    print("=" * 70)

    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

    # Fetch all predictions
    print("\nFetching predictions...")
    predictions_result = supabase.table('predictions').select('*').eq('model_type', 'statistical_v1').execute()
    predictions = predictions_result.data
    print(f"Found {len(predictions)} predictions")

    # Fetch all odds
    print("\nFetching odds...")
    odds_result = supabase.table('odds').select('*').execute()
    all_odds = odds_result.data
    print(f"Found {len(all_odds)} odds entries")

    # Group odds by game_id
    odds_by_game = {}
    for odd in all_odds:
        game_id = odd['game_id']
        if game_id not in odds_by_game:
            odds_by_game[game_id] = []
        odds_by_game[game_id].append(odd)

    # Fetch team data for display
    teams_result = supabase.table('teams').select('*').execute()
    teams_by_id = {team['team_id']: team for team in teams_result.data}

    # Fetch games for team names
    games_result = supabase.table('games').select('*').execute()
    games_by_id = {game['game_id']: game for game in games_result.data}

    ev_results = []
    total_calculations = 0

    print("\n" + "-" * 70)
    print("CALCULATING EXPECTED VALUE")
    print("-" * 70)

    for prediction in predictions:
        game_id = prediction['game_id']

        if game_id not in odds_by_game:
            continue

        game = games_by_id.get(game_id)
        if not game:
            continue

        home_team = teams_by_id.get(game['home_team_id'])
        away_team = teams_by_id.get(game['away_team_id'])

        if not home_team or not away_team:
            continue

        matchup = f"{away_team['abbreviation']} @ {home_team['abbreviation']}"

        # Our prediction data
        win_prob_home = prediction['win_probability_home']
        win_prob_away = 1 - win_prob_home
        predicted_spread = prediction['predicted_spread']
        predicted_total = prediction['predicted_total']

        # Calculate EV for each sportsbook
        for book_odds in odds_by_game[game_id]:
            sportsbook = book_odds['sportsbook']

            # Moneyline EV
            if book_odds['moneyline_home'] is not None:
                ml_home_ev = calculate_moneyline_ev(win_prob_home, book_odds['moneyline_home'])
                ml_away_ev = calculate_moneyline_ev(win_prob_away, book_odds['moneyline_away'])

                # Find best moneyline EV
                best_ml_ev = max(ml_home_ev, ml_away_ev)
                best_ml_side = 'home' if ml_home_ev > ml_away_ev else 'away'
                best_ml_team = home_team['abbreviation'] if best_ml_side == 'home' else away_team['abbreviation']

                if best_ml_ev > 0:
                    print(f"  + {matchup} | {sportsbook}")
                    print(f"    Moneyline {best_ml_team}: EV = {best_ml_ev:+.2f}%")
                    total_calculations += 1

            # Spread EV (for home team)
            if book_odds['spread_home'] is not None:
                spread_ev = calculate_spread_ev(predicted_spread, book_odds['spread_home'])

                if spread_ev > 0:
                    print(f"  + {matchup} | {sportsbook}")
                    print(f"    Spread {home_team['abbreviation']} {book_odds['spread_home']:+.1f}: EV = {spread_ev:+.2f}%")
                    total_calculations += 1

            # Total EV
            if book_odds['total'] is not None:
                total_evs = calculate_total_ev(predicted_total, book_odds['total'])

                best_total_ev = max(total_evs['over_ev'], total_evs['under_ev'])
                best_total_side = 'Over' if total_evs['over_ev'] > total_evs['under_ev'] else 'Under'

                if best_total_ev > 0:
                    print(f"  + {matchup} | {sportsbook}")
                    print(f"    {best_total_side} {book_odds['total']}: EV = {best_total_ev:+.2f}%")
                    total_calculations += 1

            # Store comprehensive EV data
            ml_home_ev_val = ml_home_ev if book_odds['moneyline_home'] else None
            ml_away_ev_val = ml_away_ev if book_odds['moneyline_away'] else None
            spread_home_ev_val = spread_ev if book_odds['spread_home'] else None
            total_over_ev_val = total_evs['over_ev'] if book_odds['total'] else None
            total_under_ev_val = total_evs['under_ev'] if book_odds['total'] else None

            # Determine best bet
            ev_options = {
                'ml_home': ml_home_ev_val,
                'ml_away': ml_away_ev_val,
                'spread_home': spread_home_ev_val,
                'over': total_over_ev_val,
                'under': total_under_ev_val
            }

            # Filter out None values and find max
            valid_evs = {k: v for k, v in ev_options.items() if v is not None}
            if valid_evs:
                best_bet_type = max(valid_evs, key=valid_evs.get)
                best_bet_ev = valid_evs[best_bet_type]
            else:
                best_bet_type = None
                best_bet_ev = None

            ev_data = {
                'game_id': game_id,
                'sportsbook': sportsbook,
                'ml_home_ev': ml_home_ev_val,
                'ml_away_ev': ml_away_ev_val,
                'spread_home_ev': spread_home_ev_val,
                'total_over_ev': total_over_ev_val,
                'total_under_ev': total_under_ev_val,
                'best_bet_type': best_bet_type,
                'best_bet_ev': best_bet_ev
            }
            ev_results.append(ev_data)

    # Save to database
    print("\n" + "-" * 70)
    print("SAVING TO DATABASE")
    print("-" * 70)

    saved_count = 0
    for ev_entry in ev_results:
        try:
            # Check if entry exists
            existing = supabase.table('expected_value').select('id').eq('game_id', ev_entry['game_id']).eq('sportsbook', ev_entry['sportsbook']).execute()

            if existing.data:
                # Update existing
                result = supabase.table('expected_value').update(ev_entry).eq('game_id', ev_entry['game_id']).eq('sportsbook', ev_entry['sportsbook']).execute()
            else:
                # Insert new
                result = supabase.table('expected_value').insert(ev_entry).execute()

            if result.data:
                saved_count += 1
        except Exception as e:
            print(f"  Error saving EV for {ev_entry['sportsbook']}: {str(e)}")

    print(f"\nSaved {saved_count} EV entries to database")

    print("\n" + "=" * 70)
    print(f"SUCCESS! {total_calculations} positive value opportunities")
    print(f"Total EV entries: {len(ev_results)}")
    print(f"Saved to database: {saved_count}")
    print("=" * 70)

    return ev_results


if __name__ == "__main__":
    calculate_all_ev()
