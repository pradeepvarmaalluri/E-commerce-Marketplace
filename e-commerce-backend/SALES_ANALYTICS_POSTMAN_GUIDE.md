## Sales Analytics - Postman Testing Guide

### Prerequisites
- Services running: Eureka, API Gateway, Product, Order, Payment
- Order Service DB has run Flyway migrations (tables `sales_daily_agg`, `sales_agg_event_log`)
- A valid JWT token for Seller and Admin roles

### Postman Environment
- baseUrl: `http://localhost:8080`
- jwtSeller: `Bearer <seller-jwt>`
- jwtAdmin: `Bearer <admin-jwt>`
- sellerId: `<your-seller-id>`
- fromDate: `2025-09-20`
- toDate: `2025-09-24`

Headers for all requests
- Authorization: `{{jwtSeller}}` or `{{jwtAdmin}}`
- Content-Type: `application/json`

### Role Behavior
- Seller endpoints require role SELLER and are auto-scoped to the authenticated sellerId from JWT (query `sellerId` is ignored if mismatched).
- Admin endpoints require role ADMIN and accept optional filters.

### Endpoints (via API Gateway)

- Seller Overview
  - GET `{{baseUrl}}/api/analytics/seller/overview?from={{fromDate}}&to={{toDate}}`
  - Headers: Authorization: `{{jwtSeller}}`

- Seller Timeseries
  - GET `{{baseUrl}}/api/analytics/seller/timeseries?from={{fromDate}}&to={{toDate}}`
  - Headers: Authorization: `{{jwtSeller}}`

- Admin Overview
  - GET `{{baseUrl}}/api/analytics/admin/overview?from={{fromDate}}&to={{toDate}}`
  - Headers: Authorization: `{{jwtAdmin}}`
  - Optional query: `sellerId`, `categoryId`

- Admin Top Products
  - GET `{{baseUrl}}/api/analytics/admin/top-products?from={{fromDate}}&to={{toDate}}&limit=5`
  - Headers: Authorization: `{{jwtAdmin}}`
  - Optional query: `sellerId`

- Admin By Category
  - GET `{{baseUrl}}/api/analytics/admin/by-category?from={{fromDate}}&to={{toDate}}`
  - Headers: Authorization: `{{jwtAdmin}}`
  - Optional query: `sellerId`

### Example cURL

```bash
curl -H "Authorization: {{jwtSeller}}" \
  "{{baseUrl}}/api/analytics/seller/overview?from={{fromDate}}&to={{toDate}}"

curl -H "Authorization: {{jwtAdmin}}" \
  "{{baseUrl}}/api/analytics/admin/top-products?from={{fromDate}}&to={{toDate}}&limit=5"
```

### Sample Responses
- Seller Overview
```json
{
  "gmv": 980.00,
  "netSales": 930.00,
  "ordersCount": 6,
  "itemsSold": 10,
  "discountsTotal": 50.00,
  "refundsTotal": 0.00,
  "aov": 155.00
}
```

- Seller Timeseries
```json
[
  { "date": "2025-09-22", "netSales": 300.00, "ordersCount": 2, "itemsSold": 3 },
  { "date": "2025-09-23", "netSales": 630.00, "ordersCount": 4, "itemsSold": 7 }
]
```

### Postman Tests (Examples)
Add to Tests tab for each request:
```javascript
pm.test("Status is 200", function () {
  pm.expect(pm.response.code).to.eql(200);
});

pm.test("Has net sales or list", function () {
  const json = pm.response.json();
  pm.expect(json).to.be.ok;
});
```

### Test Scenarios
1) Smoke test with seeded data
- Use Admin token and call Admin Overview/Top Products/By Category for the seeded `from/to` range.

2) Seller scoping check
- With Seller token A, call Seller Overview; ensure results reflect Seller A only.
- Attempt passing another sellerId in query; verify it is ignored.

3) Order lifecycle impact
- Create order → update to DELIVERED in order-service.
- Re-run Seller Overview; `netSales`, `ordersCount`, `itemsSold` should increase.

4) Refund impact
- Process refund in payment-service.
- Re-run Admin Overview; `refunds_total` and payments fields should reflect updates.

### Troubleshooting
- 401 Unauthorized: Ensure Authorization header uses the correct token for the role.
- 403 Forbidden: Seller calling Admin endpoints or missing role; use appropriate JWT.
- Empty metrics: Check migration ran; verify `sales_daily_agg` has rows for the date range.
- No updates after events: Confirm order status transitions or payment events occurred.


