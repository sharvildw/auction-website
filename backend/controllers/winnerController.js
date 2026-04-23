const Winner = require('../models/Winner');
const { finalizeEndedAuctions } = require('../utils/auctionWinners');

// @desc    Get all winners
// @route   GET /api/winners
// @access  Public
const getWinners = async (req, res) => {
  try {
    await finalizeEndedAuctions();
    const winners = await Winner.find({})
      .populate('productId', 'title image animeName')
      .populate('winnerUserId', 'name profileImage')
      .sort({ declaredAt: -1 });
    res.json(winners);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user's wins
// @route   GET /api/winners/me
// @access  Private
const getMyWins = async (req, res) => {
  try {
    await finalizeEndedAuctions();
    const winners = await Winner.find({ winnerUserId: req.user._id })
      .populate('productId', 'title image animeName currentBid auctionEndTime')
      .sort({ declaredAt: -1 });

    res.json(winners);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Finalize ended auctions now
// @route   POST /api/winners/finalize
// @access  Private/Admin
const finalizeWinners = async (req, res) => {
  try {
    const summary = await finalizeEndedAuctions();
    res.json({
      message: 'Winner finalization complete',
      ...summary,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getWinners, getMyWins, finalizeWinners };
