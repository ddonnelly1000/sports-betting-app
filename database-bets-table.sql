-- Bets Table Schema
-- Stores user betting activity for NBA games
-- Run this in Supabase SQL Editor to create the bets table

CREATE TABLE bets (
  id BIGSERIAL PRIMARY KEY,

  -- Core bet information
  game_id VARCHAR(50) NOT NULL REFERENCES games(game_id) ON DELETE CASCADE,
  bet_type VARCHAR(20) NOT NULL, -- 'moneyline', 'spread', 'over', 'under'
  team_id INTEGER REFERENCES teams(team_id), -- NULL for over/under bets

  -- Financial data
  amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0), -- Bet amount in dollars
  odds INTEGER NOT NULL, -- American odds (e.g., -110, +150)
  potential_payout DECIMAL(10, 2) NOT NULL, -- Calculated payout if win
  actual_payout DECIMAL(10, 2), -- Actual payout (NULL if pending/lost, set when won)

  -- Bet details
  sportsbook VARCHAR(50), -- Which sportsbook (optional)
  spread_line DECIMAL(4, 1), -- For spread bets (e.g., -7.5)
  total_line DECIMAL(5, 1), -- For over/under bets (e.g., 215.5)
  notes TEXT, -- User notes

  -- Status tracking
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'won', 'lost', 'void')),
  settlement_type VARCHAR(20) DEFAULT 'auto' CHECK (settlement_type IN ('auto', 'manual')),
  settled_at TIMESTAMP WITH TIME ZONE, -- When bet was settled

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_bets_game_id ON bets(game_id);
CREATE INDEX idx_bets_status ON bets(status);
CREATE INDEX idx_bets_created_at ON bets(created_at DESC);
CREATE INDEX idx_bets_user_tracking ON bets(status, created_at DESC);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_bets_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_bets_timestamp
BEFORE UPDATE ON bets
FOR EACH ROW
EXECUTE FUNCTION update_bets_updated_at();

-- Comments for documentation
COMMENT ON TABLE bets IS 'User betting activity tracking for NBA games';
COMMENT ON COLUMN bets.bet_type IS 'Type of bet: moneyline, spread, over, under';
COMMENT ON COLUMN bets.team_id IS 'Team being bet on (NULL for over/under bets)';
COMMENT ON COLUMN bets.odds IS 'American odds format (negative or positive integer)';
COMMENT ON COLUMN bets.potential_payout IS 'Calculated payout including stake if bet wins';
COMMENT ON COLUMN bets.actual_payout IS 'Actual payout received (set when status is won/void)';
COMMENT ON COLUMN bets.status IS 'Bet status: pending (not settled), won, lost, void (push)';
COMMENT ON COLUMN bets.settlement_type IS 'How bet was settled: auto (by script) or manual (by user)';
