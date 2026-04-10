# Manual Integration Testing Plan

This document describes the steps to manually test the integration of the e-commerce microservices.

## Prerequisites

- All microservices (`user-service`, `product-service`, `order-service`, `payment-service`, `review-service`, `notification-service`, `api-gateway`, `eureka-server`) are running.
- A MySQL database is running and accessible to the services.

## Testing Steps

### 1. User Registration and Login

1.  **Register a new user:**
    - Send a `POST` request to `http://localhost:8080/api/users/register` with the following body:
      ```json
      {
        "name": "Test User",
        "email": "test@example.com",
        "password": "password"
      }
      ```
    - Verify that the response is successful and contains the user details.

2.  **Login as the new user:**
    - Send a `POST` request to `http://localhost:8080/api/users/login` with the following body:
      ```json
      {
        "email": "test@example.com",
        "password": "password"
      }
      ```
    - Verify that the response is successful and contains a JWT token.
    - Save the JWT token for subsequent requests.

### 2. Product Management

1.  **Create a new category:**
    - Send a `POST` request to `http://localhost:8080/api/categories` with the following body:
      ```json
      {
        "name": "Electronics"
      }
      ```
    - Verify that the response is successful and contains the category details.
    - Save the category ID.

2.  **Create a new product:**
    - Send a `POST` request to `http://localhost:8080/api/products` with the following body (replace `categoryId` with the ID from the previous step):
      ```json
      {
        "name": "Laptop",
        "description": "A powerful laptop",
        "price": 1200.00,
        "quantity": 10,
        "brand": "TestBrand",
        "categoryId": 1
      }
      ```
    - Verify that the response is successful and contains the product details.
    - Save the product ID.

### 3. Order Placement

1.  **Place an order:**
    - Send a `POST` request to `http://localhost:8080/api/orders` with a valid JWT token in the `Authorization` header (`Bearer <token>`). The request body should be:
      ```json
      {
        "userId": 1,
        "shippingAddress": "123 Test St",
        "orderItems": [
          {
            "productId": 1,
            "quantity": 1
          }
        ]
      }
      ```
    - Verify that the response is successful and contains the order details.
    - Verify that the product stock has been updated by sending a `GET` request to `http://localhost:8080/api/products/1`.

### 4. Payment

1.  **Create a Razorpay order:**
    - Send a `POST` request to `http://localhost:8080/api/payments/create-order` with a valid JWT token in the `Authorization` header. The request body should be:
      ```json
      {
        "orderId": 1,
        "amount": 1200.00,
        "currency": "INR"
      }
      ```
    - Verify that the response is successful and contains a Razorpay order ID.

2.  **Verify the payment:**
    - This step requires a valid Razorpay payment ID and signature, which are generated after a successful payment on the Razorpay checkout page. Since we cannot perform this step automatically, we will assume it is successful and that the `payment-service` receives a callback from Razorpay.

### 5. Review Submission

1.  **Submit a review:**
    - Send a `POST` request to `http://localhost:8080/api/reviews` with a valid JWT token in the `Authorization` header. The request body should be:
      ```json
      {
        "productId": 1,
        "userId": 1,
        "rating": 5,
        "comment": "Great product!"
      }
      ```
    - To test this, you will first need to manually update the order status to "DELIVERED" in the database, as the `review-service` checks if the user has purchased and received the product.
    - Verify that the response is successful and contains the review details.

### 6. Messaging

1.  **Send a message:**
    - Assume you have two registered users, a buyer (e.g., User ID 1) and a seller (e.g., User ID 2).
    - Log in as the buyer to get a JWT token.
    - Send a `POST` request to `http://localhost:8080/api/messages` with the buyer's JWT token in the `Authorization` header. The request body should be:
      ```json
      {
        "recipientId": 2,
        "messageContent": "Hello, I have a question about the Laptop."
      }
      ```
    - Verify that the response is successful and contains the message details, including the sender's and recipient's information.

2.  **Retrieve the conversation:**
    - Send a `GET` request to `http://localhost:8080/api/messages/conversation/2` (the seller's ID) with the buyer's JWT token in the `Authorization` header.
    - Verify that the response is successful and contains a list of messages, including the one sent in the previous step.
    - You can also test this by logging in as the seller and sending a `GET` request to `http://localhost:8080/api/messages/conversation/1` (the buyer's ID).
