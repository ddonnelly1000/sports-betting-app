import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../services/supabase';

export default function BetDetailScreen({ navigation, route }) {
  const { betId } = route.params;

  const [bet, setBet] = useState(null);
  const [game, setGame] = useState(null);
  const [homeTeam, setHomeTeam] = useState(null);
  const [awayTeam, setAwayTeam] = useState(null);
  const [betTeam, setBetTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBetDetails();
  }, [betId]);

  async function fetchBetDetails() {
    try {
      // Fetch bet
      const { data: betData, error: betError } = await supabase
        .from('bets')
        .select('*')
        .eq('id', betId)
        .single();

      if (betError) throw betError;
      setBet(betData);

      // Fetch game
      const { data: gameData, error: gameError } = await supabase
        .from('games')
        .select('*')
        .eq('game_id', betData.game_id)
        .single();

      if (gameError) throw gameError;
      setGame(gameData);

      // Fetch teams
      const { data: teamsData, error: teamsError } = await supabase
        .from('teams')
        .select('*');

      if (teamsError) throw teamsError;

      const home = teamsData.find(t => t.team_id === gameData.home_team_id);
      const away = teamsData.find(t => t.team_id === gameData.away_team_id);
      const betTeamData = teamsData.find(t => t.team_id === betData.team_id);

      setHomeTeam(home);
      setAwayTeam(away);
      setBetTeam(betTeamData);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  function calculatePayout(amount, americanOdds) {
    const decimalOdds = americanOdds > 0
      ? (americanOdds / 100) + 1
      : (100 / Math.abs(americanOdds)) + 1;
    return amount * decimalOdds;
  }

  async function handleManualSettle(outcome) {
    Alert.alert(
      'Confirm Settlement',
      `Are you sure you want to mark this bet as ${outcome.toUpperCase()}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              const updateData = {
                status: outcome,
                settlement_type: 'manual',
                settled_at: new Date().toISOString()
              };

              if (outcome === 'won') {
                updateData.actual_payout = calculatePayout(bet.amount, bet.odds);
              } else if (outcome === 'lost') {
                updateData.actual_payout = 0;
              } else if (outcome === 'void') {
                updateData.actual_payout = bet.amount;
              }

              const { error } = await supabase
                .from('bets')
                .update(updateData)
                .eq('id', betId);

              if (error) throw error;

              Alert.alert('Success', `Bet marked as ${outcome}!`);
              fetchBetDetails();
            } catch (err) {
              Alert.alert('Error', err.message);
            }
          }
        }
      ]
    );
  }

  async function handleDelete() {
    Alert.alert(
      'Delete Bet',
      'Are you sure you want to delete this bet? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('bets')
                .delete()
                .eq('id', betId);

              if (error) throw error;

              Alert.alert('Success', 'Bet deleted successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
              ]);
            } catch (err) {
              Alert.alert('Error', err.message);
            }
          }
        }
      ]
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'won': return '#16c172';
      case 'lost': return '#ff4444';
      case 'pending': return '#ffaa00';
      case 'void': return '#808080';
      default: return '#a0a0a0';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#16c172" />
        <Text style={styles.loadingText}>Loading bet details...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  if (!bet || !game) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Bet not found</Text>
      </View>
    );
  }

  const profit = bet.status === 'won'
    ? parseFloat(bet.actual_payout) - parseFloat(bet.amount)
    : bet.status === 'lost'
      ? -parseFloat(bet.amount)
      : bet.status === 'void'
        ? 0
        : null;

  let betDescription = '';
  if (bet.bet_type === 'moneyline') {
    betDescription = `${betTeam?.name || 'Unknown'} Moneyline`;
  } else if (bet.bet_type === 'spread') {
    const spreadSign = bet.spread_line > 0 ? '+' : '';
    betDescription = `${betTeam?.name || 'Unknown'} ${spreadSign}${bet.spread_line}`;
  } else if (bet.bet_type === 'over') {
    betDescription = `Over ${bet.total_line}`;
  } else if (bet.bet_type === 'under') {
    betDescription = `Under ${bet.total_line}`;
  }

  return (
    <ScrollView style={styles.container}>
      {/* Status Badge */}
      <View style={[styles.statusSection, { backgroundColor: getStatusColor(bet.status) }]}>
        <Text style={styles.statusText}>{bet.status.toUpperCase()}</Text>
      </View>

      {/* Game Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Game</Text>
        <Text style={styles.matchupText}>
          {awayTeam?.name || '???'} @ {homeTeam?.name || '???'}
        </Text>
        {game.game_date && (
          <Text style={styles.dateText}>
            {(() => {
              const [year, month, day] = game.game_date.split('-');
              const localDate = new Date(year, month - 1, day);
              return localDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              });
            })()}
          </Text>
        )}
        {game.home_score !== null && game.away_score !== null && (
          <Text style={styles.scoreText}>
            Final Score: {awayTeam?.abbreviation} {game.away_score}, {homeTeam?.abbreviation} {game.home_score}
          </Text>
        )}
      </View>

      {/* Bet Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Bet Details</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Bet Type:</Text>
          <Text style={styles.infoValue}>{bet.bet_type.charAt(0).toUpperCase() + bet.bet_type.slice(1)}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Selection:</Text>
          <Text style={styles.infoValue}>{betDescription}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Amount:</Text>
          <Text style={styles.infoValue}>${parseFloat(bet.amount).toFixed(2)}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Odds:</Text>
          <Text style={styles.infoValue}>{bet.odds > 0 ? '+' : ''}{bet.odds}</Text>
        </View>

        {bet.sportsbook && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Sportsbook:</Text>
            <Text style={styles.infoValue}>{bet.sportsbook}</Text>
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Potential Payout:</Text>
          <Text style={styles.infoValue}>${parseFloat(bet.potential_payout).toFixed(2)}</Text>
        </View>

        {bet.status !== 'pending' && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Actual Payout:</Text>
            <Text style={[styles.infoValue, { color: getStatusColor(bet.status) }]}>
              ${parseFloat(bet.actual_payout || 0).toFixed(2)}
            </Text>
          </View>
        )}

        {profit !== null && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Profit/Loss:</Text>
            <Text style={[
              styles.profitValue,
              { color: profit >= 0 ? '#16c172' : '#ff4444' }
            ]}>
              {profit >= 0 ? '+$' : '-$'}{Math.abs(profit).toFixed(2)}
            </Text>
          </View>
        )}
      </View>

      {/* Notes */}
      {bet.notes && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notes</Text>
          <Text style={styles.notesText}>{bet.notes}</Text>
        </View>
      )}

      {/* Settlement Info */}
      {bet.status !== 'pending' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settlement Info</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Settlement Type:</Text>
            <Text style={styles.infoValue}>
              {bet.settlement_type === 'auto' ? 'Automatic' : 'Manual'}
            </Text>
          </View>
          {bet.settled_at && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Settled At:</Text>
              <Text style={styles.infoValue}>
                {new Date(bet.settled_at).toLocaleString()}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Manual Settlement Buttons (only if pending) */}
      {bet.status === 'pending' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Manual Settlement</Text>
          <Text style={styles.settlementHint}>
            If the game is complete, you can manually settle this bet:
          </Text>
          <View style={styles.settlementButtons}>
            <TouchableOpacity
              style={[styles.settlementButton, { backgroundColor: '#16c172' }]}
              onPress={() => handleManualSettle('won')}
              activeOpacity={0.8}
            >
              <Ionicons name="checkmark-circle" size={24} color="#ffffff" />
              <Text style={styles.settlementButtonText}>Won</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.settlementButton, { backgroundColor: '#ff4444' }]}
              onPress={() => handleManualSettle('lost')}
              activeOpacity={0.8}
            >
              <Ionicons name="close-circle" size={24} color="#ffffff" />
              <Text style={styles.settlementButtonText}>Lost</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.settlementButton, { backgroundColor: '#808080' }]}
              onPress={() => handleManualSettle('void')}
              activeOpacity={0.8}
            >
              <Ionicons name="remove-circle" size={24} color="#ffffff" />
              <Text style={styles.settlementButtonText}>Void</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Delete Button */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDelete}
          activeOpacity={0.8}
        >
          <Ionicons name="trash-outline" size={20} color="#ff4444" />
          <Text style={styles.deleteButtonText}>Delete Bet</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
  },
  loadingText: {
    color: '#a0a0a0',
    fontSize: 16,
    marginTop: 12,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    padding: 20,
  },
  errorText: {
    color: '#ff4444',
    fontSize: 16,
    textAlign: 'center',
  },
  statusSection: {
    padding: 20,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  section: {
    backgroundColor: '#16213e',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#16c172',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 15,
  },
  matchupText: {
    fontSize: 16,
    color: '#ffffff',
    marginBottom: 5,
  },
  dateText: {
    fontSize: 14,
    color: '#a0a0a0',
    marginBottom: 5,
  },
  scoreText: {
    fontSize: 14,
    color: '#16c172',
    marginTop: 5,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#a0a0a0',
  },
  infoValue: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '600',
  },
  profitValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#2a2a3e',
    marginVertical: 10,
  },
  notesText: {
    fontSize: 14,
    color: '#ffffff',
    lineHeight: 20,
  },
  settlementHint: {
    fontSize: 13,
    color: '#a0a0a0',
    marginBottom: 15,
  },
  settlementButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  settlementButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  settlementButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#ff4444',
  },
  deleteButtonText: {
    color: '#ff4444',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
