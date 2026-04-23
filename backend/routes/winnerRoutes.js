const express = require('express');
const router = express.Router();
const { getWinners, getMyWins, finalizeWinners } = require('../controllers/winnerController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/me', protect, getMyWins);
router.post('/finalize', protect, admin, finalizeWinners);
router.get('/', getWinners);

module.exports = router;
