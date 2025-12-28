import { StyleSheet, Text, View, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../services/supabase';

export default function GameDetailScreen({ route, navigation }) {
  const { gameId } = route.params;
  const [game, setGame] = useState(null);
  const [homeTeam, setHomeTeam] = useState(null);
  const [awayTeam, setAwayTeam] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [odds, setOdds] = useState([]);
  const [evData, setEvData] = useState([]);
  const [showAllOdds, setShowAllOdds] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchGameDetails();
  }, [gameId]);

  async function fetchGameDetails() {
    try {
      // Fetch the specific game
      const { data: gameData, error: gameError } = await supabase
        .from('games')
        .select('*')
        .eq('game_id', gameId)
        .single();

      if (gameError) throw gameError;

      setGame(gameData);

      // Fetch home team
      const { data: homeTeamData, error: homeError } = await supabase
        .from('teams')
        .select('*')
        .eq('team_id', gameData.home_team_id)
        .single();

      if (homeError) throw homeError;
      setHomeTeam(homeTeamData);

      // Fetch away team
      const { data: awayTeamData, error: awayError } = await supabase
        .from('teams')
        .select('*')
        .eq('team_id', gameData.away_team_id)
        .single();

      if (awayError) throw awayError;
      setAwayTeam(awayTeamData);

      // Fetch prediction (if available)
      const { data: predictionData } = await supabase
        .from('predictions')
        .select('*')
        .eq('game_id', gameId)
        .eq('model_type', 'statistical_v1')
        .single();

      // Don't throw error if prediction not found, just set to null
      if (predictionData) {
        setPrediction(predictionData);
      }

      // Fetch odds (if available)
      const { data: oddsData } = await supabase
        .from('odds')
        .select('*')
        .eq('game_id', gameId);

      if (oddsData && oddsData.length > 0) {
        setOdds(oddsData);
      }

      // Fetch expected value data (if available)
      const { data: evDataResult } = await supabase
        .from('expected_value')
        .select('*')
        .eq('game_id', gameId)
        .order('best_bet_ev', { ascending: false });

      if (evDataResult && evDataResult.length > 0) {
        setEvData(evDataResult);
      }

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
        <Text style={styles.loadingText}>Loading game details...</Text>
      </View>
    );
  }

  if (error || !game || !homeTeam || !awayTeam) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error loading game</Text>
        <Text style={styles.errorHint}>{error || 'Game not found'}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Game Header */}
      <View style={styles.gameHeader}>
        <Text style={styles.dateText}>
          {(() => {
            // Parse date as local date to avoid timezone issues
            const [year, month, day] = game.game_date.split('-');
            const localDate = new Date(year, month - 1, day);
            return localDate.toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            });
          })()}
        </Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{game.status.toUpperCase()}</Text>
        </View>
      </View>

      {/* Matchup */}
      <View style={styles.matchupSection}>
        {/* Away Team */}
        <View style={styles.teamSection}>
          <Text style={styles.teamLabel}>AWAY</Text>
          <View style={styles.teamCard}>
            <Text style={styles.teamAbbr}>{awayTeam.abbreviation}</Text>
            <Text style={styles.teamName}>{awayTeam.name}</Text>
            <Text style={styles.teamCity}>{awayTeam.city}</Text>
          </View>
        </View>

        {/* VS Divider */}
        <View style={styles.vsContainer}>
          <Text style={styles.vsText}>@</Text>
        </View>

        {/* Home Team */}
        <View style={styles.teamSection}>
          <Text style={styles.teamLabel}>HOME</Text>
          <View style={styles.teamCard}>
            <Text style={styles.teamAbbr}>{homeTeam.abbreviation}</Text>
            <Text style={styles.teamName}>{homeTeam.name}</Text>
            <Text style={styles.teamCity}>{homeTeam.city}</Text>
          </View>
        </View>
      </View>

      {/* Team Comparison */}
      <View style={styles.comparisonSection}>
        <Text style={styles.sectionTitle}>Team Comparison</Text>

        <View style={styles.comparisonRow}>
          <Text style={styles.comparisonLabel}>Conference</Text>
          <View style={styles.comparisonValues}>
            <Text style={styles.comparisonValueAway}>{awayTeam.conference}</Text>
            <Text style={styles.comparisonValueHome}>{homeTeam.conference}</Text>
          </View>
        </View>

        <View style={styles.comparisonRow}>
          <Text style={styles.comparisonLabel}>Division</Text>
          <View style={styles.comparisonValues}>
            <Text style={styles.comparisonValueAway}>{awayTeam.division}</Text>
            <Text style={styles.comparisonValueHome}>{homeTeam.division}</Text>
          </View>
        </View>
      </View>

      {/* Game Info */}
      <View style={styles.infoSection}>
        <Text style={styles.sectionTitle}>Game Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Season:</Text>
          <Text style={styles.infoValue}>{game.season}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Game ID:</Text>
          <Text style={styles.infoValue}>{game.game_id}</Text>
        </View>
        {game.home_score && game.away_score && (
          <View style={styles.scoreSection}>
            <Text style={styles.sectionTitle}>Final Score</Text>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreTeam}>{awayTeam.abbreviation}</Text>
              <Text style={styles.scoreValue}>{game.away_score}</Text>
            </View>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreTeam}>{homeTeam.abbreviation}</Text>
              <Text style={styles.scoreValue}>{game.home_score}</Text>
            </View>
          </View>
        )}
      </View>

      {/* Prediction Section */}
      {prediction && (
        <View style={styles.predictionSection}>
          <Text style={styles.sectionTitle}>Game Prediction</Text>
          <Text style={styles.predictionSubtitle}>Statistical Model v1</Text>

          {/* Predicted Score */}
          <View style={styles.predictedScoreContainer}>
            <View style={styles.predictedScoreRow}>
              <Text style={styles.predictedTeam}>{awayTeam.abbreviation}</Text>
              <Text style={styles.predictedScore}>
                {prediction.predicted_away_score?.toFixed(1) || '--'}
              </Text>
            </View>
            <View style={styles.predictedScoreRow}>
              <Text style={styles.predictedTeam}>{homeTeam.abbreviation}</Text>
              <Text style={styles.predictedScore}>
                {prediction.predicted_home_score?.toFixed(1) || '--'}
              </Text>
            </View>
          </View>

          {/* Win Probability */}
          <View style={styles.winProbabilityContainer}>
            <Text style={styles.winProbLabel}>Win Probability</Text>
            <View style={styles.winProbBar}>
              <View
                style={[
                  styles.winProbFill,
                  { width: `${(prediction.win_probability_home * 100).toFixed(0)}%` }
                ]}
              />
            </View>
            <View style={styles.winProbValues}>
              <Text style={styles.winProbAway}>
                {((1 - prediction.win_probability_home) * 100).toFixed(1)}%
              </Text>
              <Text style={styles.winProbHome}>
                {(prediction.win_probability_home * 100).toFixed(1)}%
              </Text>
            </View>
          </View>

          {/* Additional Stats */}
          <View style={styles.predictionStatsRow}>
            <View style={styles.predictionStat}>
              <Text style={styles.predictionStatLabel}>Predicted Spread</Text>
              <Text style={styles.predictionStatValue}>
                {prediction.predicted_spread > 0
                  ? `${homeTeam.abbreviation} -${prediction.predicted_spread?.toFixed(1)}`
                  : `${awayTeam.abbreviation} -${Math.abs(prediction.predicted_spread)?.toFixed(1)}`
                }
              </Text>
            </View>
            <View style={styles.predictionStat}>
              <Text style={styles.predictionStatLabel}>Predicted Total</Text>
              <Text style={styles.predictionStatValue}>
                {prediction.predicted_total?.toFixed(1) || '--'}
              </Text>
            </View>
          </View>

          <Text style={styles.predictionDisclaimer}>
            Predictions are based on team statistics and may not account for injuries,
            recent form, or other factors. For entertainment purposes only.
          </Text>
        </View>
      )}

      {/* Expected Value Section */}
      {evData.length > 0 && (
        <View style={styles.evSection}>
          <Text style={styles.sectionTitle}>Expected Value Analysis</Text>
          <Text style={styles.evSubtitle}>
            Best value bets based on our prediction model
          </Text>

          {/* Show top 3 value bets */}
          {evData.slice(0, 3).map((ev, index) => {
            const getBetDescription = () => {
              switch (ev.best_bet_type) {
                case 'ml_home':
                  return `${homeTeam.abbreviation} Moneyline`;
                case 'ml_away':
                  return `${awayTeam.abbreviation} Moneyline`;
                case 'spread_home':
                  return `${homeTeam.abbreviation} Spread`;
                case 'over':
                  return 'Over';
                case 'under':
                  return 'Under';
                default:
                  return 'Unknown';
              }
            };

            const isPositiveEV = ev.best_bet_ev > 0;

            return (
              <View key={index} style={styles.evCard}>
                <View style={styles.evHeader}>
                  <Text style={styles.evSportsbook}>{ev.sportsbook}</Text>
                  <View style={[
                    styles.evBadge,
                    { backgroundColor: isPositiveEV ? '#16c172' : '#ff4444' }
                  ]}>
                    <Text style={styles.evBadgeText}>
                      {isPositiveEV ? '+' : ''}{ev.best_bet_ev?.toFixed(2)}% EV
                    </Text>
                  </View>
                </View>

                <Text style={styles.evBetType}>
                  {getBetDescription()}
                </Text>

                {/* Show all EV values for this book */}
                <View style={styles.evDetailsGrid}>
                  {ev.ml_home_ev !== null && (
                    <View style={styles.evDetailItem}>
                      <Text style={styles.evDetailLabel}>{homeTeam.abbreviation} ML</Text>
                      <Text style={[
                        styles.evDetailValue,
                        { color: ev.ml_home_ev > 0 ? '#16c172' : '#ff4444' }
                      ]}>
                        {ev.ml_home_ev > 0 ? '+' : ''}{ev.ml_home_ev?.toFixed(1)}%
                      </Text>
                    </View>
                  )}
                  {ev.ml_away_ev !== null && (
                    <View style={styles.evDetailItem}>
                      <Text style={styles.evDetailLabel}>{awayTeam.abbreviation} ML</Text>
                      <Text style={[
                        styles.evDetailValue,
                        { color: ev.ml_away_ev > 0 ? '#16c172' : '#ff4444' }
                      ]}>
                        {ev.ml_away_ev > 0 ? '+' : ''}{ev.ml_away_ev?.toFixed(1)}%
                      </Text>
                    </View>
                  )}
                  {ev.spread_home_ev !== null && (
                    <View style={styles.evDetailItem}>
                      <Text style={styles.evDetailLabel}>Spread</Text>
                      <Text style={[
                        styles.evDetailValue,
                        { color: ev.spread_home_ev > 0 ? '#16c172' : '#ff4444' }
                      ]}>
                        {ev.spread_home_ev > 0 ? '+' : ''}{ev.spread_home_ev?.toFixed(1)}%
                      </Text>
                    </View>
                  )}
                  {ev.total_over_ev !== null && (
                    <View style={styles.evDetailItem}>
                      <Text style={styles.evDetailLabel}>Over</Text>
                      <Text style={[
                        styles.evDetailValue,
                        { color: ev.total_over_ev > 0 ? '#16c172' : '#ff4444' }
                      ]}>
                        {ev.total_over_ev > 0 ? '+' : ''}{ev.total_over_ev?.toFixed(1)}%
                      </Text>
                    </View>
                  )}
                  {ev.total_under_ev !== null && (
                    <View style={styles.evDetailItem}>
                      <Text style={styles.evDetailLabel}>Under</Text>
                      <Text style={[
                        styles.evDetailValue,
                        { color: ev.total_under_ev > 0 ? '#16c172' : '#ff4444' }
                      ]}>
                        {ev.total_under_ev > 0 ? '+' : ''}{ev.total_under_ev?.toFixed(1)}%
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}

          <Text style={styles.evDisclaimer}>
            EV (Expected Value) shows the theoretical profit per $100 wagered based on
            our prediction model. Positive EV suggests value, negative EV suggests poor value.
            For entertainment purposes only.
          </Text>
        </View>
      )}

      {/* Quick Bet Buttons */}
      {odds.length > 0 && (
        <View style={styles.quickBetSection}>
          <Text style={styles.quickBetTitle}>Quick Bet</Text>
          <Text style={styles.quickBetSubtitle}>Tap to log a bet with pre-filled odds</Text>

          {/* Spread Bets */}
          {odds[0].spread_home !== null && (
            <View style={styles.quickBetRow}>
              <Text style={styles.quickBetLabel}>Spread</Text>
              <View style={styles.quickBetButtons}>
                <TouchableOpacity
                  style={styles.quickBetButton}
                  onPress={() => navigation.navigate('Bets', {
                    screen: 'AddBet',
                    params: {
                      gameId: game.game_id,
                      betType: 'spread',
                      teamId: awayTeam.team_id,
                      odds: odds[0].spread_odds_away || -110,
                      spreadLine: -odds[0].spread_home,
                      sportsbook: odds[0].sportsbook
                    }
                  })}
                  activeOpacity={0.7}
                >
                  <Text style={styles.quickBetTeam}>{awayTeam.abbreviation}</Text>
                  <Text style={styles.quickBetOdds}>
                    {-odds[0].spread_home > 0 ? '+' : ''}{-odds[0].spread_home}
                  </Text>
                  <Text style={styles.quickBetOddsValue}>
                    ({odds[0].spread_odds_away || -110})
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.quickBetButton}
                  onPress={() => navigation.navigate('Bets', {
                    screen: 'AddBet',
                    params: {
                      gameId: game.game_id,
                      betType: 'spread',
                      teamId: homeTeam.team_id,
                      odds: odds[0].spread_odds_home || -110,
                      spreadLine: odds[0].spread_home,
                      sportsbook: odds[0].sportsbook
                    }
                  })}
                  activeOpacity={0.7}
                >
                  <Text style={styles.quickBetTeam}>{homeTeam.abbreviation}</Text>
                  <Text style={styles.quickBetOdds}>
                    {odds[0].spread_home > 0 ? '+' : ''}{odds[0].spread_home}
                  </Text>
                  <Text style={styles.quickBetOddsValue}>
                    ({odds[0].spread_odds_home || -110})
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Total Bets */}
          {odds[0].total !== null && (
            <View style={styles.quickBetRow}>
              <Text style={styles.quickBetLabel}>Total</Text>
              <View style={styles.quickBetButtons}>
                <TouchableOpacity
                  style={styles.quickBetButton}
                  onPress={() => navigation.navigate('Bets', {
                    screen: 'AddBet',
                    params: {
                      gameId: game.game_id,
                      betType: 'over',
                      totalLine: odds[0].total,
                      odds: odds[0].total_over_odds || -110,
                      sportsbook: odds[0].sportsbook
                    }
                  })}
                  activeOpacity={0.7}
                >
                  <Text style={styles.quickBetTeam}>Over</Text>
                  <Text style={styles.quickBetOdds}>{odds[0].total}</Text>
                  <Text style={styles.quickBetOddsValue}>
                    ({odds[0].total_over_odds || -110})
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.quickBetButton}
                  onPress={() => navigation.navigate('Bets', {
                    screen: 'AddBet',
                    params: {
                      gameId: game.game_id,
                      betType: 'under',
                      totalLine: odds[0].total,
                      odds: odds[0].total_under_odds || -110,
                      sportsbook: odds[0].sportsbook
                    }
                  })}
                  activeOpacity={0.7}
                >
                  <Text style={styles.quickBetTeam}>Under</Text>
                  <Text style={styles.quickBetOdds}>{odds[0].total}</Text>
                  <Text style={styles.quickBetOddsValue}>
                    ({odds[0].total_under_odds || -110})
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Moneyline Bets */}
          {odds[0].moneyline_home !== null && (
            <View style={styles.quickBetRow}>
              <Text style={styles.quickBetLabel}>Moneyline</Text>
              <View style={styles.quickBetButtons}>
                <TouchableOpacity
                  style={styles.quickBetButton}
                  onPress={() => navigation.navigate('Bets', {
                    screen: 'AddBet',
                    params: {
                      gameId: game.game_id,
                      betType: 'moneyline',
                      teamId: awayTeam.team_id,
                      odds: odds[0].moneyline_away,
                      sportsbook: odds[0].sportsbook
                    }
                  })}
                  activeOpacity={0.7}
                >
                  <Text style={styles.quickBetTeam}>{awayTeam.abbreviation}</Text>
                  <Text style={styles.quickBetOdds}>
                    {odds[0].moneyline_away > 0 ? '+' : ''}{odds[0].moneyline_away}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.quickBetButton}
                  onPress={() => navigation.navigate('Bets', {
                    screen: 'AddBet',
                    params: {
                      gameId: game.game_id,
                      betType: 'moneyline',
                      teamId: homeTeam.team_id,
                      odds: odds[0].moneyline_home,
                      sportsbook: odds[0].sportsbook
                    }
                  })}
                  activeOpacity={0.7}
                >
                  <Text style={styles.quickBetTeam}>{homeTeam.abbreviation}</Text>
                  <Text style={styles.quickBetOdds}>
                    {odds[0].moneyline_home > 0 ? '+' : ''}{odds[0].moneyline_home}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <Text style={styles.quickBetNote}>
            Using odds from {odds[0].sportsbook}
          </Text>
        </View>
      )}

      {/* Betting Odds Section */}
      {odds.length > 0 && (
        <View style={styles.oddsSection}>
          <Text style={styles.sectionTitle}>Betting Odds</Text>
          <Text style={styles.oddsSubtitle}>{odds.length} Sportsbooks</Text>

          {(showAllOdds ? odds : odds.slice(0, 5)).map((book, index) => (
            <View key={index} style={styles.oddsBookCard}>
              <Text style={styles.bookName}>{book.sportsbook}</Text>

              <View style={styles.oddsRow}>
                <View style={styles.oddsColumn}>
                  <Text style={styles.oddsLabel}>Spread</Text>
                  <Text style={styles.oddsValue}>
                    {book.spread_home !== null
                      ? `${homeTeam.abbreviation} ${book.spread_home > 0 ? '+' : ''}${book.spread_home}`
                      : '--'}
                  </Text>
                </View>

                <View style={styles.oddsColumn}>
                  <Text style={styles.oddsLabel}>Total</Text>
                  <Text style={styles.oddsValue}>
                    {book.total !== null ? `O/U ${book.total}` : '--'}
                  </Text>
                </View>

                <View style={styles.oddsColumn}>
                  <Text style={styles.oddsLabel}>Moneyline</Text>
                  <Text style={styles.oddsValue}>
                    {book.moneyline_home !== null
                      ? book.moneyline_home > 0
                        ? `+${book.moneyline_home}`
                        : book.moneyline_home
                      : '--'}
                  </Text>
                </View>
              </View>
            </View>
          ))}

          {odds.length > 5 && (
            <TouchableOpacity
              style={styles.showMoreButton}
              onPress={() => setShowAllOdds(!showAllOdds)}
            >
              <Text style={styles.showMoreText}>
                {showAllOdds
                  ? 'Show Less'
                  : `Show ${odds.length - 5} More Sportsbooks`}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Coming Soon Section */}
      <View style={styles.comingSoonSection}>
        <Text style={styles.comingSoonTitle}>Coming Soon</Text>
        <Text style={styles.comingSoonItem}>• Expected Value Analysis</Text>
        <Text style={styles.comingSoonItem}>• Head-to-Head Stats</Text>
        <Text style={styles.comingSoonItem}>• Player Injuries & News</Text>
        <Text style={styles.comingSoonItem}>• Recent Form Trends</Text>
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
  gameHeader: {
    backgroundColor: '#16213e',
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#16c172',
  },
  dateText: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '600',
    marginBottom: 10,
  },
  statusBadge: {
    backgroundColor: '#16c172',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: '#1a1a2e',
    fontWeight: 'bold',
  },
  matchupSection: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#16213e',
    marginTop: 2,
  },
  teamSection: {
    flex: 1,
    alignItems: 'center',
  },
  teamLabel: {
    fontSize: 11,
    color: '#808080',
    fontWeight: 'bold',
    marginBottom: 10,
    letterSpacing: 1,
  },
  teamCard: {
    alignItems: 'center',
  },
  teamAbbr: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  teamName: {
    fontSize: 14,
    color: '#a0a0a0',
    marginBottom: 4,
    textAlign: 'center',
  },
  teamCity: {
    fontSize: 12,
    color: '#808080',
  },
  vsContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  vsText: {
    fontSize: 24,
    color: '#16c172',
    fontWeight: 'bold',
  },
  comparisonSection: {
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
  comparisonRow: {
    marginBottom: 12,
  },
  comparisonLabel: {
    fontSize: 12,
    color: '#808080',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  comparisonValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  comparisonValueAway: {
    fontSize: 16,
    color: '#a0a0a0',
    flex: 1,
  },
  comparisonValueHome: {
    fontSize: 16,
    color: '#a0a0a0',
    flex: 1,
    textAlign: 'right',
  },
  infoSection: {
    backgroundColor: '#16213e',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#16c172',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 14,
    color: '#808080',
  },
  infoValue: {
    fontSize: 14,
    color: '#a0a0a0',
  },
  scoreSection: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#2a2a3e',
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  scoreTeam: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '600',
  },
  scoreValue: {
    fontSize: 20,
    color: '#16c172',
    fontWeight: 'bold',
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
  predictionSection: {
    backgroundColor: '#16213e',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#16c172',
  },
  predictionSubtitle: {
    fontSize: 12,
    color: '#808080',
    marginTop: -10,
    marginBottom: 15,
  },
  predictedScoreContainer: {
    marginBottom: 20,
  },
  predictedScoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  predictedTeam: {
    fontSize: 18,
    color: '#ffffff',
    fontWeight: '600',
  },
  predictedScore: {
    fontSize: 24,
    color: '#16c172',
    fontWeight: 'bold',
  },
  winProbabilityContainer: {
    marginBottom: 20,
  },
  winProbLabel: {
    fontSize: 14,
    color: '#a0a0a0',
    marginBottom: 8,
  },
  winProbBar: {
    height: 30,
    backgroundColor: '#2a2a3e',
    borderRadius: 15,
    overflow: 'hidden',
    marginBottom: 8,
  },
  winProbFill: {
    height: '100%',
    backgroundColor: '#16c172',
  },
  winProbValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  winProbAway: {
    fontSize: 16,
    color: '#a0a0a0',
    fontWeight: '600',
  },
  winProbHome: {
    fontSize: 16,
    color: '#16c172',
    fontWeight: '600',
  },
  predictionStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  predictionStat: {
    flex: 1,
    alignItems: 'center',
  },
  predictionStatLabel: {
    fontSize: 12,
    color: '#808080',
    marginBottom: 6,
  },
  predictionStatValue: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '600',
  },
  predictionDisclaimer: {
    fontSize: 11,
    color: '#808080',
    fontStyle: 'italic',
    marginTop: 10,
    lineHeight: 16,
  },
  oddsSection: {
    backgroundColor: '#16213e',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ffaa00',
  },
  oddsSubtitle: {
    fontSize: 12,
    color: '#808080',
    marginTop: -10,
    marginBottom: 15,
  },
  oddsBookCard: {
    backgroundColor: '#1a1a2e',
    padding: 15,
    borderRadius: 8,
    marginBottom: 12,
  },
  bookName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ffaa00',
    marginBottom: 10,
  },
  oddsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  oddsColumn: {
    flex: 1,
    alignItems: 'center',
  },
  oddsLabel: {
    fontSize: 11,
    color: '#808080',
    marginBottom: 4,
  },
  oddsValue: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '600',
  },
  showMoreButton: {
    backgroundColor: '#2a2a3e',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  showMoreText: {
    fontSize: 14,
    color: '#16c172',
    fontWeight: '600',
  },
  // Expected Value Section Styles
  evSection: {
    backgroundColor: '#16213e',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ffaa00',
  },
  evSubtitle: {
    fontSize: 12,
    color: '#a0a0a0',
    marginBottom: 15,
    fontStyle: 'italic',
  },
  evCard: {
    backgroundColor: '#2a2a3e',
    padding: 15,
    borderRadius: 8,
    marginBottom: 12,
  },
  evHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  evSportsbook: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  evBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  evBadgeText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  evBetType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffaa00',
    marginBottom: 12,
  },
  evDetailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  evDetailItem: {
    backgroundColor: '#1a1a2e',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    minWidth: '30%',
  },
  evDetailLabel: {
    fontSize: 10,
    color: '#808080',
    marginBottom: 2,
  },
  evDetailValue: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  evDisclaimer: {
    fontSize: 11,
    color: '#808080',
    fontStyle: 'italic',
    marginTop: 10,
    lineHeight: 16,
  },
  quickBetSection: {
    backgroundColor: '#16213e',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#16c172',
  },
  quickBetTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 5,
  },
  quickBetSubtitle: {
    fontSize: 12,
    color: '#a0a0a0',
    marginBottom: 15,
  },
  quickBetRow: {
    marginBottom: 15,
  },
  quickBetLabel: {
    fontSize: 14,
    color: '#a0a0a0',
    marginBottom: 8,
    fontWeight: '600',
  },
  quickBetButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  quickBetButton: {
    flex: 1,
    backgroundColor: '#2a2a3e',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#16c172',
  },
  quickBetTeam: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  quickBetOdds: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#16c172',
    marginBottom: 2,
  },
  quickBetOddsValue: {
    fontSize: 11,
    color: '#a0a0a0',
  },
  quickBetNote: {
    fontSize: 11,
    color: '#808080',
    fontStyle: 'italic',
    marginTop: 5,
    textAlign: 'center',
  },
});
