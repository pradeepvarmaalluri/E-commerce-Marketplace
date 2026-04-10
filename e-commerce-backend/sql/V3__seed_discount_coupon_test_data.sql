-- V3: Seed data for discount/coupon testing

-- Upsert discount
INSERT INTO discounts (code, description, type, value, min_purchase_amount, start_date, end_date, is_active, created_at, updated_at)
VALUES ('SPRING20', 'Spring Sale 20%', 'PERCENTAGE', 20.00, 150.00, NOW() - INTERVAL 1 DAY, NOW() + INTERVAL 30 DAY, TRUE, NOW(), NOW())
ON DUPLICATE KEY UPDATE description=VALUES(description), type=VALUES(type), value=VALUES(value), min_purchase_amount=VALUES(min_purchase_amount), start_date=VALUES(start_date), end_date=VALUES(end_date), is_active=VALUES(is_active), updated_at=NOW();

-- Upsert coupon for the discount
INSERT INTO coupons (code, discount_id, max_usage_total, max_usage_per_user, usage_count, is_active, created_at, updated_at)
SELECT 'SPRING20-USER', d.id, 100, 3, 0, TRUE, NOW(), NOW() FROM discounts d WHERE d.code='SPRING20'
ON DUPLICATE KEY UPDATE max_usage_total=VALUES(max_usage_total), max_usage_per_user=VALUES(max_usage_per_user), is_active=VALUES(is_active), updated_at=NOW();


