import { StyleSheet, Text, View, ScrollView, ActivityIndicator } from 'react-native';
import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';

export default function TeamDetailScreen({ route }) {
  const { teamId } = route.params;
  const [team, setTeam] = useState(null);
  const [teamStats, setTeamStats] = useState(null);
  const [recentGames, setRecentGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTeamDetails();
  }, [teamId]);

  async function fetchTeamDetails() {
    try {
      // Fetch team info
      const { data: teamData, error: teamError } = await supabase
        .from('teams')
        .select('*')
        .eq('team_id', teamId)
        .single();

      if (teamError) throw teamError;
      setTeam(teamData);

      // Fetch team stats for current season (2025)
      const { data: statsData, error: statsError } = await supabase
        .from('team_stats')
        .select('*')
        .eq('team_id', teamId)
        .eq('season', 2025)
        .single();

      // Don't throw error if stats not found, just set to null
      if (!statsError) {
        setTeamStats(statsData);
      }

      // Fetch recent games for this team (as home or away)
      const { data: gamesData, error: gamesError } = await supabase
        .from('games')
        .select('*')
        .or(`home_team_id.eq.${teamId},away_team_id.eq.${teamId}`)
        .order('game_date', { ascending: false })
        .limit(5);

      if (gamesError) throw gamesError;
      setRecentGames(gamesData || []);

      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#16c172" />
        <Text style={styles.loadingText}>Loading team details...</Text>
      </View>
    );
  }

  if (error || !team) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error loading team</Text>
        <Text style={styles.errorHint}>{error || 'Team not found'}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Team Header */}
      <View style={styles.teamHeader}>
        <Text style={styles.teamAbbr}>{team.abbreviation}</Text>
        <Text style={styles.teamName}>{team.name}</Text>
        <Text style={styles.teamCity}>{team.city}</Text>
      </View>

      {/* Team Info */}
      <View style={styles.infoSection}>
        <Text style={styles.sectionTitle}>Team Information</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Conference:</Text>
          <Text style={styles.infoValue}>{team.conference}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Division:</Text>
          <Text style={styles.infoValue}>{team.division}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>City:</Text>
          <Text style={styles.infoValue}>{team.city}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Team ID:</Text>
          <Text style={styles.infoValue}>{team.team_id}</Text>
        </View>
      </View>

      {/* Recent Games */}
      <View style={styles.gamesSection}>
        <Text style={styles.sectionTitle}>
          Recent Games ({recentGames.length})
        </Text>

        {recentGames.length > 0 ? (
          recentGames.map((game, index) => (
            <View key={game.game_id} style={styles.gameRow}>
              <Text style={styles.gameDate}>
                {(() => {
                  // Parse date as local date to avoid timezone issues
                  const [year, month, day] = game.game_date.split('-');
                  const localDate = new Date(year, month - 1, day);
                  return localDate.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric'
                  });
                })()}
              </Text>
              <Text style={styles.gameInfo}>
                {game.home_team_id === teamId ? 'vs' : '@'} Team
              </Text>
              <View style={styles.gameStatusBadge}>
                <Text style={styles.gameStatus}>{game.status.toUpperCase()}</Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.noGamesText}>No recent games found</Text>
        )}
      </View>

      {/* Season Stats */}
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>2024-25 Season Stats</Text>

        {teamStats ? (
          <>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Record</Text>
              <Text style={styles.statValue}>
                {teamStats.wins}-{teamStats.losses}
              </Text>
            </View>

            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Games Played</Text>
              <Text style={styles.statValue}>{teamStats.games_played}</Text>
            </View>

            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Win Percentage</Text>
              <Text style={styles.statValue}>
                {((teamStats.wins / teamStats.games_played) * 100).toFixed(1)}%
              </Text>
            </View>

            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Offensive Rating</Text>
              <Text style={[styles.statValue, styles.statHighlight]}>
                {teamStats.offensive_rating?.toFixed(1) || '--'}
              </Text>
            </View>

            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Defensive Rating</Text>
              <Text style={[styles.statValue, styles.statHighlight]}>
                {teamStats.defensive_rating?.toFixed(1) || '--'}
              </Text>
            </View>

            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Pace</Text>
              <Text style={styles.statValue}>
                {teamStats.pace?.toFixed(1) || '--'}
              </Text>
            </View>

            <View style={styles.statRow}>
              <Text style={styles.statLabel}>True Shooting %</Text>
              <Text style={styles.statValue}>
                {teamStats.true_shooting_pct
                  ? (teamStats.true_shooting_pct * 100).toFixed(1) + '%'
                  : '--'}
              </Text>
            </View>
          </>
        ) : (
          <Text style={styles.noStatsText}>
            No statistics available for this season
          </Text>
        )}
      </View>

      {/* Coming Soon */}
      <View style={styles.comingSoonSection}>
        <Text style={styles.comingSoonTitle}>Coming Soon</Text>
        <Text style={styles.comingSoonItem}>• Player Roster</Text>
        <Text style={styles.comingSoonItem}>• Team Schedule</Text>
        <Text style={styles.comingSoonItem}>• Head-to-Head Records</Text>
        <Text style={styles.comingSoonItem}>• Betting Odds & Lines</Text>
        <Text style={styles.comingSoonItem}>• Game Predictions</Text>
        <Text style={styles.comingSoonItem}>• Advanced Analytics</Text>
      </View>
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
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  errorHint: {
    color: '#a0a0a0',
    fontSize: 14,
  },
  teamHeader: {
    backgroundColor: '#16213e',
    padding: 30,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: '#16c172',
  },
  teamAbbr: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#16c172',
    marginBottom: 10,
  },
  teamName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  teamCity: {
    fontSize: 16,
    color: '#a0a0a0',
  },
  infoSection: {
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
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  infoLabel: {
    fontSize: 14,
    color: '#808080',
  },
  infoValue: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '600',
  },
  gamesSection: {
    backgroundColor: '#16213e',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#16c172',
  },
  gameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  gameDate: {
    fontSize: 13,
    color: '#a0a0a0',
    width: 60,
  },
  gameInfo: {
    fontSize: 14,
    color: '#ffffff',
    flex: 1,
  },
  gameStatusBadge: {
    backgroundColor: '#2a2a3e',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  gameStatus: {
    fontSize: 10,
    color: '#16c172',
    fontWeight: 'bold',
  },
  noGamesText: {
    fontSize: 14,
    color: '#808080',
    fontStyle: 'italic',
  },
  statsSection: {
    backgroundColor: '#16213e',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#16c172',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  statLabel: {
    fontSize: 14,
    color: '#a0a0a0',
  },
  statValue: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '600',
  },
  statHighlight: {
    color: '#16c172',
  },
  noStatsText: {
    fontSize: 14,
    color: '#808080',
    fontStyle: 'italic',
  },
  comingSoonSection: {
    backgroundColor: '#16213e',
    margin: 15,
    marginTop: 0,
    marginBottom: 30,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ffaa00',
  },
  comingSoonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffaa00',
    marginBottom: 12,
  },
  comingSoonItem: {
    fontSize: 14,
    color: '#a0a0a0',
    marginBottom: 6,
  },
});
