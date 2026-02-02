import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';
import * as path from 'path';

export class ProductApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // DynamoDB Table
    const table = new dynamodb.Table(this, 'ProductSpecifications020220261054', {
      tableName: 'ProductSpecifications020220261054',
      partitionKey: { name: 'product_id', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY
    });

    // Enable auto scaling
    table.autoScaleReadCapacity({
      minCapacity: 1,
      maxCapacity: 10
    });
    table.autoScaleWriteCapacity({
      minCapacity: 1,
      maxCapacity: 10
    });

    // Lambda Functions
    const getProductsFunction = new lambda.Function(this, 'GetProductsFunction020220261054', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'getProducts.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../src/lambda')),
      environment: {
        TABLE_NAME: table.tableName
      },
      timeout: cdk.Duration.seconds(30),
      memorySize: 512
    });

    const getProductByIdFunction = new lambda.Function(this, 'GetProductByIdFunction020220261054', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'getProductById.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../src/lambda')),
      environment: {
        TABLE_NAME: table.tableName
      },
      timeout: cdk.Duration.seconds(30),
      memorySize: 512
    });

    // Grant DynamoDB permissions
    table.grantReadData(getProductsFunction);
    table.grantReadData(getProductByIdFunction);

    // API Gateway
    const api = new apigateway.RestApi(this, 'ProductApi020220261054', {
      restApiName: 'Product API 020220261054',
      description: 'API for accessing product specifications',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization']
      }
    });

    // API Resources
    const products = api.root.addResource('products');
    products.addMethod('GET', new apigateway.LambdaIntegration(getProductsFunction));

    const productById = products.addResource('{id}');
    productById.addMethod('GET', new apigateway.LambdaIntegration(getProductByIdFunction));

    // Data Population Lambda
    const populateDataFunction = new lambda.Function(this, 'PopulateDataFunction020220261054', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'populateData.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../src/lambda')),
      environment: {
        TABLE_NAME: table.tableName
      },
      timeout: cdk.Duration.seconds(60),
      memorySize: 512
    });

    table.grantWriteData(populateDataFunction);

    // Custom Resource to populate data
    const populateDataProvider = new cdk.custom_resources.Provider(this, 'PopulateDataProvider020220261054', {
      onEventHandler: populateDataFunction
    });

    new cdk.CustomResource(this, 'PopulateDataResource020220261054', {
      serviceToken: populateDataProvider.serviceToken
    });

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'Product API URL'
    });

    new cdk.CfnOutput(this, 'TableName', {
      value: table.tableName,
      description: 'DynamoDB Table Name'
    });
  }
}
