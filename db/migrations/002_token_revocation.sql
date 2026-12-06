ALTER TABLE users ADD COLUMN token_version bigint NOT NULL DEFAULT 0 CHECK (token_version >= 0);

CREATE TABLE revoked_tokens (
    jti uuid PRIMARY KEY,
    expires_at timestamptz NOT NULL
);
CREATE INDEX revoked_tokens_expiry_idx ON revoked_tokens (expires_at);
