-- Seed a few sample rows for testing analytics endpoints
INSERT INTO sales_daily_agg (agg_date, seller_id, product_id, category_id, gmv, net_sales, orders_count, items_sold, discounts_total, refunds_total, payments_paid, payments_failed)
VALUES
  (CURDATE() - INTERVAL 2 DAY, 101, 1001, 11, 500.00, 480.00, 3, 5, 20.00, 0.00, 480.00, 0.00),
  (CURDATE() - INTERVAL 1 DAY, 101, 1002, 12, 300.00, 300.00, 2, 2, 0.00, 0.00, 300.00, 0.00),
  (CURDATE(), 102, 1003, 11, 700.00, 650.00, 4, 7, 50.00, 0.00, 650.00, 0.00),
  (CURDATE(), 101, 1001, 11, 200.00, 200.00, 1, 1, 0.00, 0.00, 200.00, 0.00);

