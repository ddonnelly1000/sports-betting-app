import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

// Import screens
import GamesScreen from './src/screens/GamesScreen';
import GameDetailScreen from './src/screens/GameDetailScreen';
import TeamsScreen from './src/screens/TeamsScreen';
import TeamDetailScreen from './src/screens/TeamDetailScreen';
import BetsScreen from './src/screens/BetsScreen';
import BetDetailScreen from './src/screens/BetDetailScreen';
import AddBetScreen from './src/screens/AddBetScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Stack navigator for Games tab
function GamesStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#16213e',
          borderBottomColor: '#16c172',
          borderBottomWidth: 1,
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 20,
        },
        headerTitleAlign: 'center',
      }}
    >
      <Stack.Screen
        name="GamesList"
        component={GamesScreen}
        options={{ headerTitle: 'NBA Betting Assistant' }}
      />
      <Stack.Screen
        name="GameDetail"
        component={GameDetailScreen}
        options={{ headerTitle: 'Game Details' }}
      />
    </Stack.Navigator>
  );
}

// Stack navigator for Teams tab
function TeamsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#16213e',
          borderBottomColor: '#16c172',
          borderBottomWidth: 1,
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 20,
        },
        headerTitleAlign: 'center',
      }}
    >
      <Stack.Screen
        name="TeamsList"
        component={TeamsScreen}
        options={{ headerTitle: 'NBA Teams' }}
      />
      <Stack.Screen
        name="TeamDetail"
        component={TeamDetailScreen}
        options={{ headerTitle: 'Team Details' }}
      />
    </Stack.Navigator>
  );
}

// Stack navigator for Bets tab
function BetsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#16213e',
          borderBottomColor: '#16c172',
          borderBottomWidth: 1,
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 20,
        },
        headerTitleAlign: 'center',
      }}
    >
      <Stack.Screen
        name="BetsList"
        component={BetsScreen}
        options={{ headerTitle: 'My Bets' }}
      />
      <Stack.Screen
        name="BetDetail"
        component={BetDetailScreen}
        options={{ headerTitle: 'Bet Details' }}
      />
      <Stack.Screen
        name="AddBet"
        component={AddBetScreen}
        options={{ headerTitle: 'Log New Bet' }}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <View style={styles.container}>
        <StatusBar style="light" />
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
              let iconName;

              if (route.name === 'Games') {
                iconName = focused ? 'basketball' : 'basketball-outline';
              } else if (route.name === 'Teams') {
                iconName = focused ? 'list' : 'list-outline';
              } else if (route.name === 'Bets') {
                iconName = focused ? 'wallet' : 'wallet-outline';
              } else if (route.name === 'About') {
                iconName = focused ? 'information-circle' : 'information-circle-outline';
              }

              // Increase icon size by 20%
              return <Ionicons name={iconName} size={size * 1.2} color={color} />;
            },
            tabBarActiveTintColor: '#16c172',
            tabBarInactiveTintColor: '#808080',
            tabBarStyle: {
              backgroundColor: '#16213e',
              borderTopColor: '#2a2a3e',
              borderTopWidth: 1,
              height: 72,  // Increased from 60 (20% larger)
              paddingBottom: 12,  // Increased from 8
              paddingTop: 12,  // Increased from 8
            },
            tabBarLabelStyle: {
              fontSize: 13,  // Slightly larger label
              paddingBottom: 4,
            },
            headerStyle: {
              backgroundColor: '#16213e',
              borderBottomColor: '#16c172',
              borderBottomWidth: 1,
            },
            headerTintColor: '#ffffff',
            headerTitleStyle: {
              fontWeight: 'bold',
              fontSize: 20,
            },
            headerTitleAlign: 'center',
          })}
        >
          <Tab.Screen
            name="Games"
            component={GamesStack}
            options={{
              headerShown: false,  // Hide tab header since stack has its own
            }}
          />
          <Tab.Screen
            name="Teams"
            component={TeamsStack}
            options={{
              headerShown: false,  // Hide tab header since stack has its own
            }}
          />
          <Tab.Screen
            name="Bets"
            component={BetsStack}
            options={{
              headerShown: false,  // Hide tab header since stack has its own
            }}
          />
          <Tab.Screen
            name="About"
            component={SettingsScreen}
            options={{
              headerTitle: 'About',
            }}
          />
        </Tab.Navigator>
      </View>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
});
