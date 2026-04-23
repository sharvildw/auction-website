const Bid = require('../models/Bid');
const Product = require('../models/Product');

// @desc    Place a bid
// @route   POST /api/bids
// @access  Private
const placeBid = async (req, res) => {
  const { productId, bidAmount } = req.body;

  try {
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.status !== 'active') {
      return res.status(400).json({ message: 'Auction is not active' });
    }

    if (new Date() > new Date(product.auctionEndTime)) {
      return res.status(400).json({ message: 'Auction has ended' });
    }

    if (bidAmount <= product.currentBid) {
      return res.status(400).json({ message: 'Bid amount must be higher than the current bid' });
    }

    const bid = await Bid.create({
      userId: req.user._id,
      productId,
      bidAmount,
    });

    // Update product current bid
    product.currentBid = bidAmount;
    await product.save();

    res.status(201).json(bid);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get bids for a product
// @route   GET /api/bids/:productId
// @access  Public
const getProductBids = async (req, res) => {
  try {
    const bids = await Bid.find({ productId: req.params.productId }).populate('userId', 'name profileImage').sort({ bidAmount: -1 });
    res.json(bids);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's own bids
// @route   GET /api/bids/user/my-bids
// @access  Private
const getUserBids = async (req, res) => {
  try {
    const bids = await Bid.find({ userId: req.user._id }).populate('productId').sort({ bidTime: -1 });
    res.json(bids);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { placeBid, getProductBids, getUserBids };
