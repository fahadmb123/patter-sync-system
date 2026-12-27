import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pattersync.mobile',
  appName: 'PatterSync',
  webDir: 'dist',
  server: {
    androidScheme: 'http',
  },
};

export default config;
