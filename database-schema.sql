-- NBA Betting Assistant Database Schema
-- Run this in Supabase SQL Editor to create all tables

-- ============================================
-- TEAMS TABLE
-- ============================================
CREATE TABLE teams (
  id SERIAL PRIMARY KEY,
  team_id INTEGER UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  abbreviation VARCHAR(5) NOT NULL,
  city VARCHAR(100),
  conference VARCHAR(20),
  division VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- GAMES TABLE
-- ============================================
CREATE TABLE games (
  id SERIAL PRIMARY KEY,
  game_id VARCHAR(50) UNIQUE NOT NULL,
  game_date DATE NOT NULL,
  season INTEGER NOT NULL,
  home_team_id INTEGER REFERENCES teams(team_id),
  away_team_id INTEGER REFERENCES teams(team_id),
  home_score INTEGER,
  away_score INTEGER,
  status VARCHAR(20) DEFAULT 'scheduled',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TEAM STATS TABLE
-- ============================================
CREATE TABLE team_stats (
  id SERIAL PRIMARY KEY,
  team_id INTEGER REFERENCES teams(team_id),
  season INTEGER NOT NULL,
  games_played INTEGER,
  wins INTEGER,
  losses INTEGER,
  offensive_rating DECIMAL(5,2),
  defensive_rating DECIMAL(5,2),
  pace DECIMAL(5,2),
  true_shooting_pct DECIMAL(5,4),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(team_id, season)
);

-- ============================================
-- ODDS TABLE
-- ============================================
CREATE TABLE odds (
  id SERIAL PRIMARY KEY,
  game_id VARCHAR(50) REFERENCES games(game_id),
  sportsbook VARCHAR(50),
  spread_home DECIMAL(4,1),
  spread_away DECIMAL(4,1),
  total DECIMAL(5,1),
  moneyline_home INTEGER,
  moneyline_away INTEGER,
  last_updated TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- PREDICTIONS TABLE
-- ============================================
CREATE TABLE predictions (
  id SERIAL PRIMARY KEY,
  game_id VARCHAR(50) REFERENCES games(game_id),
  model_type VARCHAR(50) NOT NULL,
  predicted_home_score DECIMAL(5,1),
  predicted_away_score DECIMAL(5,1),
  win_probability_home DECIMAL(5,4),
  predicted_spread DECIMAL(4,1),
  predicted_total DECIMAL(5,1),
  confidence DECIMAL(5,4),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX idx_games_date ON games(game_date);
CREATE INDEX idx_games_status ON games(status);
CREATE INDEX idx_odds_game_id ON odds(game_id);
CREATE INDEX idx_predictions_game_id ON predictions(game_id);
CREATE INDEX idx_team_stats_season ON team_stats(season);

-- ============================================
-- INSERT SAMPLE DATA FOR TESTING
-- ============================================

-- Insert Lakers (team_id 1610612747)
INSERT INTO teams (team_id, name, abbreviation, city, conference, division)
VALUES (1610612747, 'Lakers', 'LAL', 'Los Angeles', 'Western', 'Pacific');

-- Insert Celtics (team_id 1610612738)
INSERT INTO teams (team_id, name, abbreviation, city, conference, division)
VALUES (1610612738, 'Celtics', 'BOS', 'Boston', 'Eastern', 'Atlantic');

-- Insert a test game
INSERT INTO games (game_id, game_date, season, home_team_id, away_team_id, status)
VALUES ('TEST_GAME_001', CURRENT_DATE, 2025, 1610612747, 1610612738, 'scheduled');

-- Success message
SELECT 'Database setup complete! ✅' as message;
