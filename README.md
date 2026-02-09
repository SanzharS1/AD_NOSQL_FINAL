# Mini Food Delivery System

## GitHub Repository

You can find the complete project on GitHub at the following link:

[Mini Food Delivery System - GitHub](https://github.com/SanzharS1/AD_NOSQL_FINAL.git)

## Project Overview

**Project Name**: Mini Food Delivery System  
**Technology Stack**: Node.js, Express, MongoDB, Mongoose, JWT, Swagger, HTML/CSS/JS

This project is a full-stack web application that simulates a food delivery platform.  
It allows customers to browse restaurants and menu items, place orders, and track them.  
Administrators can manage restaurants, menu items, orders, and view analytics.

The project focuses on advanced MongoDB concepts, REST API design, and full-stack integration.

## System Architecture

### High-Level Architecture

The application follows a client–server architecture:

**Frontend** (HTML / CSS / JS)  
        |  
        | REST API (HTTP, JSON)  
        v  
**Backend** (Node.js + Express)  
        |  
        | Mongoose ODM  
        v  
**MongoDB Atlas** (NoSQL Database)

### Components

- **Frontend**: User interface, sends HTTP requests
- **Backend**: Business logic, authentication, validation
- **Database**: Persistent storage (MongoDB collections)

## Data Flow and System Design

- **User interacts with frontend (browser)**
- **Frontend sends HTTP request to backend API**
- **Backend**:
  - validates JWT token (if required)
  - checks user role (admin/user)
  - performs MongoDB query
- **Database returns data**
- **Backend sends JSON response**
- **Frontend updates UI**

This design ensures separation of concerns and scalability.

## Database Documentation

### (Schemas, Collections, Relations explained)

#### Users Collection

**Purpose**: Store system users

**Schema fields**:
- `fullName`
- `email`
- `passwordHash`
- `role`
- `createdAt`

**Relations**:
- One user → many orders (userId in Orders)

#### Restaurants Collection

**Purpose**: Store restaurants

**Schema fields**:
- `name`
- `city`
- `address`
- `phone`
- `deliveryFee`
- `isOpen`
- `createdBy`

**Relations**:
- One restaurant → many menu items
- One restaurant → many orders

#### MenuItems Collection

**Purpose**: Store menu items

**Schema fields**:
- `restaurantId` (reference)
- `name`
- `price`
- `tags` (array)
- `isAvailable`

**Relations**:
- Menu item belongs to one restaurant

#### Orders Collection

**Purpose**: Store user orders

**Schema fields**:
- `userId` (reference)
- `restaurantId` (reference)
- `items` (embedded documents)
- `status`
- `statusHistory`
- `totalPrice`

**Design decision**:
- Menu items are embedded as snapshots to preserve price and name history.

## MongoDB Queries and Operations

### Basic CRUD

- **Create / Read / Update / Delete**:
  - Restaurants
  - Menu Items
  - Orders

### Advanced Update / Delete Operators

- `$set` – update fields
- `$inc` – increase delivery fee
- `$push` – append status history
- `$pull` – remove tag from menu item
- Positional `$` – update specific order item quantity

### Aggregation Pipelines

Used for analytics:

- Top-selling items
- Revenue by day

Stages used:
- `$match`, `$unwind`, `$group`, `$sort`, `$limit`

## API Documentation

### (Endpoints + request/response examples)

#### Authentication

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`

#### Restaurants

- `GET /api/v1/restaurants`
- `GET /api/v1/restaurants/:id`
- `POST /api/v1/restaurants (admin)`
- `PATCH /api/v1/restaurants/:id`
- `PATCH /api/v1/restaurants/:id/inc-fee`
- `DELETE /api/v1/restaurants/:id`

**Example response:**
```json
{
  "_id": "66a1c2...",
  "name": "Coffee House",
  "city": "Astana",
  "deliveryFee": 500,
  "isOpen": true
} 

## Menu Items

### Endpoints:

- **GET /api/v1/menu-items**
- **GET /api/v1/menu-items/:id**
- **POST /api/v1/menu-items** (admin)
- **PATCH /api/v1/menu-items/:id**
- **PATCH /api/v1/menu-items/:id/remove-tag**
- **DELETE /api/v1/menu-items/:id**

## Orders

### Endpoints:

- **POST /api/v1/orders**
- **GET /api/v1/orders/my**
- **GET /api/v1/orders/:id**
- **PATCH /api/v1/orders/:id/cancel**
- **PATCH /api/v1/orders/:id/status**
- **PATCH /api/v1/orders/:id/items/:itemId**
- **DELETE /api/v1/orders/:id**

## Analytics

### Endpoints:

- **GET /api/v1/analytics/top-items**
- **GET /api/v1/analytics/revenue-by-day**

## Indexing and Optimization Strategy

Indexes are used to improve performance:

- **Restaurants**: `{ city, isOpen }`
- **MenuItems**: `{ restaurantId, isAvailable, price }`
- **Orders**: `{ userId, createdAt }`

Indexes significantly reduce query execution time on filtering and sorting.

## Contribution of Each Student

| Student Name       | Contribution                                                                 |
|---------------------|------------------------------------------------------|
| **Sanzhar Sabyrov** | Backend, MongoDB schemas, API, aggregation,    security                       |
| **Aruana Zhaksylyk**| Frontend UI, API integration, testing, documentation                        |

## Conclusion

This **Mini Food Delivery System** successfully fulfills all project requirements and demonstrates advanced MongoDB capabilities, RESTful API design, and full-stack integration.

