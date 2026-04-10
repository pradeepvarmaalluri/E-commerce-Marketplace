# Messaging Service

A professional microservice for handling messaging functionality in the E-commerce marketplace application.

## Features

- **Send Messages**: Send messages between users with validation
- **Conversation Management**: Retrieve conversations between users with pagination
- **Message Status**: Mark messages as read/unread
- **Pagination Support**: Efficient pagination for large message lists
- **User Validation**: Validates user existence before operations
- **Professional Error Handling**: Comprehensive exception handling with proper HTTP status codes
- **JDBC Template**: Uses JDBC Template for database operations instead of JPA
- **Single Database**: Uses the shared `ecommerce_db` database
- **Security**: JWT-based authentication
- **Logging**: Comprehensive logging for monitoring and debugging

## API Endpoints

### Send Message
```
POST /api/v1/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "recipientId": 123,
  "messageContent": "Hello, how are you?"
}
```

### Get User Messages (Paginated)
```
GET /api/v1/messages?page=0&size=20&sortBy=timestamp&sortDirection=DESC
Authorization: Bearer <token>
```

### Get Conversation (Paginated)
```
GET /api/v1/messages/conversation/{recipientId}?page=0&size=20
Authorization: Bearer <token>
```

### Get Full Conversation
```
GET /api/v1/messages/conversation/{recipientId}/full
Authorization: Bearer <token>
```

### Get Unread Messages
```
GET /api/v1/messages/unread
Authorization: Bearer <token>
```

### Get Message by ID
```
GET /api/v1/messages/{messageId}
Authorization: Bearer <token>
```

### Mark Message as Read
```
PUT /api/v1/messages/{messageId}/read
Authorization: Bearer <token>
```

### Mark Message as Read (with body)
```
PUT /api/v1/messages/read
Authorization: Bearer <token>
Content-Type: application/json

{
  "messageId": 123,
  "isRead": true
}
```

## Database Schema

The service uses the `messages` table in the `ecommerce_db` database:

```sql
CREATE TABLE messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sender_id BIGINT NOT NULL,
    recipient_id BIGINT NOT NULL,
    message_content TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_read BOOLEAN DEFAULT FALSE,
    INDEX idx_sender_recipient (sender_id, recipient_id),
    INDEX idx_recipient_read (recipient_id, is_read),
    INDEX idx_timestamp (timestamp)
);
```

## Configuration

### Application Properties
```yaml
server:
  port: 8086

spring:
  application:
    name: messaging-service
  datasource:
    url: jdbc:mysql://localhost:3306/ecommerce_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
    username: root
    password: password
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000

eureka:
  client:
    serviceUrl:
      defaultZone: http://localhost:8761/eureka/

jwt:
  secret: your-jwt-secret
```

## Dependencies

- Spring Boot 3.4.9
- Spring Web
- Spring JDBC
- HikariCP (Connection Pool)
- MySQL Connector
- Lombok
- Spring Validation
- JWT (jjwt)
- Spring Cloud Netflix Eureka Client

## Professional Features

1. **Connection Pool Management**: Uses HikariCP for efficient database connection management
2. **Pagination**: Built-in pagination support for all list endpoints
3. **Validation**: Comprehensive input validation with custom error messages
4. **Error Handling**: Professional exception handling with proper HTTP status codes
5. **Logging**: Structured logging with SLF4J
6. **Security**: JWT-based authentication and authorization
7. **Performance**: Optimized SQL queries with proper indexing
8. **Monitoring**: Application startup logging with endpoint information
9. **CORS Support**: Cross-origin resource sharing configuration
10. **Transaction Management**: Proper transaction handling for data consistency

## Error Responses

All error responses follow a consistent format:

```json
{
  "success": false,
  "message": "Error description",
  "data": null,
  "timestamp": "2024-01-01T12:00:00"
}
```

## Success Responses

All success responses follow a consistent format:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "timestamp": "2024-01-01T12:00:00"
}
```

## Running the Service

1. Ensure MySQL database is running with `ecommerce_db` database
2. Ensure Eureka Server is running on port 8761
3. Run the application:
   ```bash
   mvn spring-boot:run
   ```

The service will register with Eureka and be available on port 8086.
