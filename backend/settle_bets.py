"""
Auto-settle bets based on final game results
Runs after game scores are updated
"""

import os
from datetime import datetime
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


def calculate_payout(amount, american_odds):
    """Calculate payout for a winning bet (including stake)"""
    decimal_odds = american_to_decimal(american_odds)
    return amount * decimal_odds


def determine_bet_outcome(bet, game):
    """
    Determine if a bet won, lost, or is still pending

    Returns: 'won', 'lost', 'pending', or 'void'
    """
    # Only settle if game has final scores
    if game['home_score'] is None or game['away_score'] is None:
        return 'pending'

    home_score = game['home_score']
    away_score = game['away_score']
    bet_type = bet['bet_type']

    # MONEYLINE
    if bet_type == 'moneyline':
        team_id = bet['team_id']

        # Determine winner
        if home_score > away_score:
            winner_id = game['home_team_id']
        elif away_score > home_score:
            winner_id = game['away_team_id']
        else:
            return 'void'  # Push (tie)

        return 'won' if team_id == winner_id else 'lost'

    # SPREAD
    elif bet_type == 'spread':
        team_id = bet['team_id']
        spread_line = float(bet['spread_line'])

        # Calculate actual margin for the team being bet on
        if team_id == game['home_team_id']:
            actual_margin = home_score - away_score
        else:
            actual_margin = away_score - home_score

        # Check if bet covers spread
        adjusted_margin = actual_margin + spread_line

        if adjusted_margin > 0:
            return 'won'
        elif adjusted_margin < 0:
            return 'lost'
        else:
            return 'void'  # Push

    # OVER/UNDER
    elif bet_type in ['over', 'under']:
        total_line = float(bet['total_line'])
        actual_total = home_score + away_score

        if actual_total > total_line:
            return 'won' if bet_type == 'over' else 'lost'
        elif actual_total < total_line:
            return 'won' if bet_type == 'under' else 'lost'
        else:
            return 'void'  # Push

    return 'pending'


def settle_bets():
    """Main function to settle all pending bets"""
    print("=" * 70)
    print("BET SETTLEMENT ENGINE")
    print("=" * 70)

    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

    # Fetch all pending bets
    print("\nFetching pending bets...")
    bets_result = supabase.table('bets').select('*').eq('status', 'pending').execute()
    pending_bets = bets_result.data

    if not pending_bets:
        print("No pending bets to settle")
        return

    print(f"Found {len(pending_bets)} pending bets")

    # Fetch all games
    games_result = supabase.table('games').select('*').execute()
    games_by_id = {game['game_id']: game for game in games_result.data}

    # Fetch teams for display
    teams_result = supabase.table('teams').select('*').execute()
    teams_by_id = {team['team_id']: team for team in teams_result.data}

    settled_count = 0
    won_count = 0
    lost_count = 0
    void_count = 0

    print("\n" + "-" * 70)
    print("SETTLING BETS")
    print("-" * 70)

    for bet in pending_bets:
        game_id = bet['game_id']
        game = games_by_id.get(game_id)

        if not game:
            print(f"  ⚠️  Game {game_id} not found for bet #{bet['id']}")
            continue

        # Determine outcome
        outcome = determine_bet_outcome(bet, game)

        if outcome == 'pending':
            continue  # Game not final yet

        # Prepare update data
        update_data = {
            'status': outcome,
            'settled_at': datetime.now().isoformat()
        }

        # Calculate actual payout if won
        if outcome == 'won':
            update_data['actual_payout'] = calculate_payout(bet['amount'], bet['odds'])
            won_count += 1
        elif outcome == 'lost':
            update_data['actual_payout'] = 0
            lost_count += 1
        elif outcome == 'void':
            update_data['actual_payout'] = bet['amount']  # Return stake
            void_count += 1

        # Update bet in database
        try:
            result = supabase.table('bets').update(update_data).eq('id', bet['id']).execute()

            if result.data:
                settled_count += 1

                # Get team/bet details for display
                team_name = ''
                if bet['team_id']:
                    team = teams_by_id.get(bet['team_id'])
                    team_name = team['abbreviation'] if team else '???'

                bet_desc = f"{bet['bet_type'].upper()}"
                if bet['bet_type'] == 'moneyline':
                    bet_desc += f" {team_name}"
                elif bet['bet_type'] == 'spread':
                    bet_desc += f" {team_name} {bet['spread_line']:+.1f}"
                elif bet['bet_type'] in ['over', 'under']:
                    bet_desc += f" {bet['total_line']}"

                status_icon = '✓' if outcome == 'won' else '✗' if outcome == 'lost' else '○'
                print(f"  {status_icon} Bet #{bet['id']}: {bet_desc} - {outcome.upper()} (${bet['amount']:.2f})")

        except Exception as e:
            print(f"  ❌ Error settling bet #{bet['id']}: {str(e)}")

    print("\n" + "=" * 70)
    print(f"SETTLEMENT COMPLETE")
    print(f"Total settled: {settled_count}")
    print(f"  Won: {won_count}")
    print(f"  Lost: {lost_count}")
    print(f"  Void: {void_count}")
    print("=" * 70)


if __name__ == "__main__":
    settle_bets()
