CREATE TABLE IF NOT EXISTS payments (
    id             BIGSERIAL PRIMARY KEY,
    order_id       BIGINT         NOT NULL,
    user_id        BIGINT         NOT NULL,
    amount         DECIMAL(12, 2) NOT NULL,
    status         VARCHAR(30)    NOT NULL DEFAULT 'PENDING',
    payment_method VARCHAR(50)    NOT NULL DEFAULT 'CREDIT_CARD',
    transaction_id VARCHAR(100),
    created_at     TIMESTAMP      NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMP      NOT NULL DEFAULT NOW()
);
