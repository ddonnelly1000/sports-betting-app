import { StyleSheet, Text, View, ActivityIndicator, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';

export default function GamesScreen({ navigation }) {
  const [games, setGames] = useState([]);
  const [teams, setTeams] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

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
      // Fetch all teams first
      const { data: teamsData, error: teamsError } = await supabase
        .from('teams')
        .select('*');

      if (teamsError) throw teamsError;

      // Create a map of team_id to team data
      const teamsMap = {};
      teamsData.forEach(team => {
        teamsMap[team.team_id] = team;
      });
      setTeams(teamsMap);

      // Fetch all games (debug mode - remove date filter)
      const { data: gamesData, error: gamesError } = await supabase
        .from('games')
        .select('*')
        .neq('game_id', 'TEST_GAME_001')  // Exclude test game
        .order('game_date', { ascending: false })
        .limit(20);

      if (gamesError) throw gamesError;

      setGames(gamesData);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  const renderGameCard = ({ item: game }) => {
    const homeTeam = teams[game.home_team_id];
    const awayTeam = teams[game.away_team_id];

    if (!homeTeam || !awayTeam) return null;

    return (
      <TouchableOpacity
        style={styles.gameCard}
        onPress={() => navigation.navigate('GameDetail', { gameId: game.game_id })}
        activeOpacity={0.7}
      >
        <View style={styles.gameHeader}>
          <Text style={styles.gameDate}>
            {(() => {
              // Parse date as local date to avoid timezone issues
              // game.game_date is in format 'YYYY-MM-DD'
              const [year, month, day] = game.game_date.split('-');
              const localDate = new Date(year, month - 1, day);
              return localDate.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              });
            })()}
          </Text>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>{game.status.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.matchup}>
          {/* Away Team */}
          <View style={styles.teamContainer}>
            <Text style={styles.teamAbbr}>{awayTeam.abbreviation}</Text>
            {game.away_score !== null && game.away_score !== undefined ? (
              <Text style={styles.teamScore}>{game.away_score}</Text>
            ) : null}
            <Text style={styles.teamName}>{awayTeam.name}</Text>
            <Text style={styles.teamRecord}>({awayTeam.conference})</Text>
          </View>

          <Text style={styles.vsText}>@</Text>

          {/* Home Team */}
          <View style={styles.teamContainer}>
            <Text style={styles.teamAbbr}>{homeTeam.abbreviation}</Text>
            {game.home_score !== null && game.home_score !== undefined ? (
              <Text style={styles.teamScore}>{game.home_score}</Text>
            ) : null}
            <Text style={styles.teamName}>{homeTeam.name}</Text>
            <Text style={styles.teamRecord}>({homeTeam.conference})</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#16c172" />
        <Text style={styles.loadingText}>Loading games...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
        <Text style={styles.errorHint}>
          Check your connection and try again.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          {games.length > 0 ? `${games.length} Recent Games` : 'No Games Found'}
        </Text>
      </View>
      {games.length > 0 ? (
        <FlatList
          data={games}
          renderItem={renderGameCard}
          keyExtractor={(item) => item.game_id}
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
          <Text style={styles.emptyText}>No games found</Text>
          <Text style={styles.emptyHint}>Check back later!</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  statsBar: {
    backgroundColor: '#16213e',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  statsText: {
    color: '#16c172',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    padding: 15,
  },
  gameCard: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#16c172',
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  gameDate: {
    fontSize: 12,
    color: '#a0a0a0',
    fontWeight: '600',
  },
  statusBadge: {
    backgroundColor: '#2a2a3e',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    color: '#16c172',
    fontWeight: 'bold',
  },
  matchup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  teamContainer: {
    flex: 1,
    alignItems: 'center',
  },
  teamAbbr: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  teamScore: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#16c172',
    marginBottom: 4,
  },
  teamName: {
    fontSize: 12,
    color: '#a0a0a0',
    textAlign: 'center',
    marginBottom: 2,
  },
  teamRecord: {
    fontSize: 10,
    color: '#808080',
    fontStyle: 'italic',
  },
  vsText: {
    fontSize: 18,
    color: '#16c172',
    fontWeight: 'bold',
    marginHorizontal: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
  },
  loadingText: {
    color: '#ffffff',
    marginTop: 10,
    fontSize: 14,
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
    fontWeight: 'bold',
    marginBottom: 10,
  },
  errorHint: {
    color: '#a0a0a0',
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#ffffff',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyHint: {
    fontSize: 14,
    color: '#a0a0a0',
    textAlign: 'center',
  },
});
