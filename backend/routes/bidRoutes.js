const express = require('express');
const router = express.Router();
const { placeBid, getProductBids, getUserBids } = require('../controllers/bidController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, placeBid);
router.get('/user/my-bids', protect, getUserBids);
router.get('/:productId', getProductBids);

module.exports = router;
