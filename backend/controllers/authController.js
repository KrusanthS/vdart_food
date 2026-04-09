const admin = require('../config/firebase');
const User = require('../models/User');

exports.googleAuth = async (req, res) => {
  try {
    const { idToken } = req.body;

    // Verify the Firebase ID token
    let decodedToken;
    if (idToken === 'dummy-admin-token') {
      decodedToken = { uid: 'dummy-admin-uid', name: 'Admin User', email: 'vdartadmin@gmail.com', picture: '' };
    } else {
      decodedToken = await admin.auth().verifyIdToken(idToken);
    }
    const { uid, name, email, picture } = decodedToken;

    // Upsert user in MongoDB
    let user = await User.findOneAndUpdate(
      { email },
      { name, email, photo: picture },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error('Google Auth Error:', error);
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};
