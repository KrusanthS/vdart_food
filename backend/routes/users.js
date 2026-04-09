const express = require('express');
const router = express.Router();
const { getAllUsers, updateUserRole, deleteUser, approveSeller } = require('../controllers/userController');
const { auth, admin } = require('../middleware/auth');

// GET /api/users           - Admin only
// PUT /api/users/:id/role  - Admin only
// DELETE /api/users/:id    - Admin only
// PUT /api/users/:id/approve - Admin only

router.get('/', auth, admin, getAllUsers);
router.put('/:id/role', auth, admin, updateUserRole);
router.delete('/:id', auth, admin, deleteUser);
router.put('/:id/approve', auth, admin, approveSeller);

module.exports = router;
