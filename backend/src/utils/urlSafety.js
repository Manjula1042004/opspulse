const dns = require('dns').promises;
const net = require('net');

// Address ranges that belong to private or internal networks
const blocked = new net.BlockList();
[
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.168.0.0', 16], ['224.0.0.0', 3],
].forEach(([address, prefix]) => blocked.addSubnet(address, prefix, 'ipv4'));
blocked.addAddress('::', 'ipv6');
blocked.addAddress('::1', 'ipv6');
blocked.addSubnet('fc00::', 7, 'ipv6');
blocked.addSubnet('fe80::', 10, 'ipv6');

// Stops users from making our server call private addresses (SSRF)
async function isSafeUrl(value) {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return false;

    const host = url.hostname.replace(/^\[|\]$/g, '');
    const addresses = await dns.lookup(host, { all: true }); // name -> IP
    return addresses.every(
      ({ address, family }) => !blocked.check(address, family === 6 ? 'ipv6' : 'ipv4')
    );
  } catch {
    return false;
  }
}

module.exports = { isSafeUrl };
