# Technical Design Document

## Architecture Overview

The Product API system follows a serverless architecture using AWS services to provide a scalable and cost-effective solution for product data management and retrieval.

## System Components

### 1. API Gateway
- **Purpose**: Expose REST endpoints for product operations
- **Endpoints**:
  - `GET /products` - Retrieve all products
  - `GET /products/{id}` - Retrieve specific product by ID
- **Features**: Request validation, throttling, CORS support

### 2. AWS Lambda Functions
- **Runtime**: Node.js 18.x
- **Functions**:
  - `getProducts` - Handles GET /products requests
  - `getProductById` - Handles GET /products/{id} requests
- **Configuration**: 512MB memory, 30-second timeout

### 3. DynamoDB Table
- **Table Name**: `ProductSpecifications`
- **Primary Key**: `product_id` (String)
- **Attributes**: Flexible JSON schema supporting:
  - `product_id` (String) - Unique identifier
  - `name` (String) - Product name
  - `category` (String) - Product category
  - `brand` (String) - Product brand
  - `specifications` (Map) - Flexible attributes
  - `created_at` (String) - ISO timestamp
  - `updated_at` (String) - ISO timestamp

### 4. IAM Roles and Policies
- **Lambda Execution Role**: Basic execution permissions + DynamoDB read access
- **API Gateway Role**: CloudWatch logging permissions

## Data Model

### Product Schema
```json
{
  "product_id": "PROD-001",
  "name": "Wireless Bluetooth Headphones",
  "category": "Electronics",
  "brand": "TechBrand",
  "specifications": {
    "color": "Black",
    "battery_life": "20 hours",
    "connectivity": "Bluetooth 5.0",
    "weight": "250g",
    "price": 99.99
  },
  "created_at": "2026-02-02T15:56:05.307Z",
  "updated_at": "2026-02-02T15:56:05.307Z"
}
```

## API Specifications

### GET /products
- **Description**: Retrieve all products
- **Response**: Array of product objects
- **Status Codes**: 200 (Success), 500 (Internal Error)

### GET /products/{id}
- **Description**: Retrieve specific product by ID
- **Parameters**: `id` (path parameter)
- **Response**: Single product object
- **Status Codes**: 200 (Success), 404 (Not Found), 500 (Internal Error)

## Sequence Diagrams

### Product Retrieval Flow
```
Client -> API Gateway -> Lambda Function -> DynamoDB -> Lambda Function -> API Gateway -> Client
```

1. Client sends GET request to API Gateway
2. API Gateway validates request and forwards to Lambda
3. Lambda function queries DynamoDB table
4. DynamoDB returns product data
5. Lambda processes and formats response
6. API Gateway returns JSON response to client

## Infrastructure as Code

### CDK Stack Components
- **API Gateway**: REST API with resource definitions
- **Lambda Functions**: Deployment packages with environment variables
- **DynamoDB Table**: Table definition with provisioned capacity
- **IAM Roles**: Least privilege access policies

## Sample Data Structure

The system will include 10 sample products across different categories:
- Electronics (smartphones, headphones, laptops)
- Clothing (shirts, shoes, accessories)
- Books (fiction, technical, educational)
- Home & Garden (furniture, tools, decor)

## Error Handling

### Lambda Function Error Handling
- Database connection errors: Return 503 Service Unavailable
- Invalid product ID format: Return 400 Bad Request
- Product not found: Return 404 Not Found
- Unexpected errors: Return 500 Internal Server Error

### API Gateway Error Handling
- Rate limiting: Return 429 Too Many Requests
- Invalid request format: Return 400 Bad Request
- Authentication errors: Return 401 Unauthorized

## Performance Considerations

- **DynamoDB**: On-demand billing mode for cost optimization
- **Lambda**: Provisioned concurrency for consistent performance
- **API Gateway**: Caching disabled for real-time data access
- **Monitoring**: CloudWatch metrics and alarms for system health

## Security Considerations

- **API Gateway**: CORS configuration for web client access
- **Lambda**: Environment variables for configuration
- **DynamoDB**: Encryption at rest enabled
- **IAM**: Least privilege access principles
