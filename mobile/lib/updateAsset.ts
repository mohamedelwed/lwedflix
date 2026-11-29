// Which file in a GitHub release is this phone's update. Releases also carry
// the desktop installers and the Android TV APK (Lwedflix-TV-<v>.apk), which
// a phone must never offer. Releases before 1.6 named the phone APK
// Lwedflix-<v>.apk, so any APK that isn't the TV one still counts.

export interface ReleaseAsset {
  name: string;
  browser_download_url: string;
}

export function pickUpdateAsset(assets: ReleaseAsset[], platform: string): ReleaseAsset | null {
  if (platform === 'android') {
    const apks = assets.filter((a) => /\.apk$/i.test(a.name) && !/-TV-/i.test(a.name));
    return apks.find((a) => /-Android-/i.test(a.name)) ?? apks[0] ?? null;
  }
  if (platform === 'ios') return assets.find((a) => /\.ipa$/i.test(a.name)) ?? null;
  return null;
}
