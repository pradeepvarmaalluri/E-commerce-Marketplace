## Messaging Service - Postman Testing Guide

### Overview
- Base URL (through API Gateway): `http://localhost:8080`
- Service routes under: `/api/v1/messages`
- Auth: Bearer JWT in `Authorization` header.
- Prereq: Users and orders exist; JWT contains `id` and `role`. Messaging validates user roles and buyer-seller relationship via DB.

### Postman Environment
- Create variables:
  - `baseUrl` = `http://localhost:8080`
  - `token` = `Bearer <YOUR_JWT>`
  - Optional: `buyerId`, `sellerId`, `orderId`, `partnerId`, `recipientId`

In each request add header:
- `Authorization: {{token}}`
- `Content-Type: application/json`

### Endpoints

#### 1) Send Message (generic)
- POST `{{baseUrl}}/api/v1/messages`
- Body:
```json
{
  "recipientId": 123,
  "messageContent": "Hello there!"
}
```
- Notes: Sender is derived from JWT (`id`). Prevents self-send.

#### 2) List Conversation Partners (with unread + last message)
- GET `{{baseUrl}}/api/v1/messages/partners?page=0&size=20`
- Response: paginated list of partners with `unreadCount`, `lastMessageContent`, `lastMessageTimestamp`.

#### 3) Mark Entire Conversation as Read
- PUT `{{baseUrl}}/api/v1/messages/partners/{{partnerId}}/read`

#### 4) Get Conversation (paginated) with a Recipient
- GET `{{baseUrl}}/api/v1/messages/conversation/{{recipientId}}?page=0&size=20`
- Sorted by `timestamp` ASC.

#### 5) Get Full Conversation with a Recipient
- GET `{{baseUrl}}/api/v1/messages/conversation/{{recipientId}}/full`

#### 6) Get All Messages for Current User (paginated summaries)
- GET `{{baseUrl}}/api/v1/messages?page=0&size=20&sortBy=timestamp&sortDirection=DESC`

#### 7) Get Unread Messages for Current User
- GET `{{baseUrl}}/api/v1/messages/unread`

#### 8) Get Single Message by ID
- GET `{{baseUrl}}/api/v1/messages/{{messageId}}`

#### 9) Buyer → Seller Message
- POST `{{baseUrl}}/api/v1/messages/buyer/{{sellerId}}`
- Body:
```json
{ "messageContent": "Hi seller, I have a question." }
```
- Requires: JWT role BUYER, and buyer has order history with seller.

#### 10) Seller → Buyer Message
- POST `{{baseUrl}}/api/v1/messages/seller/{{buyerId}}`
- Body:
```json
{ "messageContent": "Hello buyer, your order ships today." }
```
- Requires: JWT role SELLER, and buyer-seller relationship.

#### 11) Buyer → Seller Message for an Order
- POST `{{baseUrl}}/api/v1/messages/buyer/{{sellerId}}/orders/{{orderId}}`
- Body:
```json
{ "messageContent": "Regarding order status." }
```
- Validates that buyer, seller, and order relate.

#### 12) Seller → Buyer Message for an Order
- POST `{{baseUrl}}/api/v1/messages/seller/{{buyerId}}/orders/{{orderId}}`
- Body:
```json
{ "messageContent": "We updated your shipment details." }
```

### Common Responses
- Success wrapper:
```json
{
  "success": true,
  "message": "...",
  "data": { ... }
}
```
- Error wrapper:
```json
{
  "success": false,
  "message": "Error details"
}
```

### Tips
- Use a SELLER token for seller→buyer calls, BUYER token for buyer→seller.
- Ensure buyer-seller relationship exists (orders present) or calls will fail with validation errors.
- For large histories, paginate via `page` and `size`.

