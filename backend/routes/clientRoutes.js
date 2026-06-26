const express = require('express');
const router = express.Router();
const { createClient, getClients, updateClient } = require('../controllers/clientController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, admin, createClient)
    .get(protect, admin, getClients);

router.route('/:id')
    .put(protect, admin, updateClient);

module.exports = router;
