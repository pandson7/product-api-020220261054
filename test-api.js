#!/usr/bin/env node

const https = require('https');

const API_BASE_URL = 'https://6zuyeveiy7.execute-api.us-east-1.amazonaws.com/prod';

function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    
    https.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        const endTime = Date.now();
        const responseTime = endTime - startTime;
        
        try {
          const jsonData = JSON.parse(data);
          resolve({
            statusCode: res.statusCode,
            responseTime,
            data: jsonData,
            headers: res.headers
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            responseTime,
            data: data,
            headers: res.headers,
            parseError: error.message
          });
        }
      });
    }).on('error', (error) => {
      reject(error);
    });
  });
}

async function runTests() {
  console.log('🚀 Starting Product API Tests\n');
  console.log(`API Base URL: ${API_BASE_URL}\n`);
  
  const tests = [
    {
      name: 'GET /products - Retrieve all products',
      url: `${API_BASE_URL}/products`,
      expectedStatus: 200,
      validate: (response) => {
        return response.data.products && 
               Array.isArray(response.data.products) && 
               response.data.products.length === 10 &&
               response.data.count === 10;
      }
    },
    {
      name: 'GET /products/PROD-001 - Retrieve specific product',
      url: `${API_BASE_URL}/products/PROD-001`,
      expectedStatus: 200,
      validate: (response) => {
        return response.data.product_id === 'PROD-001' &&
               response.data.name === 'Wireless Bluetooth Headphones' &&
               response.data.category === 'Electronics' &&
               response.data.brand === 'TechBrand';
      }
    },
    {
      name: 'GET /products/PROD-005 - Retrieve another specific product',
      url: `${API_BASE_URL}/products/PROD-005`,
      expectedStatus: 200,
      validate: (response) => {
        return response.data.product_id === 'PROD-005' &&
               response.data.name === 'Running Shoes' &&
               response.data.category === 'Clothing';
      }
    },
    {
      name: 'GET /products/INVALID-ID - Test 404 error',
      url: `${API_BASE_URL}/products/INVALID-ID`,
      expectedStatus: 404,
      validate: (response) => {
        return response.data.error === 'Not Found' &&
               response.data.message.includes('INVALID-ID not found');
      }
    },
    {
      name: 'GET /products/PROD-999 - Test another 404 error',
      url: `${API_BASE_URL}/products/PROD-999`,
      expectedStatus: 404,
      validate: (response) => {
        return response.data.error === 'Not Found';
      }
    }
  ];
  
  let passedTests = 0;
  let totalTests = tests.length;
  
  for (const test of tests) {
    try {
      console.log(`📋 ${test.name}`);
      const response = await makeRequest(test.url);
      
      // Check status code
      const statusMatch = response.statusCode === test.expectedStatus;
      
      // Check response time (should be under 2 seconds as per requirements)
      const responseTimeOk = response.responseTime < 2000;
      
      // Check CORS headers
      const corsHeaders = response.headers['access-control-allow-origin'] === '*';
      
      // Run custom validation
      const customValidation = test.validate ? test.validate(response) : true;
      
      const testPassed = statusMatch && responseTimeOk && corsHeaders && customValidation;
      
      if (testPassed) {
        console.log(`   ✅ PASSED`);
        console.log(`   📊 Status: ${response.statusCode}, Time: ${response.responseTime}ms`);
        passedTests++;
      } else {
        console.log(`   ❌ FAILED`);
        console.log(`   📊 Status: ${response.statusCode} (expected: ${test.expectedStatus})`);
        console.log(`   ⏱️  Response Time: ${response.responseTime}ms (should be < 2000ms)`);
        console.log(`   🌐 CORS Headers: ${corsHeaders ? 'OK' : 'MISSING'}`);
        console.log(`   ✔️  Custom Validation: ${customValidation ? 'PASSED' : 'FAILED'}`);
        
        if (response.parseError) {
          console.log(`   ⚠️  Parse Error: ${response.parseError}`);
        }
      }
      
      console.log('');
      
    } catch (error) {
      console.log(`   ❌ FAILED - Network Error: ${error.message}\n`);
    }
  }
  
  // Summary
  console.log('📈 Test Summary');
  console.log('================');
  console.log(`Total Tests: ${totalTests}`);
  console.log(`Passed: ${passedTests}`);
  console.log(`Failed: ${totalTests - passedTests}`);
  console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
  
  if (passedTests === totalTests) {
    console.log('\n🎉 All tests passed! API is working correctly.');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some tests failed. Please check the API implementation.');
    process.exit(1);
  }
}

// Run the tests
runTests().catch(console.error);
