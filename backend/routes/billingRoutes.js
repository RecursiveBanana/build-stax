const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billingController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/invoices', protect, admin, billingController.getInvoices);
router.post('/invoices', protect, admin, billingController.createInvoice);
router.get('/invoices/:id/download', protect, billingController.downloadInvoice);
router.delete('/invoices/:id', protect, admin, billingController.deleteInvoice);
router.post('/payments', protect, admin, billingController.recordPayment);
router.get('/payments', protect, admin, billingController.getPayments); // New route
router.get('/stats', protect, admin, billingController.getBillingStats);

// Client Routes
router.get('/my-invoices', protect, billingController.getClientInvoices);
router.get('/my-payments', protect, billingController.getMyPayments);
router.post('/pay', protect, billingController.submitPayment);

// Payment Verification
router.put('/payments/:id/verify', protect, admin, billingController.verifyPayment);

module.exports = router;
