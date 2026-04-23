const Wishlist = require('../models/Wishlist');

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.find({ userId: req.user._id })
      .populate('productId')
      .sort({ createdAt: -1 });
    res.json(wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle product in wishlist
// @route   POST /api/wishlist
// @access  Private
const toggleWishlist = async (req, res) => {
  const { productId } = req.body;

  try {
    const existing = await Wishlist.findOne({ userId: req.user._id, productId });

    if (existing) {
      await Wishlist.deleteOne({ _id: existing._id });
      res.json({ message: 'Removed from wishlist', isWishlisted: false });
    } else {
      await Wishlist.create({ userId: req.user._id, productId });
      res.status(201).json({ message: 'Added to wishlist', isWishlisted: true });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getWishlist, toggleWishlist };
