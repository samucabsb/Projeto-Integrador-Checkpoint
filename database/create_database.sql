-- create_database.sql
-- PostgreSQL initial setup for Checkpoint

CREATE TABLE "user" (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(150) NOT NULL,
    avatar_url VARCHAR(255),
    role VARCHAR(20) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE game (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    genre VARCHAR(100),
    release_date DATE,
    image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE review (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES "user"(id) ON DELETE CASCADE,
    game_id INT REFERENCES game(id) ON DELETE CASCADE,
    rating INT CHECK (rating >= 1 AND rating <= 5) NOT NULL,
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE list (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES "user"(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE list_games (
    list_id INT REFERENCES list(id) ON DELETE CASCADE,
    game_id INT REFERENCES game(id) ON DELETE CASCADE,
    PRIMARY KEY (list_id, game_id)
);

CREATE TABLE follow (
    follower_id INT REFERENCES "user"(id) ON DELETE CASCADE,
    following_id INT REFERENCES "user"(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (follower_id, following_id)
);

CREATE TABLE notification (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES "user"(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    reference_id INT,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE feed (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES "user"(id) ON DELETE CASCADE,
    actor_id INT REFERENCES "user"(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    reference_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indices para otimização
CREATE INDEX idx_user_username ON "user"(username);
CREATE INDEX idx_game_name ON game(name);
CREATE INDEX idx_review_game_id ON review(game_id);
CREATE INDEX idx_review_user_id ON review(user_id);
CREATE INDEX idx_feed_user_id ON feed(user_id);
CREATE INDEX idx_notification_user_id ON notification(user_id);
CREATE INDEX idx_feed_created_at ON feed(created_at DESC);

-- Novos index e tables para fase final
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_game_name_search ON game USING gin (name gin_trgm_ops);

CREATE INDEX idx_feed_user_created ON feed(user_id, created_at DESC);

CREATE TABLE review_like (
    user_id INT REFERENCES "user"(id) ON DELETE CASCADE,
    review_id INT REFERENCES review(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, review_id)
);

-- Seed Inicial
-- Admin user (senha: admin123, hash gerado com bcrypt round 10)
INSERT INTO "user" (username, email, password_hash, role) 
VALUES ('admin', 'admin@checkpoint.com', '$2b$10$k161wL9Ea0Dq3wY5hI8P6OxBw6a30O72rI/X2K1Jp8uRk0e0bO', 'admin');
