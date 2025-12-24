CREATE TABLE chargen_user_profiles (
    discord_id BIGINT PRIMARY KEY,
    username CITEXT NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
