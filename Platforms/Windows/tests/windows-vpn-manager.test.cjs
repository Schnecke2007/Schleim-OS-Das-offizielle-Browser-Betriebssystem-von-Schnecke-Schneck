'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { WindowsVpnManager, validateWireGuardConfig } = require('../windows-vpn-manager.cjs');

const config = `[Interface]
PrivateKey = PRIVATE_KEY_PLACEHOLDER
Address = 10.10.0.2/32
DNS = 1.1.1.1

[Peer]
PublicKey = PUBLIC_KEY_PLACEHOLDER
AllowedIPs = 0.0.0.0/0, ::/0
Endpoint = vpn.example:51820
PersistentKeepalive = 25
`;

function mockSafeStorage() {
  return {
    isEncryptionAvailable: () => true,
    encryptString: value => Buffer.from('mock-encrypted:' + Buffer.from(value).toString('base64')),
    decryptString: value => {
      const raw = Buffer.from(value).toString();
      if (!raw.startsWith('mock-encrypted:')) throw new Error('not encrypted');
      return Buffer.from(raw.slice('mock-encrypted:'.length), 'base64').toString();
    }
  };
}

test('WireGuard config validator accepts safe basic tunnel and rejects script directives', () => {
  assert.match(validateWireGuardConfig(config), /^\[Interface\]/);
  assert.throws(() => validateWireGuardConfig(config.replace('DNS = 1.1.1.1', 'PostUp = powershell.exe')));
  assert.throws(() => validateWireGuardConfig('[Interface]\nPrivateKey = x'));
});

test('VPN profiles are encrypted and connect uses temporary config which is removed', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-vpn-'));
  const tempRoot = path.join(dir, 'temp');
  fs.mkdirSync(tempRoot);
  const calls = [];
  try {
    const manager = new WindowsVpnManager(path.join(dir, 'vpn.enc'), mockSafeStorage(), {
      tempRoot,
      resolveExe: () => 'C:\\WireGuard\\wireguard.exe',
      execFile: async (exe, args) => {
        calls.push({ exe, args });
        if (args[0] === '/installtunnelservice') assert.equal(fs.existsSync(args[1]), true);
        return { stdout: '', stderr: '' };
      }
    });
    const profile = manager.importProfile('Test VPN', config);
    assert.equal(manager.list()[0].name, 'Test VPN');
    assert.equal(fs.readFileSync(path.join(dir, 'vpn.enc'), 'utf8').includes('PRIVATE_KEY_PLACEHOLDER'), false);
    const result = await manager.connect(profile.id);
    assert.equal(result.connected, true);
    assert.equal(manager.list()[0].connected, true);
    assert.equal(calls[0].args[0], '/installtunnelservice');
    assert.equal(fs.existsSync(path.join(tempRoot, profile.tunnelName + '.conf')), false);
    await manager.disconnect(profile.id);
    assert.equal(calls[1].args[0], '/uninstalltunnelservice');
    assert.equal(manager.list()[0].connected, false);
    assert.equal(await manager.removeProfile(profile.id), true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});


test('WireGuard profile replacement validates and updates an existing profile without duplicates', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'schleim-vpn-replace-'));
  try {
    const manager = new WindowsVpnManager(path.join(dir, 'vpn.enc'), mockSafeStorage(), {
      resolveExe: () => null
    });
    const first = manager.importProfile('Home VPN', config);
    const changed = config.replace('10.10.0.2/32', '10.10.0.3/32');
    const updated = await manager.replaceProfile('Home VPN', changed);
    assert.equal(updated.id, first.id);
    assert.equal(manager.profileNames().length, 1);
    assert.match(manager.exportProfile('Home VPN'), /10\.10\.0\.3\/32/);
    await assert.rejects(manager.replaceProfile('Home VPN', changed.replace('PrivateKey = PRIVATE_KEY_PLACEHOLDER', 'PostUp = powershell.exe')));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
