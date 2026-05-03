# AutoPartHub Backend API Documentation

## Overview

Complete RESTful API for the AutoPartHub marketplace platform. All endpoints return JSON responses.

## Base URL
```
http://localhost:5000/api
```

## Response Format

### Success Response
```json
{
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

### Error Response
```json
{
  "error": "Error message",
  "status": 400
}
```

---

## 1. Vehicles API

### Create Vehicle
```
POST /vehicles
Content-Type: application/json

{
  "make": "Toyota",
  "model": "Corolla",
  "year": 2023,
  "engine": "1.8L",
  "fuelType": "Petrol",
  "transmission": "Automatic"
}

Response: 201 Created
{
  "message": "Vehicle created successfully",
  "vehicle": { id, make, model, year, ... }
}
```

### Get All Vehicles
```
GET /vehicles

Response: 200 OK
[
  { id, make, model, year, ... },
  ...
]
```

### Get Vehicle by ID
```
GET /vehicles/:id

Response: 200 OK
{ id, make, model, year, ... }
```

### Update Vehicle
```
PUT /vehicles/:id
Content-Type: application/json

{
  "make": "Honda",
  "model": "City",
  "year": 2024
}

Response: 200 OK
```

### Delete Vehicle
```
DELETE /vehicles/:id

Response: 200 OK
{ "message": "Vehicle deleted successfully" }
```

### Search Vehicles
```
GET /vehicles/search?make=Toyota&model=Corolla&year=2023

Response: 200 OK
[{ ... }]
```

---

## 2. Categories API

### Create Category
```
POST /categories
Content-Type: application/json

{
  "name": "Engine Parts",
  "description": "All engine-related spare parts",
  "image": "url",
  "icon": "icon_url",
  "parentCategory": null
}

Response: 201 Created
```

### Get All Categories
```
GET /categories

Response: 200 OK
[{ id, name, description, ... }]
```

### Get Category by ID
```
GET /categories/:id

Response: 200 OK
{ id, name, description, ... }
```

### Update Category
```
PUT /categories/:id
Content-Type: application/json
```

### Delete Category
```
DELETE /categories/:id
```

### Get Subcategories
```
GET /categories/:id/subcategories

Response: 200 OK
[{ subcategory objects }]
```

---

## 3. Suppliers API

### Register Supplier
```
POST /suppliers/register
Content-Type: application/json

{
  "businessName": "AutoParts Co",
  "email": "supplier@company.com",
  "password": "password123",
  "phone": "1234567890",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "zipCode": "10001",
  "country": "USA",
  "businessLicense": "LICENSE_NUMBER"
}

Response: 201 Created
{
  "message": "Supplier registered successfully",
  "token": "JWT_TOKEN",
  "supplier": { id, businessName, email }
}
```

### Login Supplier
```
POST /suppliers/login
Content-Type: application/json

{
  "email": "supplier@company.com",
  "password": "password123"
}

Response: 200 OK
{
  "message": "Login successful",
  "token": "JWT_TOKEN",
  "supplier": { id, businessName, email }
}
```

### Get All Suppliers (Verified Only)
```
GET /suppliers

Response: 200 OK
[
  {
    id, businessName, email, phone, address, city, state,
    zipCode, country, rating, totalReviews, totalSales,
    verificationStatus, image, isActive, createdAt
  }
]
```

### Get Supplier by ID
```
GET /suppliers/:id

Response: 200 OK
{ supplier details without password }
```

### Update Supplier
```
PUT /suppliers/:id
Authorization: Bearer JWT_TOKEN
Content-Type: application/json

{
  "businessName": "New Name",
  "phone": "9876543210",
  "address": "New Address",
  "city": "Mumbai",
  "state": "MH",
  "zipCode": "400001",
  "country": "India",
  "image": "profile_image_url"
}

Response: 200 OK
```

### Delete Supplier
```
DELETE /suppliers/:id

Response: 200 OK
```

### Get Supplier Dashboard
```
GET /suppliers/dashboard
Authorization: Bearer JWT_TOKEN

Response: 200 OK
{ full supplier details }
```

---

## 4. Spare Parts API

### Create Spare Part
```
POST /spare-parts
Content-Type: application/json

{
  "name": "Air Filter",
  "description": "High-quality air filter",
  "sku": "AF-2023-001",
  "category": "CATEGORY_ID",
  "supplier": "SUPPLIER_ID",
  "price": 250,
  "originalPrice": 300,
  "condition": "new",
  "fitments": [
    { make: "Toyota", model: "Corolla", year: 2023 }
  ],
  "brand": "Bosch",
  "warranty": "1 year"
}

Response: 201 Created
```

### Get All Spare Parts
```
GET /spare-parts?category=ID&supplier=ID&condition=new&minPrice=100&maxPrice=500&search=filter

Response: 200 OK
[
  {
    id, name, description, sku, category, supplier,
    price, originalPrice, condition, fitments, images,
    inStock, rating, reviews, brand, warranty, createdAt
  }
]
```

### Get Spare Part by ID
```
GET /spare-parts/:id

Response: 200 OK
{ full part details with populated category and supplier }
```

### Update Spare Part
```
PUT /spare-parts/:id
Content-Type: application/json

{
  "name": "New Name",
  "price": 280,
  "inStock": true,
  "warranty": "2 years"
}

Response: 200 OK
```

### Delete Spare Part
```
DELETE /spare-parts/:id

Response: 200 OK
```

### Add Images
```
POST /spare-parts/:id/images
Content-Type: multipart/form-data

[Files to upload]

Response: 200 OK
```

### Add Review
```
POST /spare-parts/:id/reviews
Content-Type: application/json

{
  "user": "John Doe",
  "rating": 5,
  "comment": "Excellent product!"
}

Response: 200 OK
```

### Get Parts by Vehicle
```
GET /spare-parts/vehicle/fitment?make=Toyota&model=Corolla&year=2023

Response: 200 OK
[compatible parts]
```

---

## 5. Inventory API

### Create Inventory
```
POST /inventory
Content-Type: application/json

{
  "part": "PART_ID",
  "supplier": "SUPPLIER_ID",
  "quantity": 100,
  "minimumThreshold": 10,
  "location": "Warehouse A"
}

Response: 201 Created
```

### Get All Inventory
```
GET /inventory?supplier=ID&isLowStock=true

Response: 200 OK
[
  {
    id, part, supplier, quantity, minimumThreshold,
    location, lastUpdated, lastRestocked, incoming,
    sold, isLowStock
  }
]
```

### Get Inventory by ID
```
GET /inventory/:id

Response: 200 OK
{ inventory details }
```

### Update Inventory
```
PUT /inventory/:id
Content-Type: application/json

{
  "quantity": 150,
  "minimumThreshold": 15,
  "location": "Warehouse B"
}

Response: 200 OK
```

### Reduce Stock
```
POST /inventory/:id/reduce
Content-Type: application/json

{
  "quantity": 5
}

Response: 200 OK
{ inventory after reduction }
```

### Add Incoming Stock
```
POST /inventory/:id/add-stock
Content-Type: application/json

{
  "quantity": 50,
  "expectedDate": "2024-01-15",
  "shipmentId": "SHIP-001"
}

Response: 200 OK
```

### Receive Stock
```
POST /inventory/:id/receive
Content-Type: application/json

{
  "shipmentId": "SHIP-001"
}

Response: 200 OK
{ updated inventory with received quantity }
```

### Get Low Stock Alerts
```
GET /inventory/alerts/low-stock

Response: 200 OK
[inventory items below threshold]
```

### Delete Inventory
```
DELETE /inventory/:id

Response: 200 OK
```

---

## 6. Orders API

### Create Order
```
POST /orders
Content-Type: application/json

{
  "customer": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "address": "123 Main St",
    "city": "Mumbai",
    "state": "MH",
    "zipCode": "400001",
    "country": "India"
  },
  "items": [
    {
      "part": "PART_ID",
      "supplier": "SUPPLIER_ID",
      "quantity": 2,
      "price": 250,
      "subtotal": 500
    }
  ],
  "subtotal": 500,
  "tax": 50,
  "shipping": 100,
  "paymentMethod": "credit_card"
}

Response: 201 Created
{
  "message": "Order created successfully",
  "order": { orderNumber, ...full details }
}
```

### Get All Orders
```
GET /orders?status=pending&supplierId=ID

Response: 200 OK
[
  {
    id, orderNumber, customer, items, subtotal, tax,
    shipping, total, status, paymentStatus, createdAt,
    updatedAt, trackingNumber
  }
]
```

### Get Order by ID
```
GET /orders/:id

Response: 200 OK
{ full order details with populated items }
```

### Update Order Status
```
PUT /orders/:id/status
Content-Type: application/json

{
  "status": "dispatched",
  "trackingNumber": "TRACK-123456"
}

Response: 200 OK
{ updated order }
```

### Update Payment Status
```
PUT /orders/:id/payment
Content-Type: application/json

{
  "paymentStatus": "completed",
  "transactionId": "TXN-12345"
}

Response: 200 OK
```

### Cancel Order
```
POST /orders/:id/cancel
Content-Type: application/json

{
  "reason": "Customer requested cancellation"
}

Response: 200 OK
{ cancelled order }
```

### Get Orders by Customer
```
GET /orders/customer/orders?customerEmail=john@example.com

Response: 200 OK
[customer's orders sorted by date]
```

### Get Dashboard Statistics
```
GET /orders/dashboard/stats

Response: 200 OK
{
  "totalOrders": 150,
  "pendingOrders": 10,
  "completedOrders": 140,
  "totalRevenue": 125000
}
```

### Delete Order
```
DELETE /orders/:id

Response: 200 OK
```

---

## Authentication

All protected endpoints require:
```
Authorization: Bearer JWT_TOKEN
```

Tokens are obtained from:
- `POST /suppliers/register`
- `POST /suppliers/login`

Token is valid for 7 days.

---

## Error Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 404 | Not Found |
| 500 | Server Error |

---

## Rate Limiting

No rate limiting currently implemented. Implement if needed.

---

## CORS

Configured to accept requests from any origin. Update in production.

---

## File Upload

Supported for:
- Product images: `/spare-parts/:id/images`
- Store in: `/server/uploads`

---

## Pagination

Not yet implemented. Add if handling large datasets.

---

## Version

API Version: 1.0.0
Last Updated: May 2, 2026
