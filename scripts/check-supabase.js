import dns from 'dns';
import https from 'https';

const SUPABASE_URL = 'https://echbhovnafehdfujwgkj.supabase.co';
const DOMAIN = new URL(SUPABASE_URL).hostname;

// Test DNS resolution
console.log(`Testing DNS resolution for ${DOMAIN}...`);
dns.lookup(DOMAIN, (err, address, family) => {
  if (err) {
    console.error('❌ DNS lookup failed:', err);
    return;
  }
  console.log(`✅ DNS resolved to ${address} (IPv${family})`);
  
  // Test HTTPS connection
  console.log('\nTesting HTTPS connection...');
  const req = https.get(SUPABASE_URL, (res) => {
    console.log(`✅ Connected to Supabase. Status Code: ${res.statusCode}`);
    console.log('Response Headers:', res.headers);
  });
  
  req.on('error', (e) => {
    console.error('❌ Connection failed:', e.message);
    
    // If it's a certificate error, provide troubleshooting steps
    if (e.code === 'CERT_HAS_EXPIRED' || e.code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE') {
      console.log('\n⚠️  Certificate verification failed. This might be due to:');
      console.log('1. System time/date being incorrect');
      console.log('2. Corporate firewall/proxy intercepting HTTPS');
      console.log('3. Network issues preventing proper certificate validation');
    }
  });
  
  // Set timeout
  req.setTimeout(10000, () => {
    console.error('❌ Connection timed out after 10 seconds');
    req.destroy();
  });
});

import process from "node:process";

// Test environment variables
console.log('\nChecking environment variables:');
console.log(`- VITE_SUPABASE_URL: ${process.env.VITE_SUPABASE_URL ? '✅ Set' : '❌ Not set'}`);
console.log(`- VITE_SUPABASE_ANON_KEY: ${process.env.VITE_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Not set'}`);

// Add instructions for running the script
console.log('\nTo run this script:');
console.log('1. Save this file as check-supabase.js');
console.log('2. Run: node check-supabase.js');
console.log('3. Check the output for any errors or warnings');
