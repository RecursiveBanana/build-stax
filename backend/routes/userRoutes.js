const express = require('express');
const { upload } = require('./uploadRoutes');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/profile')
    .get(protect, userController.getUserProfile)
    .put(protect, userController.updateUserProfile);

router.route('/profile/bank-details')
    .put(protect, userController.updateBankDetails);

router.route('/profile/bank-details/qr')
    .put(protect, upload.single('qrCode'), userController.updateBankDetailsQr);

router.get('/admins', protect, userController.getAdmins);
router.delete('/:id', protect, admin, userController.deleteUser);

module.exports = router;
