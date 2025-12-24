CREATE TABLE chargen_user_colors (
    discord_id BIGINT PRIMARY KEY,        -- user ID from Discord
    color_hair INTEGER NOT NULL,
    color_skin INTEGER NOT NULL,
    color_eye INTEGER NOT NULL,
    color_trim INTEGER NOT NULL,
    color_base INTEGER NOT NULL,
    color_accessory INTEGER NOT NULL,

    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
