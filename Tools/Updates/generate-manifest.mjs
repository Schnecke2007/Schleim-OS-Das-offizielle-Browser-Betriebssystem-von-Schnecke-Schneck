#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).map((value, index, all) => value.startsWith('--') ? [value.slice(2), all[index + 1]] : null).filter(Boolean));
const repo = args.repository || 'Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck';
const tag = args.tag;
const assetsDir = path.resolve(args['assets-dir'] || '.');
const output = path.resolve(args.output || path.join(assetsDir, 'Schleim-OS-Update-Manifest.json'));
if (!tag) throw new Error('Usage: node Tools/Updates/generate-manifest.mjs --tag vX.Y.Z --assets-dir DIR [--firefox-version X.Y.Z] [--output FILE]');

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const checksumsPath = path.join(assetsDir, 'Schleim-OS-SHA256SUMS.txt');
const sums = new Map(fs.readFileSync(checksumsPath, 'utf8').split(/\r?\n/).filter(Boolean).map(line => {
  const match = line.match(/^([a-f0-9]{64})\s+\*?(.+)$/i);
  if (!match) throw new Error(`Invalid checksum line: ${line}`);
  return [path.basename(match[2]), match[1].toLowerCase()];
}));
const extension = JSON.parse(fs.readFileSync(path.join(packageRoot, 'extension', 'manifest.json'), 'utf8'));
const androidName = [...sums.keys()].find(name => /^Schleim-Browser-Android-.+\.apk$/.test(name));
const androidMetadataFile = path.join(assetsDir, 'Schleim-Browser-Android-update.json');
const android = fs.existsSync(androidMetadataFile)
  ? JSON.parse(fs.readFileSync(androidMetadataFile, 'utf8'))
  : null;
if (!android || !androidName) throw new Error('Android APK and update metadata must be present in the release asset directory.');
const windowsPackage = JSON.parse(fs.readFileSync(path.join(packageRoot, 'Platforms', 'Windows', 'package.json'), 'utf8'));
const version = windowsPackage.version;
const electronVersionRange = windowsPackage.devDependencies?.electron || null;
const releaseUrl = `https://github.com/${repo}/releases/tag/${tag}`;
const latestAsset = name => `https://github.com/${repo}/releases/latest/download/${encodeURIComponent(name)}`;
const requiredSum = name => {
  const sum = sums.get(name);
  if (!sum) throw new Error(`Missing checksum for ${name}`);
  return sum;
};
const manifest = {
  schemaVersion: 1,
  release: { version: tag.replace(/^v/i, ''), tag, url: releaseUrl },
  extension: {
    version: extension.version,
    downloadUrl: latestAsset('Schleim-OS-Extension.zip'),
    sha256: requiredSum('Schleim-OS-Extension.zip')
  },
  android: {
    packageName: android.packageName,
    versionCode: android.versionCode,
    versionName: android.versionName,
    geckoviewVersion: android.geckoviewVersion || null,
    downloadUrl: latestAsset(androidName),
    sha256: requiredSum(androidName)
  },
  windows: {
    version,
    engine: 'Chromium / Electron',
    electronVersionRange,
    addonStore: 'Chrome Web Store discovery with profile-scoped compatible Chromium extension imports',
    x64: {},
    arm64: {}
  }
};
for (const arch of ['x64', 'arm64']) {
  const installer = `Schleim-Browser-Windows-${version}-${arch}-Installer.exe`;
  const portable = `Schleim-Browser-Windows-${version}-${arch}-Portable.exe`;
  manifest.windows[arch] = {
    installerUrl: latestAsset(installer),
    portableUrl: latestAsset(portable),
    installerSha256: requiredSum(installer),
    portableSha256: requiredSum(portable)
  };
}
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, `${JSON.stringify(manifest, null, 2)}\n`);
if (args['source-output']) {
  const sourceOutput = path.resolve(args['source-output']);
  fs.mkdirSync(path.dirname(sourceOutput), { recursive: true });
  fs.writeFileSync(sourceOutput, `${JSON.stringify(manifest, null, 2)}\n`);
}
console.log(`Wrote shared update manifest for ${tag} to ${output}`);
