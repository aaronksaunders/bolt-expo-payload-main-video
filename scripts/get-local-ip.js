const os = require('os');

function getLocalIpAddress() {
  const interfaces = os.networkInterfaces();
  const candidates = [];

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal (loopback) and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        candidates.push(iface.address);
      }
    }
  }

  // Prefer 192.168.x.x addresses (common home networks)
  const preferred = candidates.find(ip => ip.startsWith('192.168.'));
  if (preferred) return preferred;

  // Fall back to first available
  return candidates[0] || 'localhost';
}

const localIp = getLocalIpAddress();
console.log(`
========================================
  Local Development Configuration
========================================

Your local IP address: ${localIp}

Update your .env file:
  EXPO_PUBLIC_PAYLOAD_API_URL=http://${localIp}:3000/api

Update your Payload CMS CORS config (src/payload.config.ts):
  cors: [
    'http://localhost:8081',
    'http://localhost:19000',
    'http://localhost:19006',
    'http://${localIp}:8081',
    'http://${localIp}:19000',
    'exp://${localIp}:8081',
  ]

Then restart both servers.
========================================
`);
