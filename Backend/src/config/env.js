require('dotenv').config();

const config = {
  port:       parseInt(process.env.PORT, 10) || 5000,
  nodeEnv:    process.env.NODE_ENV || 'development',
  jwtSecret:  process.env.JWT_SECRET || 'change-me-in-production',
  jwtExpires: process.env.JWT_EXPIRES_IN || '7d',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  expoAccessToken: process.env.EXPO_ACCESS_TOKEN || '',
};

module.exports = config;
