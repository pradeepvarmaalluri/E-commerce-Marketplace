-- sales daily aggregation table
CREATE TABLE IF NOT EXISTS sales_daily_agg (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  agg_date DATE NOT NULL,
  seller_id BIGINT NOT NULL,
  product_id BIGINT NULL,
  category_id BIGINT NULL,
  gmv DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  net_sales DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  orders_count INT NOT NULL DEFAULT 0,
  items_sold INT NOT NULL DEFAULT 0,
  discounts_total DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  refunds_total DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  payments_paid DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  payments_failed DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_agg (agg_date, seller_id, product_id, category_id)
);

-- processed event log for idempotency
CREATE TABLE IF NOT EXISTS sales_agg_event_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  event_id VARCHAR(100) NOT NULL,
  event_type VARCHAR(50) NOT NULL,
  processed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_event (event_id)
);

-- indexes for fast lookups
CREATE INDEX idx_sales_agg_date ON sales_daily_agg (agg_date);
CREATE INDEX idx_sales_agg_seller ON sales_daily_agg (seller_id);
CREATE INDEX idx_sales_agg_product ON sales_daily_agg (product_id);
CREATE INDEX idx_sales_agg_category ON sales_daily_agg (category_id);

