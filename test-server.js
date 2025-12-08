/**
 * Quick test script to verify server and CORS configuration
 * Run with: node test-server.js
 */

const API_URL = process.env.API_URL || 'http://localhost:5000/api';

async function testEndpoint(name, url, options = {}) {
  console.log(`\n🧪 Testing: ${name}`);
  console.log(`   URL: ${url}`);
  
  try {
    const response = await fetch(url, options);
    const data = await response.text();
    
    console.log(`   ✅ Status: ${response.status} ${response.statusText}`);
    console.log(`   📦 Response:`, data.substring(0, 100));
    
    // Check CORS headers
    const corsHeader = response.headers.get('access-control-allow-origin');
    if (corsHeader) {
      console.log(`   🔓 CORS: ${corsHeader}`);
    } else {
      console.log(`   ⚠️  CORS: Header not present`);
    }
    
    return { success: true, response, data };
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    return { success: false, error };
  }
}

async function runTests() {
  console.log('🚀 Starting API Tests');
  console.log('=' .repeat(50));
  
  // Test 1: Health check
  await testEndpoint(
    'Health Check',
    `${API_URL.replace('/api', '')}/api/health`
  );
  
  // Test 2: Login endpoint (will fail but should not have CORS error)
  await testEndpoint(
    'Login Endpoint',
    `${API_URL}/auth/login`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'http://localhost:5173'
      },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'test123'
      })
    }
  );
  
  // Test 3: OPTIONS request (CORS preflight)
  await testEndpoint(
    'CORS Preflight (OPTIONS)',
    `${API_URL}/auth/login`,
    {
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://localhost:5173',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'content-type,authorization'
      }
    }
  );
  
  console.log('\n' + '='.repeat(50));
  console.log('✅ Tests completed!');
  console.log('\nTo test from browser:');
  console.log('1. Open test-cors.html in your browser');
  console.log('2. Or visit: http://localhost:5173');
}

// Run tests
runTests().catch(console.error);
