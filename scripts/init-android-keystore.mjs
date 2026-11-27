#!/usr/bin/env node
/**
 * One-command local Android upload keystore & keystore.properties generator.
 * Generates a unique cryptographic password on the developer's machine and writes
 * gitignored signing files (never commits credentials to source control).
 */
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const androidDir = path.join(rootDir, 'android');
const keystorePath = path.join(androidDir, 'toolcabin-upload.keystore');
const propsPath = path.join(androidDir, 'keystore.properties');

if (!fs.existsSync(androidDir)) {
  console.error('Error: android/ directory not found. Run `npm run android:prepare` first.');
  process.exit(1);
}

if (fs.existsSync(propsPath) && fs.existsSync(keystorePath)) {
  console.log('android/keystore.properties and android/toolcabin-upload.keystore already exist.');
  console.log('Ready to build signed bundle: npm run android:bundle');
  process.exit(0);
}

const password = crypto.randomBytes(18).toString('base64url');
const keyAlias = 'toolcabin-upload';

try {
  execFileSync(
    'keytool',
    [
      '-genkeypair',
      '-v',
      '-storetype',
      'PKCS12',
      '-keystore',
      keystorePath,
      '-alias',
      keyAlias,
      '-keyalg',
      'RSA',
      '-keysize',
      '2048',
      '-validity',
      '10000',
      '-storepass',
      password,
      '-keypass',
      password,
      '-dname',
      'CN=ToolCabin, OU=Mobile, O=ToolCabin, L=Hyderabad, ST=Telangana, C=IN',
    ],
    { stdio: 'inherit' }
  );
} catch (err) {
  console.error(
    '\nFailed to invoke `keytool`. Ensure JDK 21 is installed and `keytool` is in your PATH.'
  );
  process.exit(1);
}

const escapedStoreFile = keystorePath.replace(/\\/g, '/');
const propertiesContent = [
  '# Auto-generated local signing configuration (gitignored — back up your keystore safely!)',
  `storeFile=${escapedStoreFile}`,
  `storePassword=${password}`,
  `keyAlias=${keyAlias}`,
  `keyPassword=${password}`,
  '',
  '# Official Google Test AdMob App ID (safe default while ADS_ENABLED=false).',
  '# Replace ONLY with your own AdMob App ID when publishing with live ads.',
  'ADMOB_APP_ID=ca-app-pub-3940256099942544~3347511713',
  '',
].join('\n');

fs.writeFileSync(propsPath, propertiesContent, { mode: 0o600 });

console.log('\nCreated local signing files (both gitignored):');
console.log(`  Keystore:   ${keystorePath}`);
console.log(`  Properties: ${propsPath}`);
console.log('\nIMPORTANT: Back up android/toolcabin-upload.keystore and android/keystore.properties');
console.log('in a password manager before uploading to Google Play.');
console.log('\nNext step: run `npm run android:bundle` to build your signed .aab.');
