# Discount & Coupon End-to-End Testing

Prereqs:
- product-service and order-service running
- Database migrated (V1..V3 applied)
- JWTs available (user token with claim `id`; admin token with claim `role=ADMIN`)

Base URLs (adjust as needed):
- product-service: http://localhost:8087
- order-service: http://localhost:8083

Headers:
- Authorization: Bearer <token>
- Content-Type: application/json

1) Seed Data (optional if using V3 migration)
- Run `sql/V3__seed_discount_coupon_test_data.sql`

2) Verify/Create Discount (Admin)
- POST {product}/api/discounts
```json
{
  "code": "SPRING20",
  "description": "Spring Sale 20%",
  "type": "PERCENTAGE",
  "value": 20.0,
  "minPurchaseAmount": 150.0,
  "startDate": "2025-01-01T00:00:00",
  "endDate": "2025-12-31T23:59:59",
  "active": true
}
```

3) Create Coupon (Admin)
- POST {product}/api/coupons
```json
{
  "code": "SPRING20-USER",
  "discount": { "id": <discountId> },
  "maxUsageTotal": 100,
  "maxUsagePerUser": 3,
  "active": true
}
```

4) Prepare Cart Data
- Ensure you have products and a cart subtotal >= 150.00 for min purchase testing.

5) Apply Coupon to Cart (User)
- POST {product}/api/cart/apply-coupon
```json
{ "couponCode": "SPRING20-USER" }
```
Expect: `discountAmount` (20% of subtotal), `totalAmountAfterDiscount`.

6) Remove Coupon from Cart (User)
- DELETE {product}/api/cart/remove-coupon

7) Create Order With Coupon (User)
- POST {order}/api/orders
```json
{
  "userId": <from token>,
  "shippingAddress": "123 Main St",
  "orderItems": [ { "productId": 1001, "quantity": 2 } ],
  "appliedCouponCode": "SPRING20-USER",
  "discountAmount": 40.00
}
```
Validations: `orders.total_price` reflects discount; `coupon_usage` row exists; `coupons.usage_count` incremented.

8) Admin Management
- Activate: POST {product}/api/admin/discounts/{id}/activate
- Deactivate: POST {product}/api/admin/discounts/{id}/deactivate

9) Admin Analytics
- POST {product}/api/admin/discounts/{id}/analytics
```json
{ "from": "2025-01-01T00:00:00", "to": "2025-12-31T23:59:59" }
```
Returns: `totalUsage`, `totalDiscountAmount`.

Edge Cases to Test
- Min purchase not met → 400 with message
- Inactive/expired discount → 400 with message
- Max usage total reached → 400
- Max usage per user reached → 400
- Fixed amount discounts capped to subtotal


