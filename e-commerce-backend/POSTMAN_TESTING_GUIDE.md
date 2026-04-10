# Messaging & Analytics - Postman Testing Guide

This guide helps you test the messaging-service APIs with Postman. It includes environment setup, sample requests, and optional test scripts.

## 1) Prerequisites
- Messaging Service running on port 8086
- Eureka running (optional, not required for local testing)
- MySQL with database `ecommerce_db`
- A valid JWT token for a user (Buyer or Seller). The token must contain userId in the `sub` or custom claim used by your `JwtUtil`.

## 2) Postman Environment
Create an environment with variables:
- `baseUrl` = `http://localhost:8086`
- `jwt` = `Bearer <your-jwt-token>`
- `buyerId` = `<existing buyer user id>`
- `sellerId` = `<existing seller user id>`
- `orderId` = `<existing order id linking buyer and seller>`

In each request, add header:
- `Authorization: {{jwt}}`
- `Content-Type: application/json`

## 3) Endpoints

### A. Send Message (generic)
POST `{{baseUrl}}/api/v1/messages`
Body:
```json
{
  "recipientId": {{sellerId}},
  "messageContent": "Hello from generic send"
}
```
Expected: 201 Created, returns `MessageDto`.

### B. Buyer → Seller
POST `{{baseUrl}}/api/v1/messages/buyer/{{sellerId}}`
Body (SimpleMessageRequest):
```json
{
  "messageContent": "Hi seller, I have a question"
}
```
Notes:
- Requires the token user to be BUYER.
- Requires prior purchase relation (orders + order_item).

### C. Seller → Buyer
POST `{{baseUrl}}/api/v1/messages/seller/{{buyerId}}`
Body (SimpleMessageRequest):
```json
{
  "messageContent": "Hello buyer, thanks for your order"
}
```
Notes:
- Requires the token user to be SELLER.
- Requires prior purchase relation (orders + order_item).

### D. Buyer → Seller for Order
POST `{{baseUrl}}/api/v1/messages/buyer/{{sellerId}}/orders/{{orderId}}`
Body (SimpleMessageRequest):
```json
{
  "messageContent": "Regarding order {{orderId}}..."
}
```

### E. Seller → Buyer for Order
POST `{{baseUrl}}/api/v1/messages/seller/{{buyerId}}/orders/{{orderId}}`
Body (SimpleMessageRequest):
```json
{
  "messageContent": "About order {{orderId}}..."
}
```

### F. Conversation (paginated)
GET `{{baseUrl}}/api/v1/messages/conversation/{{sellerId}}?page=0&size=20`
Expected: `PaginatedResponse<MessageDto>` sorted by time ASC.

### G. Full Conversation
GET `{{baseUrl}}/api/v1/messages/conversation/{{sellerId}}/full`

### H. Buyer-Seller Conversation (validated)
GET `{{baseUrl}}/api/v1/messages/buyer/{{buyerId}}/seller/{{sellerId}}?page=0&size=20`

### I. Buyer-Seller Conversation for Order
GET `{{baseUrl}}/api/v1/messages/buyer/{{buyerId}}/seller/{{sellerId}}/orders/{{orderId}}?page=0&size=20`

### J. Get Unread Messages
GET `{{baseUrl}}/api/v1/messages/unread`

### K. Get Message by ID
GET `{{baseUrl}}/api/v1/messages/{{messageId}}`

### L. Mark Message as Read
PUT `{{baseUrl}}/api/v1/messages/{{messageId}}/read`

### M. Mark Message as Read (body)
PUT `{{baseUrl}}/api/v1/messages/read`
Body:
```json
{
  "messageId": {{messageId}},
  "isRead": true
}
```

### N. List Conversation Partners
GET `{{baseUrl}}/api/v1/messages/partners?page=0&size=20`
Response: `PaginatedResponse<ConversationPartnerDto>` with `lastMessageContent`, `lastMessageTimestamp`, `unreadCount`.

### O. Mark Entire Conversation as Read
PUT `{{baseUrl}}/api/v1/messages/partners/{{partnerId}}/read`

---

## 3.1 Analytics Endpoints (via API Gateway)

Base URL: `http://localhost:8080`

- Seller Overview
  - GET `/api/analytics/seller/overview?sellerId=101&from=2025-09-20&to=2025-09-24`
- Seller Timeseries
  - GET `/api/analytics/seller/timeseries?sellerId=101&from=2025-09-20&to=2025-09-24`
- Admin Overview
  - GET `/api/analytics/admin/overview?from=2025-09-20&to=2025-09-24`
- Admin Top Products
  - GET `/api/analytics/admin/top-products?from=2025-09-20&to=2025-09-24&limit=5`
- Admin By Category
  - GET `/api/analytics/admin/by-category?from=2025-09-20&to=2025-09-24`

Auth: Use a valid JWT via `Authorization: Bearer <token>`

## 4) Example Postman Tests
In the Tests tab, add simple assertions, for example:
```javascript
pm.test("Status is 200/201", function () {
  pm.expect(pm.response.code).to.be.oneOf([200, 201]);
});

pm.test("Body has success flag", function () {
  const json = pm.response.json();
  pm.expect(json).to.have.property("success");
});

pm.test("Data field exists when success", function () {
  const json = pm.response.json();
  if (json.success) {
    pm.expect(json).to.have.property("data");
  }
});
```

## 5) Common Errors
- `User does not have required role`: Ensure JWT user role matches endpoint usage (BUYER vs SELLER).
- `No purchase history found`: Ensure buyer has an order with an item from the seller.
- `Buyer and seller are not related to the specified order`: Ensure `orderId` belongs to `buyerId` and has an item with `sellerId`.
- `Unauthorized` or `Invalid token`: Check `Authorization` header and token format `Bearer <token>`.

## 6) Tips
- Use Postman Collections and save successful responses for quick regression checks.
- Parametrize `page` and `size` while testing pagination edge cases.
- Try both roles’ tokens to verify access rules.

# Postman Testing Guide for Category and Product APIs

## Table of Contents
1. [Setup](#setup)
2. [Category API Testing](#category-api-testing)
3. [Product API Testing](#product-api-testing)
4. [Discount and Coupon API Testing](#discount-and-coupon-api-testing)
5. [Integration Testing](#integration-testing)
6. [Error Testing](#error-testing)
7. [Collection JSON](#collection-json)

## Setup

### Base URL
```
http://localhost:8080
```

### Headers (for all requests)
```
Content-Type: application/json
```

### Authentication
For protected endpoints, add:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## Category API Testing

### 1. Create Root Category

**POST** `/api/categories`

```json
{
  "name": "Electronics",
  "description": "Electronic devices and accessories",
  "imageUrl": "https://example.com/electronics.jpg",
  "parentId": null,
  "isActive": true
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Category created successfully.",
  "data": {
    "id": 1,
    "name": "Electronics",
    "description": "Electronic devices and accessories",
    "imageUrl": "https://example.com/electronics.jpg",
    "parentId": null,
    "parentName": null,
    "children": [],
    "level": 0,
    "isActive": true,
    "createdAt": "2024-01-01T10:00:00",
    "updatedAt": "2024-01-01T10:00:00",
    "productCount": 0
  }
}
```

### 2. Create Subcategory

**POST** `/api/categories`

```json
{
  "name": "Smartphones",
  "description": "Mobile phones and accessories",
  "imageUrl": "https://example.com/smartphones.jpg",
  "parentId": 1,
  "isActive": true
}
```

### 3. Create Sub-subcategory

**POST** `/api/categories`

```json
{
  "name": "iPhone",
  "description": "Apple smartphones",
  "imageUrl": "https://example.com/iphone.jpg",
  "parentId": 2,
  "isActive": true
}
```

### 4. Get All Categories (Flat List)

**GET** `/api/categories`

**Expected Response:**
```json
{
  "success": true,
  "message": "Categories retrieved successfully.",
  "data": [
    {
      "id": 1,
      "name": "Electronics",
      "description": "Electronic devices and accessories",
      "imageUrl": "https://example.com/electronics.jpg",
      "parentId": null,
      "parentName": null,
      "children": [],
      "level": 0,
      "isActive": true,
      "createdAt": "2024-01-01T10:00:00",
      "updatedAt": "2024-01-01T10:00:00",
      "productCount": 0
    },
    {
      "id": 2,
      "name": "Smartphones",
      "description": "Mobile phones and accessories",
      "imageUrl": "https://example.com/smartphones.jpg",
      "parentId": 1,
      "parentName": "Electronics",
      "children": [],
      "level": 1,
      "isActive": true,
      "createdAt": "2024-01-01T10:00:00",
      "updatedAt": "2024-01-01T10:00:00",
      "productCount": 0
    }
  ]
}
```

### 5. Get Category by ID

**GET** `/api/categories/1`

**Expected Response:**
```json
{
  "success": true,
  "message": "Category retrieved successfully.",
  "data": {
    "id": 1,
    "name": "Electronics",
    "description": "Electronic devices and accessories",
    "imageUrl": "https://example.com/electronics.jpg",
    "parentId": null,
    "parentName": null,
    "children": [],
    "level": 0,
    "isActive": true,
    "createdAt": "2024-01-01T10:00:00",
    "updatedAt": "2024-01-01T10:00:00",
    "productCount": 0
  }
}
```

### 6. Get Category Tree

**GET** `/api/categories/tree`

**Expected Response:**
```json
{
  "success": true,
  "message": "Category tree retrieved successfully.",
  "data": [
    {
      "id": 1,
      "name": "Electronics",
      "description": "Electronic devices and accessories",
      "imageUrl": "https://example.com/electronics.jpg",
      "parentId": null,
      "parentName": null,
      "children": [
        {
          "id": 2,
          "name": "Smartphones",
          "description": "Mobile phones and accessories",
          "imageUrl": "https://example.com/smartphones.jpg",
          "parentId": 1,
          "parentName": "Electronics",
          "children": [
            {
              "id": 3,
              "name": "iPhone",
              "description": "Apple smartphones",
              "imageUrl": "https://example.com/iphone.jpg",
              "parentId": 2,
              "parentName": "Smartphones",
              "children": [],
              "level": 2,
              "isActive": true,
              "createdAt": "2024-01-01T10:00:00",
              "updatedAt": "2024-01-01T10:00:00",
              "productCount": 0
            }
          ],
          "level": 1,
          "isActive": true,
          "createdAt": "2024-01-01T10:00:00",
          "updatedAt": "2024-01-01T10:00:00",
          "productCount": 0
        }
      ],
      "level": 0,
      "isActive": true,
      "createdAt": "2024-01-01T10:00:00",
      "updatedAt": "2024-01-01T10:00:00",
      "productCount": 0
    }
  ]
}
```

### 7. Get Subtree by Parent

**GET** `/api/categories/tree/1`

**Expected Response:**
```json
{
  "success": true,
  "message": "Category tree retrieved successfully.",
  "data": [
    {
      "id": 2,
      "name": "Smartphones",
      "description": "Mobile phones and accessories",
      "imageUrl": "https://example.com/smartphones.jpg",
      "parentId": 1,
      "parentName": "Electronics",
      "children": [
        {
          "id": 3,
          "name": "iPhone",
          "description": "Apple smartphones",
          "imageUrl": "https://example.com/iphone.jpg",
          "parentId": 2,
          "parentName": "Smartphones",
          "children": [],
          "level": 2,
          "isActive": true,
          "createdAt": "2024-01-01T10:00:00",
          "updatedAt": "2024-01-01T10:00:00",
          "productCount": 0
        }
      ],
      "level": 1,
      "isActive": true,
      "createdAt": "2024-01-01T10:00:00",
      "updatedAt": "2024-01-01T10:00:00",
      "productCount": 0
    }
  ]
}
```

### 8. Update Category

**PUT** `/api/categories/1`

```json
{
  "name": "Electronics & Gadgets",
  "description": "Updated description for electronic devices",
  "imageUrl": "https://example.com/electronics-updated.jpg",
  "parentId": null,
  "isActive": true
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Category updated successfully.",
  "data": {
    "id": 1,
    "name": "Electronics & Gadgets",
    "description": "Updated description for electronic devices",
    "imageUrl": "https://example.com/electronics-updated.jpg",
    "parentId": null,
    "parentName": null,
    "children": [],
    "level": 0,
    "isActive": true,
    "createdAt": "2024-01-01T10:00:00",
    "updatedAt": "2024-01-01T11:00:00",
    "productCount": 0
  }
}
```

### 9. Delete Category (Soft Delete)

**DELETE** `/api/categories/3`

**Expected Response:**
```json
{
  "success": true,
  "message": "Category deleted successfully.",
  "data": null
}
```

---

## Product API Testing

### 1. Create Product

**POST** `/api/products`

```json
{
  "name": "iPhone 15 Pro",
  "description": "Latest Apple smartphone with advanced features",
  "price": 999.99,
  "quantity": 50,
  "brand": "Apple",
  "color": "Space Black",
  "size": "6.1 inch",
  "imageUrls": [
    "https://example.com/iphone15pro1.jpg",
    "https://example.com/iphone15pro2.jpg"
  ],
  "categoryId": 3
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Product created successfully.",
  "data": {
    "id": 1,
    "name": "iPhone 15 Pro",
    "description": "Latest Apple smartphone with advanced features",
    "price": 999.99,
    "quantity": 50,
    "brand": "Apple",
    "color": "Space Black",
    "size": "6.1 inch",
    "imageUrls": [
      "https://example.com/iphone15pro1.jpg",
      "https://example.com/iphone15pro2.jpg"
    ],
    "categoryId": 3,
    "categoryName": "iPhone",
    "parentCategoryName": "Smartphones"
  }
}
```

### 2. Get All Products (Basic)

**GET** `/api/products`

**Expected Response:**
```json
{
  "success": true,
  "message": "Products retrieved successfully.",
  "data": {
    "content": [
      {
        "id": 1,
        "name": "iPhone 15 Pro",
        "description": "Latest Apple smartphone with advanced features",
        "price": 999.99,
        "quantity": 50,
        "brand": "Apple",
        "color": "Space Black",
        "size": "6.1 inch",
        "imageUrls": [
          "https://example.com/iphone15pro1.jpg",
          "https://example.com/iphone15pro2.jpg"
        ],
        "categoryId": 3,
        "categoryName": "iPhone",
        "parentCategoryName": "Smartphones"
      }
    ],
    "pageable": {
      "pageNumber": 0,
      "pageSize": 20
    },
    "totalElements": 1,
    "totalPages": 1,
    "first": true,
    "last": true
  }
}
```

### 3. Search Products by Text

**GET** `/api/products?search=iphone`

**Expected Response:**
```json
{
  "success": true,
  "message": "Products retrieved successfully.",
  "data": {
    "content": [
      {
        "id": 1,
        "name": "iPhone 15 Pro",
        "description": "Latest Apple smartphone with advanced features",
        "price": 999.99,
        "quantity": 50,
        "brand": "Apple",
        "color": "Space Black",
        "size": "6.1 inch",
        "imageUrls": [
          "https://example.com/iphone15pro1.jpg",
          "https://example.com/iphone15pro2.jpg"
        ],
        "categoryId": 3,
        "categoryName": "iPhone",
        "parentCategoryName": "Smartphones"
      }
    ],
    "pageable": {
      "pageNumber": 0,
      "pageSize": 20
    },
    "totalElements": 1,
    "totalPages": 1,
    "first": true,
    "last": true
  }
}
```

### 4. Search Products by Category ID

**GET** `/api/products?categoryId=3`

**Expected Response:**
```json
{
  "success": true,
  "message": "Products retrieved successfully.",
  "data": {
    "content": [
      {
        "id": 1,
        "name": "iPhone 15 Pro",
        "description": "Latest Apple smartphone with advanced features",
        "price": 999.99,
        "quantity": 50,
        "brand": "Apple",
        "color": "Space Black",
        "size": "6.1 inch",
        "imageUrls": [
          "https://example.com/iphone15pro1.jpg",
          "https://example.com/iphone15pro2.jpg"
        ],
        "categoryId": 3,
        "categoryName": "iPhone",
        "parentCategoryName": "Smartphones"
      }
    ],
    "pageable": {
      "pageNumber": 0,
      "pageSize": 20
    },
    "totalElements": 1,
    "totalPages": 1,
    "first": true,
    "last": true
  }
}
```

### 5. Search Products by Category Name

**GET** `/api/products?categoryName=iphone`

**Expected Response:**
```json
{
  "success": true,
  "message": "Products retrieved successfully.",
  "data": {
    "content": [
      {
        "id": 1,
        "name": "iPhone 15 Pro",
        "description": "Latest Apple smartphone with advanced features",
        "price": 999.99,
        "quantity": 50,
        "brand": "Apple",
        "color": "Space Black",
        "size": "6.1 inch",
        "imageUrls": [
          "https://example.com/iphone15pro1.jpg",
          "https://example.com/iphone15pro2.jpg"
        ],
        "categoryId": 3,
        "categoryName": "iPhone",
        "parentCategoryName": "Smartphones"
      }
    ],
    "pageable": {
      "pageNumber": 0,
      "pageSize": 20
    },
    "totalElements": 1,
    "totalPages": 1,
    "first": true,
    "last": true
  }
}
```

### 6. Search Products by Price Range

**GET** `/api/products?minPrice=500&maxPrice=1500`

**Expected Response:**
```json
{
  "success": true,
  "message": "Products retrieved successfully.",
  "data": {
    "content": [
      {
        "id": 1,
        "name": "iPhone 15 Pro",
        "description": "Latest Apple smartphone with advanced features",
        "price": 999.99,
        "quantity": 50,
        "brand": "Apple",
        "color": "Space Black",
        "size": "6.1 inch",
        "imageUrls": [
          "https://example.com/iphone15pro1.jpg",
          "https://example.com/iphone15pro2.jpg"
        ],
        "categoryId": 3,
        "categoryName": "iPhone",
        "parentCategoryName": "Smartphones"
      }
    ],
    "pageable": {
      "pageNumber": 0,
      "pageSize": 20
    },
    "totalElements": 1,
    "totalPages": 1,
    "first": true,
    "last": true
  }
}
```

### 7. Combined Search

**GET** `/api/products?search=iphone&categoryName=smartphones&minPrice=500&maxPrice=1500`

**Expected Response:**
```json
{
  "success": true,
  "message": "Products retrieved successfully.",
  "data": {
    "content": [
      {
        "id": 1,
        "name": "iPhone 15 Pro",
        "description": "Latest Apple smartphone with advanced features",
        "price": 999.99,
        "quantity": 50,
        "brand": "Apple",
        "color": "Space Black",
        "size": "6.1 inch",
        "imageUrls": [
          "https://example.com/iphone15pro1.jpg",
          "https://example.com/iphone15pro2.jpg"
        ],
        "categoryId": 3,
        "categoryName": "iPhone",
        "parentCategoryName": "Smartphones"
      }
    ],
    "pageable": {
      "pageNumber": 0,
      "pageSize": 20
    },
    "totalElements": 1,
    "totalPages": 1,
    "first": true,
    "last": true
  }
}
```

### 8. Pagination

**GET** `/api/products?page=0&size=10`

**Expected Response:**
```json
{
  "success": true,
  "message": "Products retrieved successfully.",
  "data": {
    "content": [
      {
        "id": 1,
        "name": "iPhone 15 Pro",
        "description": "Latest Apple smartphone with advanced features",
        "price": 999.99,
        "quantity": 50,
        "brand": "Apple",
        "color": "Space Black",
        "size": "6.1 inch",
        "imageUrls": [
          "https://example.com/iphone15pro1.jpg",
          "https://example.com/iphone15pro2.jpg"
        ],
        "categoryId": 3,
        "categoryName": "iPhone",
        "parentCategoryName": "Smartphones"
      }
    ],
    "pageable": {
      "pageNumber": 0,
      "pageSize": 10
    },
    "totalElements": 1,
    "totalPages": 1,
    "first": true,
    "last": true
  }
}
```

---

## Discount and Coupon API Testing

Base URLs (adjust ports as per your config):
- product-service: http://localhost:8087
- order-service: http://localhost:8083

Headers:
- Authorization: Bearer <jwt-with-claim id and role when admin>

### 1. Create a Discount

**POST** `/api/discounts`

```json
{
  "code": "WINTER20",
  "description": "20% off for winter season",
  "type": "PERCENTAGE",
  "value": 20,
  "startDate": "2024-12-01T00:00:00",
  "endDate": "2025-01-31T23:59:59",
  "isActive": true
}
```

### 2. Create a Coupon

**POST** `/api/coupons`

```json
{
    "code": "WINTERFUN",
    "discount": {
        "id": 1
    },
    "isActive": true
}
```

### 3. Apply a Coupon to the Cart

**POST** `/api/cart/apply-coupon`
Include Authorization header with user token

```json
{
    "couponCode": "WINTERFUN"
}
```

### 4. Get Discount Analytics

Admin Management & Analytics

**POST** `/api/admin/discounts/{id}/activate`

**POST** `/api/admin/discounts/{id}/deactivate`

**POST** `/api/admin/discounts/{id}/analytics`
Body (optional):
```json
{ "from": "2025-01-01T00:00:00", "to": "2025-12-31T23:59:59" }
```

---

## Integration Testing

### Test Scenario 1: Category-Product Relationship

1. **Create Category Hierarchy**
   ```
   POST /api/categories (Electronics)
   POST /api/categories (Smartphones - parent: Electronics)
   POST /api/categories (iPhone - parent: Smartphones)
   ```

2. **Create Products in Different Categories**
   ```
   POST /api/products (iPhone 15 Pro - category: iPhone)
   POST /api/products (Samsung Galaxy - category: Smartphones)
   ```

3. **Test Hierarchical Search**
   ```
   GET /api/products?categoryName=electronics
   GET /api/products?categoryName=smartphones
   GET /api/products?categoryName=iphone
   ```

4. **Test Category Tree**
   ```
   GET /api/categories/tree
   ```

### Test Scenario 2: Category Deletion Impact

1. **Create Category and Product**
   ```
   POST /api/categories (Test Category)
   POST /api/products (Test Product - category: Test Category)
   ```

2. **Verify Product is Visible**
   ```
   GET /api/products?categoryName=test
   ```

3. **Delete Category (Soft Delete)**
   ```
   DELETE /api/categories/{id}
   ```

4. **Verify Product is Hidden**
   ```
   GET /api/products?categoryName=test
   ```

---

## Error Testing

### Category Errors

#### 1. Duplicate Category Name
**POST** `/api/categories`
```json
{
  "name": "Electronics",
  "description": "Duplicate category",
  "parentId": null,
  "isActive": true
}
```
**Expected Response:**
```json
{
  "success": false,
  "message": "Category with name 'Electronics' already exists at this level",
  "data": null
}
```

#### 2. Invalid Parent Category
**POST** `/api/categories`
```json
{
  "name": "Test Category",
  "description": "Test description",
  "parentId": 999,
  "isActive": true
}
```
**Expected Response:**
```json
{
  "success": false,
  "message": "Parent category not found with id: 999",
  "data": null
}
```

#### 3. Circular Reference
**PUT** `/api/categories/1`
```json
{
  "name": "Electronics",
  "description": "Test description",
  "parentId": 1,
  "isActive": true
}
```
**Expected Response:**
```json
{
  "success": false,
  "message": "Category cannot be its own parent",
  "data": null
}
```

#### 4. Delete Category with Children
**DELETE** `/api/categories/1`
**Expected Response:**
```json
{
  "success": false,
  "message": "Cannot delete category with active children. Please delete or move children first.",
  "data": null
}
```

### Product Errors

#### 1. Invalid Category ID
**POST** `/api/products`
```json
{
  "name": "Test Product",
  "description": "Test description",
  "price": 100.00,
  "quantity": 10,
  "categoryId": 999
}
```
**Expected Response:**
```json
{
  "success": false,
  "message": "Category not found with id: 999",
  "data": null
}
```

#### 2. Missing Required Fields
**POST** `/api/products`
```json
{
  "name": "",
  "price": -100.00,
  "quantity": -10
}
```
**Expected Response:**
```json
{
  "success": false,
  "message": "Validation failed",
  "data": null
}
```

---

## Collection JSON

Here's a Postman collection JSON you can import:

```json
{
  "info": {
    "name": "E-commerce Category & Product API",
    "description": "Complete testing collection for category and product APIs",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Categories",
      "item": [
        {
          "name": "Create Root Category",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Electronics\",\n  \"description\": \"Electronic devices and accessories\",\n  \"imageUrl\": \"https://example.com/electronics.jpg\",\n  \"parentId\": null,\n  \"isActive\": true\n}"
            },
            "url": {
              "raw": "{{baseUrl}}/api/categories",
              "host": ["{{baseUrl}}"],
              "path": ["api", "categories"]
            }
          }
        },
        {
          "name": "Get All Categories",
          "request": {
            "method": "GET",
            "url": {
              "raw": "{{baseUrl}}/api/categories",
              "host": ["{{baseUrl}}"],
              "path": ["api", "categories"]
            }
          }
        },
        {
          "name": "Get Category Tree",
          "request": {
            "method": "GET",
            "url": {
              "raw": "{{baseUrl}}/api/categories/tree",
              "host": ["{{baseUrl}}"],
              "path": ["api", "categories", "tree"]
            }
          }
        }
      ]
    },
    {
      "name": "Products",
      "item": [
        {
          "name": "Create Product",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"iPhone 15 Pro\",\n  \"description\": \"Latest Apple smartphone\",\n  \"price\": 999.99,\n  \"quantity\": 50,\n  \"brand\": \"Apple\",\n  \"color\": \"Space Black\",\n  \"size\": \"6.1 inch\",\n  \"imageUrls\": [\"https://example.com/iphone15pro1.jpg\"],\n  \"categoryId\": 3\n}"
            },
            "url": {
              "raw": "{{baseUrl}}/api/products",
              "host": ["{{baseUrl}}"],
              "path": ["api", "products"]
            }
          }
        },
        {
          "name": "Search Products",
          "request": {
            "method": "GET",
            "url": {
              "raw": "{{baseUrl}}/api/products?search=iphone&categoryName=smartphones",
              "host": ["{{baseUrl}}"],
              "path": ["api", "products"],
              "query": [
                {
                  "key": "search",
                  "value": "iphone"
                },
                {
                  "key": "categoryName",
                  "value": "smartphones"
                }
              ]
            }
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:8080"
    }
  ]
}
```

---

## Testing Checklist

### Category Testing
- [ ] Create root category
- [ ] Create subcategory
- [ ] Create sub-subcategory
- [ ] Get all categories (flat list)
- [ ] Get category by ID
- [ ] Get category tree
- [ ] Get subtree by parent
- [ ] Update category
- [ ] Delete category (soft delete)
- [ ] Test duplicate name validation
- [ ] Test circular reference prevention
- [ ] Test delete with children validation

### Product Testing
- [ ] Create product with valid category
- [ ] Get all products
- [ ] Search by text
- [ ] Search by category ID
- [ ] Search by category name
- [ ] Search by price range
- [ ] Combined search
- [ ] Pagination
- [ ] Test with invalid category
- [ ] Test validation errors

### Integration Testing
- [ ] Category-product relationship
- [ ] Hierarchical search
- [ ] Category deletion impact
- [ ] Active category filtering
- [ ] Performance testing

---

## Tips for Testing

1. **Use Variables**: Set up environment variables for base URL and common IDs
2. **Test Data**: Create a consistent set of test data for reliable testing
3. **Error Cases**: Always test both success and error scenarios
4. **Performance**: Test with larger datasets to verify performance
5. **Edge Cases**: Test boundary conditions and edge cases
6. **Documentation**: Keep track of test results and any issues found

This guide provides comprehensive testing coverage for both category and product APIs. Use it to ensure your e-commerce backend is working correctly and efficiently.
