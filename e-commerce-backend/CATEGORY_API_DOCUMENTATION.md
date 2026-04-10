# Category Management API Documentation

## Overview
This document describes the enhanced category management API endpoints for the e-commerce backend. The category system supports hierarchical structures with parent-child relationships, tree views, and professional category management features.

## Base URL
```
/api/categories
```

## Data Models

### CategoryDto
```json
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
  "productCount": 150
}
```

### Category Entity Fields
- `id`: Unique identifier (auto-generated)
- `name`: Category name (required, 2-100 characters)
- `description`: Optional description (max 500 characters)
- `imageUrl`: Optional image URL
- `parentId`: ID of parent category (null for root categories)
- `parentName`: Name of parent category (for display purposes)
- `children`: Array of child categories (for tree structure)
- `level`: Depth level in hierarchy (0 for root categories)
- `isActive`: Whether category is active (default: true)
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp
- `productCount`: Number of products in this category

## API Endpoints

### 1. Create Category
**POST** `/api/categories`

Creates a new category.

**Request Body:**
```json
{
  "name": "Electronics",
  "description": "Electronic devices and accessories",
  "imageUrl": "https://example.com/electronics.jpg",
  "parentId": null,
  "isActive": true
}
```

**Response:**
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

**Validation Rules:**
- Name is required and must be 2-100 characters
- Duplicate names are not allowed at the same level
- Parent category must exist and be active

### 2. Get All Categories
**GET** `/api/categories`

Retrieves all active categories in a flat list.

**Response:**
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
      "productCount": 150
    }
  ]
}
```

### 3. Get Category by ID
**GET** `/api/categories/{id}`

Retrieves a specific category by its ID.

**Path Parameters:**
- `id`: Category ID (required)

**Response:**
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
    "productCount": 150
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Category not found with id: 999",
  "data": null
}
```

### 4. Update Category
**PUT** `/api/categories/{id}`

Updates an existing category.

**Path Parameters:**
- `id`: Category ID (required)

**Request Body:**
```json
{
  "name": "Electronics & Gadgets",
  "description": "Updated description for electronic devices",
  "imageUrl": "https://example.com/electronics-updated.jpg",
  "parentId": null,
  "isActive": true
}
```

**Response:**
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
    "productCount": 150
  }
}
```

**Validation Rules:**
- Name is required and must be 2-100 characters
- Duplicate names are not allowed at the same level (excluding current category)
- Cannot set category as its own parent
- Circular references are prevented

### 5. Delete Category
**DELETE** `/api/categories/{id}`

Soft deletes a category (sets isActive to false).

**Path Parameters:**
- `id`: Category ID (required)

**Response:**
```json
{
  "success": true,
  "message": "Category deleted successfully.",
  "data": null
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Cannot delete category with active children. Please delete or move children first.",
  "data": null
}
```

**Validation Rules:**
- Category must exist and be active
- Cannot delete categories with active children
- Cannot delete categories with products (if implemented)

### 6. Get Category Tree
**GET** `/api/categories/tree`

Retrieves the complete category hierarchy as a tree structure.

**Response:**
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
              "productCount": 25
            }
          ],
          "level": 1,
          "isActive": true,
          "createdAt": "2024-01-01T10:00:00",
          "updatedAt": "2024-01-01T10:00:00",
          "productCount": 50
        }
      ],
      "level": 0,
      "isActive": true,
      "createdAt": "2024-01-01T10:00:00",
      "updatedAt": "2024-01-01T10:00:00",
      "productCount": 150
    }
  ]
}
```

### 7. Get Category Tree by Parent
**GET** `/api/categories/tree/{parentId}`

Retrieves the category tree starting from a specific parent category.

**Path Parameters:**
- `parentId`: Parent category ID (required)

**Response:**
Same structure as the full category tree, but starting from the specified parent.

### 8. Get Root Categories
**GET** `/api/categories/root`

Retrieves only the root categories (categories without parents).

**Response:**
Same structure as the full category tree, but only root categories.

## Error Handling

### Common Error Responses

**400 Bad Request:**
```json
{
  "success": false,
  "message": "Validation error message",
  "data": null
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Category not found with id: {id}",
  "data": null
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "message": "Internal server error",
  "data": null
}
```

### Business Logic Errors

**Duplicate Category Name:**
```json
{
  "success": false,
  "message": "Category with name 'Electronics' already exists at this level",
  "data": null
}
```

**Circular Reference:**
```json
{
  "success": false,
  "message": "Cannot set parent: would create circular reference",
  "data": null
}
```

**Cannot Delete with Children:**
```json
{
  "success": false,
  "message": "Cannot delete category with active children. Please delete or move children first.",
  "data": null
}
```

## Features

### Professional Category Management
- **Hierarchical Structure**: Support for unlimited depth category trees
- **Soft Delete**: Categories are soft deleted to maintain data integrity
- **Validation**: Comprehensive validation for all operations
- **Circular Reference Prevention**: Prevents invalid category hierarchies
- **Duplicate Prevention**: Prevents duplicate category names at the same level
- **Tree Views**: Multiple ways to view category hierarchies
- **Audit Trail**: Created and updated timestamps
- **Active Status**: Categories can be activated/deactivated

### Performance Optimizations
- **Lazy Loading**: Parent-child relationships use lazy loading
- **Efficient Queries**: Custom repository methods for optimal performance
- **Tree Building**: Efficient recursive tree building algorithm

### Security Features
- **Input Validation**: Comprehensive input validation and sanitization
- **Business Logic Validation**: Prevents invalid operations
- **Error Handling**: Proper error responses without sensitive information

## Usage Examples

### Creating a Category Hierarchy
1. Create root category: `POST /api/categories` with `parentId: null`
2. Create subcategory: `POST /api/categories` with `parentId: {rootId}`
3. Create sub-subcategory: `POST /api/categories` with `parentId: {subId}`

### Viewing Categories
- Flat list: `GET /api/categories`
- Tree view: `GET /api/categories/tree`
- Specific category: `GET /api/categories/{id}`
- Subtree: `GET /api/categories/tree/{parentId}`

### Managing Categories
- Update: `PUT /api/categories/{id}`
- Delete: `DELETE /api/categories/{id}` (soft delete)

## Database Schema

The category table includes the following columns:
- `id`: Primary key (auto-increment)
- `name`: Category name (varchar, not null)
- `description`: Category description (varchar, nullable)
- `image_url`: Image URL (varchar, nullable)
- `parent_id`: Foreign key to parent category (nullable)
- `is_active`: Active status (boolean, default true)
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

## Notes

- All timestamps are in UTC
- Category names are case-sensitive
- The system supports unlimited hierarchy depth
- Soft delete preserves data integrity
- Circular references are automatically prevented
- Product count is calculated dynamically (if Product entity is linked)
