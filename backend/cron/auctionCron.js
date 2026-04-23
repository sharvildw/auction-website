const cron = require('node-cron');
const { finalizeEndedAuctions } = require('../utils/auctionWinners');

// Run every minute and close auctions whose end time has passed.
cron.schedule('* * * * *', async () => {
  try {
    const summary = await finalizeEndedAuctions();
    if (summary.winnersDeclared || summary.endedWithoutBids) {
      console.log(
        `Auction finalizer: ${summary.winnersDeclared} winner(s), ${summary.endedWithoutBids} ended without bids.`
      );
    }
  } catch (error) {
    console.error('Error running auction finalizer:', error.message);
  }
});
