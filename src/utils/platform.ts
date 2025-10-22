// utils/platform.ts
import {Platform} from 'react-native';

export function getReadableAndroidVersion(): string {
  const version = Platform.Version;
  const versions = {
    34: 'Android 14',
    33: 'Android 13',
    32: 'Android 12L',
    31: 'Android 12',
    30: 'Android 11',
    29: 'Android 10',
    28: 'Android 9',
    27: 'Android 8.1',
    26: 'Android 8.0',
    25: 'Android 7.1',
    24: 'Android 7.0',
  };
  return versions[version] || `Android SDK ${version}`;
}
