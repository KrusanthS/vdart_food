const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
// You need to download your Firebase service account JSON from:
// Firebase Console → Project Settings → Service Accounts → Generate new private key
// Then set the path in FIREBASE_SERVICE_ACCOUNT_PATH env variable OR paste JSON directly here.

let serviceAccount;

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
} else {
  // Fallback: load from a local file (add to .gitignore!)
  try {
    serviceAccount = require('./serviceAccountKey.json');
  } catch (e) {
    console.warn('⚠️  Firebase service account not configured. Auth routes will not work.');
    serviceAccount = null;
  }
}

if (serviceAccount && !admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log('✅ Firebase Admin initialized');
  } catch (error) {
    console.error('❌ Firebase Admin init failed:', error.message);
    console.warn('⚠️  Auth routes will NOT work. Please provide a valid serviceAccountKey.json');
  }
}

module.exports = admin;
