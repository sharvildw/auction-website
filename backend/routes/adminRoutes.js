const express = require('express');
const router = express.Router();
const { getUsers, createProduct, updateProduct, deleteProduct, getStats } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/users').get(protect, admin, getUsers);
router.route('/products').post(protect, admin, createProduct);
router.route('/products/:id').put(protect, admin, updateProduct).delete(protect, admin, deleteProduct);
router.route('/stats').get(protect, admin, getStats);

module.exports = router;
