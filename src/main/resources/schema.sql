CREATE TABLE IF NOT EXISTS user_accounts (
    id UUID PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    balance_minor BIGINT NOT NULL,
    currency VARCHAR(3) NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT chk_user_balance_non_negative CHECK (balance_minor >= 0)
);

CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY,
    reference VARCHAR(40) NOT NULL,
    user_id UUID NOT NULL,
    amount_minor BIGINT NOT NULL,
    currency VARCHAR(3) NOT NULL,
    status VARCHAR(20) NOT NULL,
    idempotency_key VARCHAR(128) NOT NULL,
    request_hash VARCHAR(64) NOT NULL,
    description VARCHAR(255),
    failure_code VARCHAR(40),
    failure_message VARCHAR(500),
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uq_payments_reference UNIQUE (reference),
    CONSTRAINT uq_payments_idempotency_key UNIQUE (idempotency_key),
    CONSTRAINT fk_payments_user FOREIGN KEY (user_id) REFERENCES user_accounts (id),
    CONSTRAINT chk_payment_amount_positive CHECK (amount_minor > 0)
);

CREATE INDEX IF NOT EXISTS idx_payments_user_created ON payments (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS ledger_entries (
    id UUID PRIMARY KEY,
    payment_id UUID NOT NULL,
    user_id UUID NOT NULL,
    entry_type VARCHAR(10) NOT NULL,
    amount_minor BIGINT NOT NULL,
    balance_after_minor BIGINT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_ledger_payment FOREIGN KEY (payment_id) REFERENCES payments (id),
    CONSTRAINT fk_ledger_user FOREIGN KEY (user_id) REFERENCES user_accounts (id),
    CONSTRAINT uq_ledger_payment_type UNIQUE (payment_id, entry_type),
    CONSTRAINT chk_ledger_amount_positive CHECK (amount_minor > 0)
);
