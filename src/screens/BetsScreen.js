import { StyleSheet, Text, View, ActivityIndicator, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../services/supabase';
import { useFocusEffect } from '@react-navigation/native';

export default function BetsScreen({ navigation }) {
  const [bets, setBets] = useState([]);
  const [teams, setTeams] = useState({});
  const [games, setGames] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [metrics, setMetrics] = useState({
    totalBets: 0,
    totalWagered: 0,
    totalProfit: 0,
    roi: 0,
    wins: 0,
    losses: 0,
    pending: 0,
    winRate: 0
  });
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'pending', 'won', 'lost'

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  useEffect(() => {
    fetchData();
  }, []);

  async function onRefresh() {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }

  async function fetchData() {
    try {
      // Fetch all teams
      const { data: teamsData, error: teamsError } = await supabase
        .from('teams')
        .select('*');

      if (teamsError) throw teamsError;

      const teamsMap = {};
      teamsData.forEach(team => {
        teamsMap[team.team_id] = team;
      });
      setTeams(teamsMap);

      // Fetch all games
      const { data: gamesData, error: gamesError } = await supabase
        .from('games')
        .select('*');

      if (gamesError) throw gamesError;

      const gamesMap = {};
      gamesData.forEach(game => {
        gamesMap[game.game_id] = game;
      });
      setGames(gamesMap);

      // Fetch all bets
      const { data: betsData, error: betsError } = await supabase
        .from('bets')
        .select('*')
        .order('created_at', { ascending: false });

      if (betsError) throw betsError;

      setBets(betsData || []);
      calculateMetrics(betsData || []);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  function calculateMetrics(betsData) {
    const totalBets = betsData.length;
    const totalWagered = betsData.reduce((sum, bet) => sum + parseFloat(bet.amount || 0), 0);

    const wonBets = betsData.filter(b => b.status === 'won');
    const lostBets = betsData.filter(b => b.status === 'lost');
    const pendingBets = betsData.filter(b => b.status === 'pending');

    const totalPayout = wonBets.reduce((sum, bet) => sum + parseFloat(bet.actual_payout || 0), 0);
    const lostAmount = lostBets.reduce((sum, bet) => sum + parseFloat(bet.amount || 0), 0);

    const totalProfit = totalPayout - totalWagered;
    const settledWagered = wonBets.reduce((sum, bet) => sum + parseFloat(bet.amount || 0), 0)
      + lostBets.reduce((sum, bet) => sum + parseFloat(bet.amount || 0), 0);
    const roi = settledWagered > 0 ? (totalProfit / settledWagered) * 100 : 0;

    const winRate = (wonBets.length + lostBets.length) > 0
      ? (wonBets.length / (wonBets.length + lostBets.length)) * 100
      : 0;

    setMetrics({
      totalBets,
      totalWagered,
      totalProfit,
      roi,
      wins: wonBets.length,
      losses: lostBets.length,
      pending: pendingBets.length,
      winRate
    });
  }

  const getFilteredBets = () => {
    if (filterStatus === 'all') return bets;
    return bets.filter(bet => bet.status === filterStatus);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'won': return '#16c172';
      case 'lost': return '#ff4444';
      case 'pending': return '#ffaa00';
      case 'void': return '#808080';
      default: return '#a0a0a0';
    }
  };

  const renderBetCard = ({ item: bet }) => {
    const game = games[bet.game_id];
    const team = teams[bet.team_id];

    if (!game) return null;

    const homeTeam = teams[game.home_team_id];
    const awayTeam = teams[game.away_team_id];

    let betDescription = '';
    if (bet.bet_type === 'moneyline') {
      betDescription = `${team?.abbreviation || '???'} ML`;
    } else if (bet.bet_type === 'spread') {
      const spreadSign = bet.spread_line > 0 ? '+' : '';
      betDescription = `${team?.abbreviation || '???'} ${spreadSign}${bet.spread_line}`;
    } else if (bet.bet_type === 'over') {
      betDescription = `Over ${bet.total_line}`;
    } else if (bet.bet_type === 'under') {
      betDescription = `Under ${bet.total_line}`;
    }

    const profit = bet.status === 'won'
      ? parseFloat(bet.actual_payout) - parseFloat(bet.amount)
      : bet.status === 'lost'
        ? -parseFloat(bet.amount)
        : 0;

    return (
      <TouchableOpacity
        style={[styles.betCard, { borderLeftColor: getStatusColor(bet.status) }]}
        onPress={() => navigation.navigate('BetDetail', { betId: bet.id })}
        activeOpacity={0.7}
      >
        <View style={styles.betHeader}>
          <Text style={styles.matchupText}>
            {awayTeam?.abbreviation || '???'} @ {homeTeam?.abbreviation || '???'}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(bet.status) }]}>
            <Text style={styles.statusText}>{bet.status.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.betDetails}>
          <Text style={styles.betDescription}>{betDescription}</Text>
          <Text style={styles.betOdds}>
            {bet.odds > 0 ? '+' : ''}{bet.odds}
          </Text>
        </View>

        <View style={styles.betFooter}>
          <Text style={styles.betAmount}>Wager: ${parseFloat(bet.amount).toFixed(2)}</Text>
          {bet.status !== 'pending' && (
            <Text style={[
              styles.betProfit,
              { color: profit >= 0 ? '#16c172' : '#ff4444' }
            ]}>
              {profit >= 0 ? '+$' : '-$'}{Math.abs(profit).toFixed(2)}
            </Text>
          )}
          {bet.status === 'pending' && (
            <Text style={styles.betPotential}>
              To Win: ${(parseFloat(bet.potential_payout) - parseFloat(bet.amount)).toFixed(2)}
            </Text>
          )}
        </View>

        {game.game_date && (
          <Text style={styles.betDate}>
            {(() => {
              const [year, month, day] = game.game_date.split('-');
              const localDate = new Date(year, month - 1, day);
              return localDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              });
            })()}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#16c172" />
        <Text style={styles.loadingText}>Loading bets...</Text>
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

  const filteredBets = getFilteredBets();

  return (
    <View style={styles.container}>
      {/* Performance Metrics */}
      <View style={styles.metricsSection}>
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>ROI</Text>
            <Text style={[
              styles.metricValue,
              { color: metrics.roi >= 0 ? '#16c172' : '#ff4444' }
            ]}>
              {metrics.roi >= 0 ? '+' : ''}{metrics.roi.toFixed(1)}%
            </Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Profit/Loss</Text>
            <Text style={[
              styles.metricValue,
              { color: metrics.totalProfit >= 0 ? '#16c172' : '#ff4444' }
            ]}>
              {metrics.totalProfit >= 0 ? '+$' : '-$'}{Math.abs(metrics.totalProfit).toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Win Rate</Text>
            <Text style={styles.metricValue}>{metrics.winRate.toFixed(1)}%</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Record</Text>
            <Text style={styles.metricValue}>
              {metrics.wins}-{metrics.losses}
              {metrics.pending > 0 && <Text style={styles.pendingText}> ({metrics.pending})</Text>}
            </Text>
          </View>
        </View>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterSection}>
        <TouchableOpacity
          style={[styles.filterButton, filterStatus === 'all' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('all')}
        >
          <Text style={[styles.filterText, filterStatus === 'all' && styles.filterTextActive]}>
            All ({bets.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filterStatus === 'pending' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('pending')}
        >
          <Text style={[styles.filterText, filterStatus === 'pending' && styles.filterTextActive]}>
            Pending ({metrics.pending})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filterStatus === 'won' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('won')}
        >
          <Text style={[styles.filterText, filterStatus === 'won' && styles.filterTextActive]}>
            Won ({metrics.wins})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filterStatus === 'lost' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('lost')}
        >
          <Text style={[styles.filterText, filterStatus === 'lost' && styles.filterTextActive]}>
            Lost ({metrics.losses})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Bets List */}
      {filteredBets.length > 0 ? (
        <FlatList
          data={filteredBets}
          renderItem={renderBetCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#16c172"
              colors={['#16c172']}
            />
          }
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No bets found</Text>
          <Text style={styles.emptyHint}>Tap the + button to log your first bet!</Text>
        </View>
      )}

      {/* Floating Add Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddBet')}
        activeOpacity={0.8}
      >
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>
    </View>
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
  metricsSection: {
    padding: 15,
    backgroundColor: '#1a1a2e',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#16213e',
    padding: 15,
    borderRadius: 12,
    marginHorizontal: 5,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#16c172',
  },
  metricLabel: {
    fontSize: 12,
    color: '#a0a0a0',
    marginBottom: 5,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  pendingText: {
    fontSize: 14,
    color: '#ffaa00',
  },
  filterSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#1a1a2e',
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#16213e',
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  filterButtonActive: {
    backgroundColor: '#16c172',
    borderColor: '#16c172',
  },
  filterText: {
    color: '#a0a0a0',
    fontSize: 12,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#ffffff',
  },
  listContainer: {
    paddingBottom: 100,
  },
  betCard: {
    backgroundColor: '#16213e',
    marginHorizontal: 15,
    marginVertical: 8,
    padding: 15,
    borderRadius: 12,
    borderLeftWidth: 4,
  },
  betHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  matchupText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  betDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  betDescription: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '600',
  },
  betOdds: {
    fontSize: 14,
    color: '#a0a0a0',
    fontWeight: '600',
  },
  betFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  betAmount: {
    fontSize: 13,
    color: '#a0a0a0',
  },
  betProfit: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  betPotential: {
    fontSize: 13,
    color: '#ffaa00',
  },
  betDate: {
    fontSize: 11,
    color: '#808080',
    marginTop: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#a0a0a0',
    marginBottom: 10,
  },
  emptyHint: {
    fontSize: 14,
    color: '#808080',
    textAlign: 'center',
  },
  addButton: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#16c172',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  addButtonText: {
    fontSize: 32,
    color: '#ffffff',
    fontWeight: 'bold',
    marginTop: -2,
  },
});
