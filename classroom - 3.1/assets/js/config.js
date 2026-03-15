
const CONFIG = {
  // Firebase Configuration is now handled in firebase-config.js
  FIREBASE_PROJECT_ID: 'clone-fc267',

  // Feature flags
  FEATURES: {
    ENABLE_ANALYTICS: false,
    ENABLE_REALTIME_CART: true
  },

  // App constants
  APP_NAME: 'Chaitanya Mart',
  CURRENCY: 'INR',
  CURRENCY_SYMBOL: '₹',
  TAX_RATE: 0.08
};

// Prevent modification
Object.freeze(CONFIG);
