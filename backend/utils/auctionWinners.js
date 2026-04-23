const Product = require('../models/Product');
const Bid = require('../models/Bid');
const Winner = require('../models/Winner');

const buildProductQuery = ({ productId } = {}) => {
  if (productId) {
    return { _id: productId };
  }

  return {
    status: 'active',
    auctionEndTime: { $lte: new Date() },
  };
};

const finalizeEndedAuctions = async (options = {}) => {
  const products = await Product.find(buildProductQuery(options));
  const summary = {
    checked: products.length,
    winnersDeclared: 0,
    endedWithoutBids: 0,
    skipped: 0,
  };

  for (const product of products) {
    if (product.status === 'ended' && !options.productId) {
      summary.skipped += 1;
      continue;
    }

    if (!options.productId && new Date(product.auctionEndTime) > new Date()) {
      summary.skipped += 1;
      continue;
    }

    const existingWinner = await Winner.findOne({ productId: product._id });
    if (existingWinner) {
      if (product.status !== 'ended') {
        product.status = 'ended';
        product.winnerId = existingWinner.winnerUserId;
        await product.save();
      }
      summary.skipped += 1;
      continue;
    }

    const highestBid = await Bid.findOne({ productId: product._id })
      .sort({ bidAmount: -1, bidTime: 1 });

    product.status = 'ended';

    if (!highestBid) {
      product.winnerId = null;
      await product.save();
      summary.endedWithoutBids += 1;
      continue;
    }

    try {
      await Winner.create({
        productId: product._id,
        winnerUserId: highestBid.userId,
        winningBid: highestBid.bidAmount,
      });

      product.winnerId = highestBid.userId;
      await product.save();
      summary.winnersDeclared += 1;
    } catch (error) {
      if (error.code === 11000) {
        summary.skipped += 1;
        continue;
      }
      throw error;
    }
  }

  return summary;
};

module.exports = { finalizeEndedAuctions };
