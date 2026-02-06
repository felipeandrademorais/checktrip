require('dotenv').config();

const appJson = require('./app.json');

module.exports = {
  ...appJson,
  expo: {
    ...appJson.expo,
    plugins: [...(appJson.expo.plugins || []), '@react-native-community/datetimepicker'],
    updates: {
      url: 'https://u.expo.dev/957b8f2b-0423-459d-b613-562d1914186a',
    },
    runtimeVersion: {
      policy: 'appVersion',
    },
    extra: {
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
      supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
      eas: {
        projectId: '957b8f2b-0423-459d-b613-562d1914186a',
      },
    },
  },
};
