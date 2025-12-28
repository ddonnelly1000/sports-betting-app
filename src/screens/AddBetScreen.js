import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { Picker } from '@react-native-picker/picker';
import { supabase } from '../services/supabase';

export default function AddBetScreen({ navigation, route }) {
  const [games, setGames] = useState([]);
  const [teams, setTeams] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [selectedGame, setSelectedGame] = useState('');
  const [betType, setBetType] = useState('moneyline');
  const [selectedTeam, setSelectedTeam] = useState('');
  const [amount, setAmount] = useState('');
  const [odds, setOdds] = useState('');
  const [spreadLine, setSpreadLine] = useState('');
  const [totalLine, setTotalLine] = useState('');
  const [sportsbook, setSportsbook] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    // Pre-fill from route params if available
    if (route.params?.gameId) {
      setSelectedGame(route.params.gameId);
    }

    if (route.params?.betType) {
      setBetType(route.params.betType);
    }

    if (route.params?.teamId) {
      setSelectedTeam(route.params.teamId.toString());
    }

    if (route.params?.odds) {
      setOdds(route.params.odds.toString());
    }

    if (route.params?.spreadLine) {
      setSpreadLine(route.params.spreadLine.toString());
    }

    if (route.params?.totalLine) {
      setTotalLine(route.params.totalLine.toString());
    }

    if (route.params?.sportsbook) {
      setSportsbook(route.params.sportsbook);
    }
  }, [route.params]);

  async function fetchData() {
    try {
      // Fetch teams
      const { data: teamsData, error: teamsError } = await supabase
        .from('teams')
        .select('*')
        .order('name');

      if (teamsError) throw teamsError;

      const teamsMap = {};
      teamsData.forEach(team => {
        teamsMap[team.team_id] = team;
      });
      setTeams(teamsMap);

      // Fetch recent games (last 7 days and next 7 days)
      const { data: gamesData, error: gamesError } = await supabase
        .from('games')
        .select('*')
        .order('game_date', { ascending: false })
        .limit(50);

      if (gamesError) throw gamesError;

      setGames(gamesData || []);
      setLoading(false);
    } catch (err) {
      Alert.alert('Error', err.message);
      setLoading(false);
    }
  }

  function calculatePotentialPayout() {
    const amountNum = parseFloat(amount);
    const oddsNum = parseInt(odds);

    if (isNaN(amountNum) || isNaN(oddsNum) || amountNum <= 0) {
      return 0;
    }

    // Convert American odds to decimal
    let decimalOdds;
    if (oddsNum > 0) {
      decimalOdds = (oddsNum / 100) + 1;
    } else {
      decimalOdds = (100 / Math.abs(oddsNum)) + 1;
    }

    return amountNum * decimalOdds;
  }

  function validateForm() {
    if (!selectedGame) {
      Alert.alert('Validation Error', 'Please select a game');
      return false;
    }

    if (betType === 'moneyline' || betType === 'spread') {
      if (!selectedTeam) {
        Alert.alert('Validation Error', 'Please select a team');
        return false;
      }
    }

    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Validation Error', 'Please enter a valid bet amount');
      return false;
    }

    if (!odds || parseInt(odds) === 0) {
      Alert.alert('Validation Error', 'Please enter valid odds (e.g., -110 or +150)');
      return false;
    }

    if (betType === 'spread' && !spreadLine) {
      Alert.alert('Validation Error', 'Please enter the spread line');
      return false;
    }

    if ((betType === 'over' || betType === 'under') && !totalLine) {
      Alert.alert('Validation Error', 'Please enter the total line');
      return false;
    }

    return true;
  }

  async function handleSubmit() {
    if (!validateForm()) return;

    setSaving(true);

    try {
      const betData = {
        game_id: selectedGame,
        bet_type: betType,
        team_id: (betType === 'moneyline' || betType === 'spread') ? parseInt(selectedTeam) : null,
        amount: parseFloat(amount),
        odds: parseInt(odds),
        potential_payout: calculatePotentialPayout(),
        sportsbook: sportsbook || null,
        spread_line: betType === 'spread' ? parseFloat(spreadLine) : null,
        total_line: (betType === 'over' || betType === 'under') ? parseFloat(totalLine) : null,
        notes: notes || null,
        status: 'pending',
        settlement_type: 'auto',
      };

      const { data, error } = await supabase
        .from('bets')
        .insert([betData]);

      if (error) throw error;

      Alert.alert('Success', 'Bet logged successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (err) {
      Alert.alert('Error', err.message);
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#16c172" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const selectedGameData = games.find(g => g.game_id === selectedGame);
  const homeTeam = selectedGameData ? teams[selectedGameData.home_team_id] : null;
  const awayTeam = selectedGameData ? teams[selectedGameData.away_team_id] : null;

  const potentialPayout = calculatePotentialPayout();
  const potentialProfit = potentialPayout - parseFloat(amount || 0);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.formSection}>
        {/* Game Selector */}
        <Text style={styles.label}>Select Game *</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={selectedGame}
            onValueChange={(value) => setSelectedGame(value)}
            style={styles.picker}
            dropdownIconColor="#a0a0a0"
          >
            <Picker.Item label="Choose a game..." value="" />
            {games.map(game => {
              const home = teams[game.home_team_id];
              const away = teams[game.away_team_id];
              const [year, month, day] = game.game_date.split('-');
              const localDate = new Date(year, month - 1, day);
              const dateStr = localDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

              return (
                <Picker.Item
                  key={game.game_id}
                  label={`${away?.abbreviation || '???'} @ ${home?.abbreviation || '???'} - ${dateStr}`}
                  value={game.game_id}
                />
              );
            })}
          </Picker>
        </View>

        {/* Bet Type Selector */}
        <Text style={styles.label}>Bet Type *</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={betType}
            onValueChange={(value) => setBetType(value)}
            style={styles.picker}
            dropdownIconColor="#a0a0a0"
          >
            <Picker.Item label="Moneyline" value="moneyline" />
            <Picker.Item label="Spread" value="spread" />
            <Picker.Item label="Over" value="over" />
            <Picker.Item label="Under" value="under" />
          </Picker>
        </View>

        {/* Team Selector (for moneyline and spread) */}
        {(betType === 'moneyline' || betType === 'spread') && homeTeam && awayTeam && (
          <>
            <Text style={styles.label}>Select Team *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedTeam}
                onValueChange={(value) => setSelectedTeam(value)}
                style={styles.picker}
                dropdownIconColor="#a0a0a0"
              >
                <Picker.Item label="Choose a team..." value="" />
                <Picker.Item label={`${awayTeam.name} (Away)`} value={awayTeam.team_id.toString()} />
                <Picker.Item label={`${homeTeam.name} (Home)`} value={homeTeam.team_id.toString()} />
              </Picker>
            </View>
          </>
        )}

        {/* Spread Line (for spread bets) */}
        {betType === 'spread' && (
          <>
            <Text style={styles.label}>Spread Line * (e.g., -7.5 or +3.5)</Text>
            <TextInput
              style={styles.input}
              value={spreadLine}
              onChangeText={setSpreadLine}
              placeholder="e.g., -7.5"
              placeholderTextColor="#808080"
              keyboardType="numbers-and-punctuation"
            />
          </>
        )}

        {/* Total Line (for over/under bets) */}
        {(betType === 'over' || betType === 'under') && (
          <>
            <Text style={styles.label}>Total Line * (e.g., 215.5)</Text>
            <TextInput
              style={styles.input}
              value={totalLine}
              onChangeText={setTotalLine}
              placeholder="e.g., 215.5"
              placeholderTextColor="#808080"
              keyboardType="numeric"
            />
          </>
        )}

        {/* Bet Amount */}
        <Text style={styles.label}>Bet Amount ($) *</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          placeholder="Enter amount"
          placeholderTextColor="#808080"
          keyboardType="decimal-pad"
        />

        {/* Odds */}
        <Text style={styles.label}>Odds (American) * (e.g., -110 or +150)</Text>
        <TextInput
          style={styles.input}
          value={odds}
          onChangeText={setOdds}
          placeholder="e.g., -110"
          placeholderTextColor="#808080"
          keyboardType="numbers-and-punctuation"
        />

        {/* Sportsbook */}
        <Text style={styles.label}>Sportsbook (Optional)</Text>
        <TextInput
          style={styles.input}
          value={sportsbook}
          onChangeText={setSportsbook}
          placeholder="e.g., DraftKings, FanDuel"
          placeholderTextColor="#808080"
        />

        {/* Notes */}
        <Text style={styles.label}>Notes (Optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Add any notes about this bet..."
          placeholderTextColor="#808080"
          multiline
          numberOfLines={4}
        />

        {/* Potential Payout Display */}
        {potentialPayout > 0 && (
          <View style={styles.payoutSection}>
            <Text style={styles.payoutLabel}>Potential Payout:</Text>
            <Text style={styles.payoutValue}>${potentialPayout.toFixed(2)}</Text>
            <Text style={styles.profitLabel}>
              (Profit: <Text style={styles.profitValue}>+${potentialProfit.toFixed(2)}</Text>)
            </Text>
          </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, saving && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={saving}
          activeOpacity={0.8}
        >
          <Text style={styles.submitButtonText}>
            {saving ? 'Logging Bet...' : 'Log Bet'}
          </Text>
        </TouchableOpacity>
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
    color: '#a0a0a0',
    fontSize: 16,
    marginTop: 12,
  },
  formSection: {
    margin: 15,
    padding: 20,
    backgroundColor: '#16213e',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#16c172',
  },
  label: {
    fontSize: 14,
    color: '#a0a0a0',
    marginBottom: 8,
    marginTop: 16,
  },
  pickerContainer: {
    backgroundColor: '#1a1a2e',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2a2a3e',
    overflow: 'hidden',
  },
  picker: {
    color: '#ffffff',
    backgroundColor: '#1a1a2e',
  },
  input: {
    backgroundColor: '#1a1a2e',
    color: '#ffffff',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  payoutSection: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#1a1a2e',
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#16c172',
  },
  payoutLabel: {
    fontSize: 14,
    color: '#a0a0a0',
    marginBottom: 5,
  },
  payoutValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#16c172',
  },
  profitLabel: {
    fontSize: 12,
    color: '#a0a0a0',
    marginTop: 5,
  },
  profitValue: {
    color: '#16c172',
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#16c172',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonDisabled: {
    backgroundColor: '#808080',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
