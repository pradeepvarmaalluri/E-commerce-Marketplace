-- V2: Add version column for optimistic locking and idempotency constraint

-- Add version column to coupons if not exists
ALTER TABLE coupons
    ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 0;

-- Ensure idempotency on coupon usage per order
-- Prevent duplicate usage rows for the same order
CREATE UNIQUE INDEX IF NOT EXISTS uq_coupon_usage_order ON coupon_usage(order_id);


