'use strict';

const fs = require('node:fs');

function compareVersions(left, right) {
  const a = String(left).split('.').map(Number);
  const b = String(right).split('.').map(Number);
  if ([...a, ...b].some(part => !Number.isInteger(part) || part < 0)) return 0;
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const difference = (a[index] || 0) - (b[index] || 0);
    if (difference) return Math.sign(difference);
  }
  return 0;
}

function isValidVersion(value) {
  return /^\\d+(?:\\.\\d+){1,3}$/.test(String(value || '').trim());
}

function readFirefoxRuntimeVersion(metadataPath, fileSystem = fs) {
  try {
    const metadata = JSON.parse(fileSystem.readFileSync(metadataPath, 'utf8'));
    const version = String(metadata.version || '').trim();
    return /^\d+(?:\.\d+){1,3}$/.test(version) ? version : '0.0.0';
  } catch {
    return '0.0.0';
  }
}

module.exports = { compareVersions, isValidVersion, readFirefoxRuntimeVersion };
