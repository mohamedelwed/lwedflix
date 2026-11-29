import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickUpdateAsset } from '../lib/updateAsset.ts';

const asset = (name: string) => ({ name, browser_download_url: `https://example.test/${name}` });
const release = [
  asset('Lwedflix-1.6.0-arm64.dmg'),
  asset('Lwedflix-Setup-1.6.0.exe'),
  asset('Lwedflix-TV-1.6.0.apk'),
  asset('Lwedflix-Android-1.6.0.apk'),
  asset('Lwedflix-iOS-1.6.0.ipa'),
  asset('latest.yml'),
];

test('a phone gets its own build, never the TV APK', () => {
  assert.equal(pickUpdateAsset(release, 'android')?.name, 'Lwedflix-Android-1.6.0.apk');
  assert.equal(pickUpdateAsset(release, 'ios')?.name, 'Lwedflix-iOS-1.6.0.ipa');
});

test('the old phone APK name still counts; a TV-only release offers nothing', () => {
  assert.equal(pickUpdateAsset([asset('Lwedflix-TV-1.5.0.apk'), asset('Lwedflix-1.5.0.apk')], 'android')?.name, 'Lwedflix-1.5.0.apk');
  assert.equal(pickUpdateAsset([asset('Lwedflix-TV-1.5.0.apk')], 'android'), null);
  assert.equal(pickUpdateAsset([asset('Lwedflix-Android-1.5.0.apk')], 'ios'), null);
});
