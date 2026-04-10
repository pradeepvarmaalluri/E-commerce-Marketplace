# Return & Refund API Testing Guide

## Overview
This guide covers testing the complete return and refund workflow implemented in the e-commerce system.

## Prerequisites
1. All services running (Eureka, API Gateway, Order Service, Payment Service, Product Service, User Service)
2. Database `ecommerce_db` accessible
3. Valid user accounts for buyer and seller roles

## API Gateway Configuration
- **Base URL**: `http://localhost:8080`
- **Return endpoints**: `/api/returns/**` → Order Service
- **Order endpoints**: `/api/orders/**` → Order Service

## Authentication
All endpoints require JWT authentication via `Authorization: Bearer <token>` header.

### Role-based Access:
- **Buyers**: Can request returns (`POST /api/orders/{id}/returns`)
- **Sellers**: Can approve/reject/process returns (`PUT /api/returns/{id}/*`)
- **Admins**: Full access to all endpoints

## Testing Workflow

### 1. Authentication
```bash
# Login as buyer
POST /api/users/login
{
    "email": "buyer@example.com",
    "password": "password123"
}

# Login as seller  
POST /api/users/login
{
    "email": "seller@example.com", 
    "password": "password123"
}
```

### 2. Create and Deliver Order
```bash
# Create order (buyer)
POST /api/orders
Authorization: Bearer <buyer_token>
{
    "userId": 1,
    "totalPrice": 150.00,
    "shippingAddress": "123 Main St, City, State 12345",
    "customerName": "John Doe",
    "customerEmail": "buyer@example.com",
    "customerPhone": "+1234567890",
    "orderItems": [
        {
            "productId": 1,
            "sellerId": 2,
            "productName": "Test Product",
            "quantity": 1,
            "price": 150.00
        }
    ]
}

# Update order status to DELIVERED (seller)
PUT /api/orders/{orderId}/status
Authorization: Bearer <seller_token>
{
    "status": "DELIVERED",
    "trackingNumber": "TRK123456789"
}
```

### 3. Return Workflow

#### Step 1: Buyer Requests Return
```bash
POST /api/orders/{orderId}/returns
Authorization: Bearer <buyer_token>
{
    "orderItemId": 1,
    "reason": "Product arrived damaged"
}
```

**Expected Response:**
```json
{
    "success": true,
    "message": "Return requested",
    "data": {
        "returnRequestId": 1,
        "status": "REQUESTED"
    }
}
```

**Database Changes:**
- `return_requests` table: New record with status `REQUESTED`
- `orders` table: Status updated to `RETURN_REQUESTED`
- Email sent to buyer: "Return Started"

#### Step 2: Seller Approves Return
```bash
PUT /api/returns/{returnRequestId}/approve
Authorization: Bearer <seller_token>
```

**Expected Response:**
```json
{
    "success": true,
    "message": "Return approved",
    "data": {
        "returnRequestId": 1,
        "status": "APPROVED"
    }
}
```

**Database Changes:**
- `return_requests` table: Status updated to `APPROVED`, `approvedAt` set
- Email sent to buyer: "Return Approved"

#### Step 3: Seller Processes Return (Item in Good Condition)
```bash
PUT /api/returns/{returnRequestId}/process
Authorization: Bearer <seller_token>
{
    "condition": "GOOD"
}
```

**Expected Response:**
```json
{
    "success": true,
    "message": "Return processed",
    "data": {
        "returnRequestId": 1,
        "status": "PROCESSED"
    }
}
```

**Database Changes:**
- `return_requests` table: Status updated to `PROCESSED`, `conditionAfterInspection` set to `GOOD`
- `product` table: `quantity` incremented by 1 (stock restored)
- `payment` table: Status updated to `REFUNDED`
- `orders` table: Status updated to `REFUNDED`
- Email sent to buyer: "Return Processed"
- Payment service scheduler: Sends "Refund Processed" email

#### Alternative: Seller Processes Return (Item Damaged)
```bash
PUT /api/returns/{returnRequestId}/process
Authorization: Bearer <seller_token>
{
    "condition": "DAMAGED"
}
```

**Database Changes:**
- Same as above except `product` table quantity is NOT incremented
- `conditionAfterInspection` set to `DAMAGED`

### 4. Rejection Workflow
```bash
PUT /api/returns/{returnRequestId}/reject?reason=Return period expired
Authorization: Bearer <seller_token>
```

**Expected Response:**
```json
{
    "success": true,
    "message": "Return rejected",
    "data": {
        "returnRequestId": 1,
        "status": "REJECTED"
    }
}
```

**Database Changes:**
- `return_requests` table: Status updated to `REJECTED`, `rejectedAt` set, `reason` updated
- Email sent to buyer: "Return Rejected"

## Verification Endpoints

### Check Order Status
```bash
GET /api/orders/{orderId}
Authorization: Bearer <buyer_token>
```

### Check Payment Status
```bash
GET /api/payments/order/{orderId}
Authorization: Bearer <buyer_token>
```

### Check Product Stock
```bash
GET /api/products/{productId}
Authorization: Bearer <buyer_token>
```

## Error Scenarios

### 1. Return Request for Non-Delivered Order
```bash
POST /api/orders/{orderId}/returns
# When order status is not DELIVERED
```
**Expected**: 400 Bad Request - "Return can only be requested for delivered orders"

### 2. Unauthorized Seller Action
```bash
PUT /api/returns/{returnRequestId}/approve
# When seller is not the owner of the product
```
**Expected**: 403 Forbidden - "Seller not authorized for this return"

### 3. Invalid JWT Token
```bash
POST /api/orders/{orderId}/returns
Authorization: Bearer invalid_token
```
**Expected**: 401 Unauthorized - "Missing or invalid Authorization header"

## Postman Collection
Import the `Return_Refund_Postman_Collection.json` file for ready-to-use test cases.

## Environment Variables
Set these in your Postman environment:
- `base_url`: `http://localhost:8080`
- `buyer_token`: JWT token from buyer login
- `seller_token`: JWT token from seller login
- `order_id`: Order ID from created order
- `order_item_id`: Order item ID from created order
- `return_request_id`: Return request ID from return request
- `product_id`: Product ID being returned

## Database Schema
The return functionality uses these tables:
- `return_requests`: Stores return request details
- `orders`: Updated with `RETURN_REQUESTED` and `REFUNDED` statuses
- `product`: Stock quantity updated for good condition returns
- `payment`: Status updated to `REFUNDED`

## Email Notifications
The system sends emails at each step:
1. **Return Started**: When buyer requests return
2. **Return Approved**: When seller approves return
3. **Return Rejected**: When seller rejects return
4. **Return Processed**: When seller processes return
5. **Refund Processed**: When payment service detects refund (scheduled)

## Testing Tips
1. Always ensure order is in `DELIVERED` status before requesting return
2. Use different user accounts for buyer and seller testing
3. Check database directly to verify stock and payment updates
4. Monitor email logs for notification delivery
5. Test both `GOOD` and `DAMAGED` condition scenarios
