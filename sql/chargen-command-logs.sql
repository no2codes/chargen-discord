CREATE TABLE chargen_commands (
  id BIGSERIAL PRIMARY KEY,

  message_id BIGINT DEFAULT NULL,  
  user_id BIGINT NOT NULL,
  username CITEXT NOT NULL,
  command_name CITEXT NOT NULL,

  options JSONB NOT NULL,       -- raw slash options
  payload JSONB DEFAULT NULL,   -- final RenderRequest payload
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_chargen_commands_message_id ON chargen_commands (message_id);
CREATE INDEX idx_chargen_commands_user_id ON chargen_commands (user_id);
