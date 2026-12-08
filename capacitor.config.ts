import type { CapacitorConfig } from '@capacitor/cli';

// Solo para pruebas en red local contra un API sin HTTPS:
//   CAP_ALLOW_HTTP=1 npm run android:sync
const allowHttp = process.env.CAP_ALLOW_HTTP === '1';

const config: CapacitorConfig = {
  appId: 'com.miscuentas.app',
  appName: 'Mis Cuentas',
  webDir: 'dist',
  backgroundColor: '#EEF3F1',
  ...(allowHttp ? { server: { androidScheme: 'http', cleartext: true } } : {}),
};

export default config;
