const http = require('http');
const path = require('path');
const fs = require('fs');

async function runTests() {
  console.log('--- STARTING COMPREHENSIVE BACKEND TEST SUITE ---');

  const BASE_URL = 'http://localhost:3000';
  
  function req(endpoint, method = 'GET', data = null) {
    return new Promise((resolve, reject) => {
      const url = new URL(endpoint, BASE_URL);
      const options = {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method: method,
        headers: {
          'Content-Type': 'application/json'
        }
      };

      const request = http.request(options, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(body);
          } catch (e) {
            parsed = body;
          }
          resolve({ status: res.statusCode, headers: res.headers, data: parsed });
        });
      });

      request.on('error', reject);
      if (data) {
        request.write(JSON.stringify(data));
      }
      request.end();
    });
  }

  const results = [];

  async function test(name, fn) {
    try {
      const res = await fn();
      results.push({ name, passed: true, details: res });
      console.log(`[PASS] ${name}`);
    } catch (err) {
      results.push({ name, passed: false, error: err.message });
      console.error(`[FAIL] ${name}:`, err.message);
    }
  }

  // 1. Health check
  await test('GET /api/health', async () => {
    const res = await req('/api/health');
    if (res.status !== 200 || res.data.status !== 'ONLINE') throw new Error(`Unexpected response: ${JSON.stringify(res)}`);
    return `Status: ${res.data.status}, Driver: ${res.data.databaseDriver}`;
  });

  // 2. Network info
  await test('GET /api/network-info', async () => {
    const res = await req('/api/network-info');
    if (res.status !== 200 || !res.data.localhostUrl) throw new Error(`Bad network info: ${JSON.stringify(res)}`);
    return `Localhost: ${res.data.localhostUrl}, URLs: ${res.data.networkUrls.join(', ')}`;
  });

  // 3. Stats
  await test('GET /api/stats', async () => {
    const res = await req('/api/stats');
    if (res.status !== 200) throw new Error(`Bad stats: ${res.status}`);
    return `Logins: ${res.data.loginsCount}, SOS: ${res.data.sosCount}, Shelters: ${res.data.sheltersCount}`;
  });

  // 4. Auth & Logins
  let testLoginUser = 'Test Auto Runner';
  await test('POST /api/login', async () => {
    const res = await req('/api/login', 'POST', {
      username: testLoginUser,
      role: 'CITIZEN',
      phone: '+91 9999988888',
      device: 'Node Test Runner'
    });
    if (res.status !== 200 || !res.data.success) throw new Error(`Failed to login: ${JSON.stringify(res)}`);
    return `Login ID: ${res.data.login.id}`;
  });

  await test('GET /api/logins', async () => {
    const res = await req('/api/logins');
    if (res.status !== 200 || !Array.isArray(res.data)) throw new Error('Not array');
    const found = res.data.find(l => l.username === testLoginUser);
    if (!found) throw new Error('Inserted login not found in list');
    return `Total logins: ${res.data.length}`;
  });

  // 5. SOS Alerts CRUD
  let createdSosId = null;
  await test('POST /api/sos', async () => {
    const res = await req('/api/sos', 'POST', {
      name: 'Test Emergency Subject',
      phone: '+91 9112233445',
      category: 'Medical / Flood Rescue',
      severity: 'CRITICAL',
      people: 3,
      lat: 28.62,
      lng: 77.21,
      notes: 'Automated test signal',
      status: 'PENDING'
    });
    if (res.status !== 201 || !res.data.alert || !res.data.alert.id) throw new Error(`Failed SOS create: ${JSON.stringify(res)}`);
    createdSosId = res.data.alert.id;
    return `Created SOS ID: ${createdSosId}`;
  });

  await test('GET /api/sos', async () => {
    const res = await req('/api/sos');
    if (res.status !== 200 || !Array.isArray(res.data)) throw new Error('Not array');
    const found = res.data.find(a => a.id === createdSosId);
    if (!found) throw new Error('SOS not found in list');
    return `Total SOS alerts: ${res.data.length}`;
  });

  await test('PUT /api/sos/:id/status', async () => {
    const res = await req(`/api/sos/${createdSosId}/status`, 'PUT', {
      status: 'EN_ROUTE',
      statusDetail: 'Rapid Team Bravo Dispatched'
    });
    if (res.status !== 200 || !res.data.success) throw new Error(`Failed status update: ${JSON.stringify(res)}`);
    return `Updated to EN_ROUTE`;
  });

  await test('DELETE /api/sos/:id', async () => {
    const res = await req(`/api/sos/${createdSosId}`, 'DELETE');
    if (res.status !== 200 || !res.data.success) throw new Error(`Failed delete: ${JSON.stringify(res)}`);
    return `Deleted SOS ${createdSosId}`;
  });

  // 6. Shelters CRUD
  let createdShelterId = null;
  await test('POST /api/shelters', async () => {
    const res = await req('/api/shelters', 'POST', {
      name: 'North Point Community High School',
      lat: 28.63,
      lng: 77.22,
      capacity: 350,
      occupied: 40,
      status: 'Open',
      foodAvailable: 1,
      medicalActive: 1,
      generatorPower: 1,
      address: 'North District 5'
    });
    if (res.status !== 201 || !res.data.shelter) throw new Error(`Failed shelter create: ${JSON.stringify(res)}`);
    createdShelterId = res.data.shelter.id;
    return `Created Shelter ID: ${createdShelterId}`;
  });

  await test('PUT /api/shelters/:id', async () => {
    const res = await req(`/api/shelters/${createdShelterId}`, 'PUT', {
      occupied: 65,
      status: 'Open'
    });
    if (res.status !== 200 || !res.data.success) throw new Error(`Failed shelter update: ${JSON.stringify(res)}`);
    return `Shelter updated`;
  });

  await test('DELETE /api/shelters/:id', async () => {
    const res = await req(`/api/shelters/${createdShelterId}`, 'DELETE');
    if (res.status !== 200 || !res.data.success) throw new Error(`Failed shelter delete: ${JSON.stringify(res)}`);
    return `Shelter deleted`;
  });

  // 7. Dangerous Places CRUD
  let createdDangerId = null;
  await test('POST /api/dangerous-places', async () => {
    const res = await req('/api/dangerous-places', 'POST', {
      place: 'Highway Bridge Crossing 9',
      state: 'Uttarakhand',
      hazard: 'Landslide Debris & Rockfall',
      severity: 'HIGH',
      lat: 30.12,
      lng: 78.29,
      reportedBy: 'Highway Patrol Unit',
      advisory: 'Road blocked due to rockfall'
    });
    if (res.status !== 201 || !res.data.place) throw new Error(`Failed danger place create: ${JSON.stringify(res)}`);
    createdDangerId = res.data.place.id;
    return `Created Hazard ID: ${createdDangerId}`;
  });

  await test('PUT /api/dangerous-places/:id/verify', async () => {
    const res = await req(`/api/dangerous-places/${createdDangerId}/verify`, 'PUT');
    if (res.status !== 200 || !res.data.success) throw new Error(`Failed verify: ${JSON.stringify(res)}`);
    return `Hazard verified`;
  });

  await test('DELETE /api/dangerous-places/:id', async () => {
    const res = await req(`/api/dangerous-places/${createdDangerId}`, 'DELETE');
    if (res.status !== 200 || !res.data.success) throw new Error(`Failed danger place delete: ${JSON.stringify(res)}`);
    return `Hazard deleted`;
  });

  // 8. Inventory CRUD
  let createdInvId = null;
  await test('POST /api/inventory', async () => {
    const res = await req('/api/inventory', 'POST', {
      name: 'High-Altitude Cold Weather Tents',
      category: 'Shelter',
      count: 25,
      unit: 'tents',
      status: 'In Stock',
      minThreshold: 10
    });
    if (res.status !== 201 || !res.data.item) throw new Error(`Failed inventory create: ${JSON.stringify(res)}`);
    createdInvId = res.data.item.id;
    return `Created Inventory Item ID: ${createdInvId}`;
  });

  await test('PUT /api/inventory/:id', async () => {
    const res = await req(`/api/inventory/${createdInvId}`, 'PUT', {
      count: 20
    });
    if (res.status !== 200 || !res.data.success) throw new Error(`Failed inventory update: ${JSON.stringify(res)}`);
    return `Inventory item updated`;
  });

  await test('DELETE /api/inventory/:id', async () => {
    const res = await req(`/api/inventory/${createdInvId}`, 'DELETE');
    if (res.status !== 200 || !res.data.success) throw new Error(`Failed inventory delete: ${JSON.stringify(res)}`);
    return `Inventory item deleted`;
  });

  // 9. Medical Vault & Relative Contact
  await test('POST /api/vault and GET /api/vault', async () => {
    const payload = {
      bloodGroup: 'B+',
      allergies: 'Aspirin',
      medications: 'None',
      conditions: 'None',
      doctorName: 'Dr. Test',
      doctorPhone: '9000000000',
      emergencyNotes: 'Test Vault Data'
    };
    const postRes = await req('/api/vault', 'POST', payload);
    if (postRes.status !== 200) throw new Error(`Failed save vault: ${postRes.status}`);
    const getRes = await req('/api/vault');
    if (getRes.status !== 200 || getRes.data.bloodGroup !== 'B+') throw new Error(`Vault mismatch: ${JSON.stringify(getRes.data)}`);
    return `Medical Vault verified: bloodGroup=${getRes.data.bloodGroup}`;
  });

  await test('POST /api/relative-contact and GET /api/relative-contact', async () => {
    const payload = {
      name: 'Emergency Next of Kin',
      phone: '+91 9888877777',
      relation: 'Sibling'
    };
    const postRes = await req('/api/relative-contact', 'POST', payload);
    if (postRes.status !== 200) throw new Error(`Failed save relative contact: ${postRes.status}`);
    const getRes = await req('/api/relative-contact');
    if (getRes.status !== 200 || getRes.data.relation !== 'Sibling') throw new Error(`Mismatch: ${JSON.stringify(getRes.data)}`);
    return `Relative contact verified: ${getRes.data.name}`;
  });

  // 10. Batch Offline Sync
  await test('POST /api/sync', async () => {
    const queue = [
      {
        action: 'CREATE_SOS',
        payload: {
          name: 'Offline Sync Traveler',
          phone: '+91 9777766666',
          category: 'Trapped / Stranded',
          severity: 'HIGH',
          people: 1,
          lat: 28.61,
          lng: 77.20,
          notes: 'Created while offline, synced when connected'
        }
      }
    ];
    const res = await req('/api/sync', 'POST', { queue });
    if (res.status !== 200 || !res.data.success || res.data.processedCount !== 1) {
      throw new Error(`Sync failed: ${JSON.stringify(res)}`);
    }
    return `Batch sync processed ${res.data.processedCount} queued actions`;
  });

  // 11. Static Frontend and Download pages
  await test('GET / (Serves index.html frontend)', async () => {
    const res = await req('/');
    if (res.status !== 200 || typeof res.data !== 'string' || !res.data.includes('TripSafe') && !res.data.includes('DisasterGuard')) {
      throw new Error(`Did not return index.html: status ${res.status}`);
    }
    return `Frontend served successfully (${res.data.length} bytes)`;
  });

  console.log('\n========================================');
  console.log(`TOTAL TESTS: ${results.length}`);
  const passedCount = results.filter(r => r.passed).length;
  const failedCount = results.filter(r => !r.passed).length;
  console.log(`PASSED: ${passedCount} | FAILED: ${failedCount}`);
  console.log('========================================');

  if (failedCount > 0) {
    process.exit(1);
  }
}

// Check if server is running, if not start it in-process for testing
const testReq = http.request({ hostname: 'localhost', port: 3000, path: '/api/health', method: 'GET', timeout: 1000 }, (res) => {
  runTests();
});

testReq.on('error', () => {
  console.log('[TEST] Server is not running on port 3000. Launching server in-process...');
  const serverPath = path.resolve(__dirname, 'server.js');
  require(serverPath);
  setTimeout(runTests, 1500);
});

testReq.end();
