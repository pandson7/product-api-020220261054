# Product API Architecture Diagrams

This directory contains AWS architecture diagrams for the Product API project generated based on the technical design specifications.

## Generated Diagrams

### 1. Product API Architecture (`product-api-architecture.png`)
**Overview**: Main system architecture diagram showing all AWS components and their relationships.

**Components**:
- **Client**: End users accessing the API
- **API Gateway**: REST API endpoints (`/products`, `/products/{id}`)
- **Lambda Functions**: 
  - `getProducts`: Handles GET /products requests
  - `getProductById`: Handles GET /products/{id} requests
- **DynamoDB**: ProductSpecifications table for data storage
- **IAM Role**: Lambda execution permissions
- **CloudWatch Logs**: Monitoring and logging

### 2. Product API Sequence Flow (`product-api-sequence.png`)
**Overview**: Step-by-step sequence diagram showing the request/response flow.

**Flow Steps**:
1. Client sends GET request to API Gateway
2. API Gateway validates and routes request to Lambda
3. Lambda function queries DynamoDB table
4. DynamoDB returns product data
5. Lambda formats the response
6. API Gateway returns JSON response to client

### 3. Product API Data Flow & Error Handling (`product-api-dataflow.png`)
**Overview**: Comprehensive diagram showing data flow, error handling, and response types.

**Features**:
- **Request Types**: GET /products and GET /products/{id}
- **Error Handling**: 400 Bad Request, 404 Not Found, 500 Internal Error
- **Success Responses**: 200 OK with JSON data
- **Data Storage**: DynamoDB with 10 sample products
- **Validation**: API Gateway CORS and request validation

## Technical Specifications

### API Endpoints
- `GET /products` - Retrieve all products (returns JSON array)
- `GET /products/{id}` - Retrieve specific product by ID (returns single product object)

### AWS Services Used
- **API Gateway**: REST API with CORS support
- **AWS Lambda**: Node.js 18.x runtime, 512MB memory, 30s timeout
- **DynamoDB**: NoSQL database with flexible JSON schema
- **IAM**: Least privilege access policies
- **CloudWatch**: Logging and monitoring

### Data Model
```json
{
  "product_id": "PROD-001",
  "name": "Product Name",
  "category": "Category",
  "brand": "Brand Name",
  "specifications": {
    "attribute1": "value1",
    "attribute2": "value2"
  },
  "created_at": "2026-02-02T15:56:05.307Z",
  "updated_at": "2026-02-02T15:56:05.307Z"
}
```

## Architecture Benefits

1. **Serverless**: No server management, automatic scaling
2. **Cost-Effective**: Pay-per-request pricing model
3. **Scalable**: Handles traffic spikes automatically
4. **Secure**: IAM-based access control
5. **Monitored**: CloudWatch integration for observability
6. **Fast**: Low-latency responses with DynamoDB

## Error Handling Strategy

- **400 Bad Request**: Invalid request format or parameters
- **404 Not Found**: Product ID not found in database
- **500 Internal Server Error**: Database connection or unexpected errors
- **503 Service Unavailable**: Database connection issues

All diagrams follow AWS architecture best practices and demonstrate a production-ready serverless API design.
