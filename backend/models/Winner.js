const mongoose = require('mongoose');

const winnerSchema = mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      unique: true,
    },
    winnerUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    winningBid: {
      type: Number,
      required: true,
    },
    declaredAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

winnerSchema.index({ declaredAt: -1 });

const Winner = mongoose.model('Winner', winnerSchema);
module.exports = Winner;
