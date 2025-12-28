-- Expected Value table to store EV calculations for all bet types
CREATE TABLE expected_value (
    id BIGSERIAL PRIMARY KEY,
    game_id TEXT NOT NULL REFERENCES games(game_id) ON DELETE CASCADE,
    sportsbook TEXT NOT NULL,

    -- Moneyline EV
    ml_home_ev DECIMAL(10, 2),
    ml_away_ev DECIMAL(10, 2),

    -- Spread EV (home team perspective)
    spread_home_ev DECIMAL(10, 2),

    -- Total EV
    total_over_ev DECIMAL(10, 2),
    total_under_ev DECIMAL(10, 2),

    -- Best bet recommendation
    best_bet_type TEXT, -- 'ml_home', 'ml_away', 'spread_home', 'over', 'under'
    best_bet_ev DECIMAL(10, 2),

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Unique constraint: one EV entry per game per sportsbook
    UNIQUE(game_id, sportsbook)
);

-- Index for fast lookups by game
CREATE INDEX idx_ev_game_id ON expected_value(game_id);

-- Index for finding best value bets
CREATE INDEX idx_ev_best_bet ON expected_value(best_bet_ev DESC);
