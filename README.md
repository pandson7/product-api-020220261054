# Product API Project

A serverless AWS solution for accessing product specifications stored in DynamoDB with flexible JSON schema support.

## Architecture

- **API Gateway**: REST API with CORS support
- **AWS Lambda**: Node.js 22.x functions for API endpoints
- **DynamoDB**: NoSQL database with flexible JSON schema
- **CDK**: Infrastructure as Code deployment

## API Endpoints

### Base URL
```
https://6zuyeveiy7.execute-api.us-east-1.amazonaws.com/prod/
```

### GET /products
Retrieve all products from the database.

**Response:**
```json
{
  "products": [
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
      "created_at": "2026-02-02T16:03:56.231Z",
      "updated_at": "2026-02-02T16:03:56.231Z"
    }
  ],
  "count": 10
}
```

### GET /products/{id}
Retrieve a specific product by ID.

**Parameters:**
- `id` (path): Product ID (e.g., PROD-001)

**Response (Success):**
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
  "created_at": "2026-02-02T16:03:56.231Z",
  "updated_at": "2026-02-02T16:03:56.231Z"
}
```

**Response (Not Found):**
```json
{
  "error": "Not Found",
  "message": "Product with ID INVALID-ID not found"
}
```

## Sample Data

The system includes 10 sample products across different categories:

1. **PROD-001**: Wireless Bluetooth Headphones (Electronics)
2. **PROD-002**: Cotton T-Shirt (Clothing)
3. **PROD-003**: JavaScript Programming Guide (Books)
4. **PROD-004**: Smartphone Pro Max (Electronics)
5. **PROD-005**: Running Shoes (Clothing)
6. **PROD-006**: Coffee Table (Home & Garden)
7. **PROD-007**: Gaming Laptop (Electronics)
8. **PROD-008**: Cooking Essentials (Books)
9. **PROD-009**: Garden Tool Set (Home & Garden)
10. **PROD-010**: Leather Wallet (Clothing)

## Testing

### Manual Testing with curl

```bash
# Get all products
curl "https://6zuyeveiy7.execute-api.us-east-1.amazonaws.com/prod/products"

# Get specific product
curl "https://6zuyeveiy7.execute-api.us-east-1.amazonaws.com/prod/products/PROD-001"

# Test 404 error
curl "https://6zuyeveiy7.execute-api.us-east-1.amazonaws.com/prod/products/INVALID-ID"
```

### Automated Testing

Run the comprehensive test suite:

```bash
node test-api.js
```

The test script validates:
- ✅ All endpoints return correct status codes
- ✅ Response times are under 2 seconds
- ✅ CORS headers are properly configured
- ✅ JSON response format is correct
- ✅ Error handling works as expected

## Deployment

### Prerequisites

- AWS CLI configured with appropriate permissions
- Node.js 18+ installed
- CDK CLI installed (`npm install -g aws-cdk`)

### Deploy Infrastructure

```bash
cd cdk-app

# Set environment variables
export CDK_DEFAULT_ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
export CDK_DEFAULT_REGION=$(aws configure get region || echo "us-east-1")

# Install dependencies
npm install

# Deploy stack
npx cdk deploy --require-approval never
```

### Clean Up

To remove all resources:

```bash
cd cdk-app
npx cdk destroy --force
```

## AWS Resources Created

- **DynamoDB Table**: `ProductSpecifications020220261054`
- **Lambda Functions**: 
  - `GetProductsFunction020220261054`
  - `GetProductByIdFunction020220261054`
  - `PopulateDataFunction020220261054`
- **API Gateway**: `Product API 020220261054`
- **IAM Roles**: Least privilege access for Lambda functions
- **CloudWatch Logs**: Automatic logging for all functions

## Performance

- **Response Time**: < 2 seconds (typically 50-600ms)
- **Throughput**: Scales automatically with AWS Lambda
- **Availability**: 99.9% SLA with AWS managed services
- **Cost**: Pay-per-request pricing model

## Security Features

- **CORS**: Configured for web client access
- **IAM**: Least privilege access policies
- **Encryption**: DynamoDB encryption at rest
- **API Gateway**: Built-in DDoS protection and throttling

## Troubleshooting

### Common Issues

1. **API returns 502/503 errors**
   - Check Lambda function logs in CloudWatch
   - Verify DynamoDB table exists and is accessible

2. **CORS errors in browser**
   - API includes proper CORS headers
   - Verify preflight OPTIONS requests are working

3. **Slow response times**
   - Check DynamoDB read capacity settings
   - Monitor Lambda cold starts in CloudWatch

### Monitoring

- **CloudWatch Metrics**: Monitor API Gateway and Lambda metrics
- **CloudWatch Logs**: Check function execution logs
- **DynamoDB Metrics**: Monitor read/write capacity utilization

## Development

### Project Structure

```
product-api-020220261054/
├── cdk-app/                    # CDK infrastructure code
│   ├── lib/
│   │   └── product-api-stack.ts
│   ├── src/lambda/             # Lambda function code
│   │   ├── getProducts.js
│   │   ├── getProductById.js
│   │   ├── populateData.js
│   │   └── package.json
│   └── bin/
│       └── cdk-app.ts
├── test-api.js                 # API testing script
└── README.md                   # This file
```

### Adding New Products

Products can be added directly to DynamoDB or by modifying the `populateData.js` function and redeploying.

### Extending the API

To add new endpoints:
1. Create new Lambda function in `src/lambda/`
2. Add function to CDK stack in `lib/product-api-stack.ts`
3. Add API Gateway method and integration
4. Deploy with `npx cdk deploy`
