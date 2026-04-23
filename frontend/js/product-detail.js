const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');

let productData = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!productId) {
    document.getElementById('product-detail-container').innerHTML = '<div class="col-12 text-danger text-center">Invalid Product ID.</div>';
    return;
  }
  
  await fetchProductDetails();
  await fetchBidHistory();
  
  // Timer setup
  setInterval(() => {
    const timerEl = document.getElementById('detail-timer');
    if(timerEl && productData && productData.status === 'active') {
      timerEl.innerText = formatTime(productData.auctionEndTime);
    }
  }, 1000);
});

const fetchProductDetails = async () => {
  try {
    const res = await fetch(`${API_URL}/products/${productId}`);
    if (!res.ok) throw new Error('Product not found');
    productData = await res.json();
    renderProductDetails();
  } catch (error) {
    document.getElementById('product-detail-container').innerHTML = `<div class="col-12 text-danger text-center">${error.message}</div>`;
  }
};

const renderProductDetails = () => {
  const container = document.getElementById('product-detail-container');
  
  const statusBadge = productData.status === 'active' 
    ? '<span class="badge bg-success">Active</span>' 
    : (productData.status === 'ended' ? '<span class="badge bg-danger">Ended</span>' : '<span class="badge bg-secondary">Upcoming</span>');

  container.innerHTML = `
    <div class="col-md-6 mb-4">
      <img src="${productData.image}" alt="${productData.title}" class="auction-detail-image">
    </div>
    <div class="col-md-6">
      <div class="d-flex justify-content-between align-items-center mb-1">
        <h2 class="text-primary mb-0">${productData.title}</h2>
        <button class="btn btn-outline-accent rounded-circle wishlist-button" id="wishlist-btn" title="Toggle Wishlist">
          <span class="wishlist-icon">♡</span>
        </button>
      </div>
      <h5 class="text-muted mb-3">${productData.animeName}</h5>
      <p>${productData.description}</p>
      
      <div class="d-flex gap-3 mb-3">
        <div><small class="text-muted">Category:</small> <span class="fw-bold">${productData.category}</span></div>
        <div><small class="text-muted">Status:</small> ${statusBadge}</div>
      </div>
      
      <div class="p-3 mb-4 bid-summary-panel">
        <div class="d-flex justify-content-between mb-2">
          <span>Starting Price: <strong class="text-white">${formatCurrency(productData.startingPrice)}</strong></span>
          <span>Current Bid: <strong class="text-accent fs-4">${formatCurrency(productData.currentBid)}</strong></span>
        </div>
        ${productData.status === 'active' ? `<div class="text-center text-warning fw-bold mt-2 fs-5" id="detail-timer"></div>` : ''}
      </div>
      
      ${productData.status === 'active' ? `
        <form id="bid-form" class="mt-4">
          <div class="input-group">
            <span class="input-group-text bg-transparent text-white border-primary">₹</span>
            <input type="number" class="form-control border-primary text-white" id="bid-amount" placeholder="Enter bid amount" min="${productData.currentBid + 1}" required>
            <button class="btn btn-accent" type="submit">Place Bid</button>
          </div>
          <small class="text-muted mt-1 d-block">Must be higher than ${formatCurrency(productData.currentBid)}</small>
        </form>
      ` : (productData.status === 'ended' ? '<div class="alert alert-danger">This auction has ended.</div>' : '')}
    </div>
  `;
  
  const bidForm = document.getElementById('bid-form');
  if (bidForm) {
    bidForm.addEventListener('submit', handleBid);
  }
  
  const wishlistBtn = document.getElementById('wishlist-btn');
  if (wishlistBtn) {
    wishlistBtn.addEventListener('click', toggleWishlist);
    checkWishlistStatus();
  }
};

const checkWishlistStatus = async () => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return;
  
  try {
    const res = await apiFetch('/wishlist', {
      headers: { 'Content-Type': 'application/json' }
    });
    if (res.ok) {
      const wishlist = await res.json();
      const isSaved = wishlist.some(item => item.productId._id === productId);
      const btn = document.getElementById('wishlist-btn');
      if (btn) {
        btn.innerHTML = isSaved ? '<span class="wishlist-icon">♥</span>' : '<span class="wishlist-icon">♡</span>';
      }
    }
  } catch (err) {}
};

const toggleWishlist = async () => {
  const userStr = localStorage.getItem('user');
  if (!userStr) {
    showToast('Login required to save items', 'error');
    return;
  }
  
  try {
    const res = await apiFetch('/wishlist', {
      method: 'POST',
      body: JSON.stringify({ productId })
    });
    const data = await res.json();
    if (res.ok) {
      showToast(data.message);
      const btn = document.getElementById('wishlist-btn');
      btn.innerHTML = data.isWishlisted ? '<span class="wishlist-icon">♥</span>' : '<span class="wishlist-icon">♡</span>';
    } else {
      showToast(data.message, 'error');
    }
  } catch (err) {
    showToast('Error updating wishlist', 'error');
  }
};

const fetchBidHistory = async () => {
  try {
    const res = await fetch(`${API_URL}/bids/${productId}`);
    const bids = await res.json();
    const historyContainer = document.getElementById('bid-history');
    
    if (bids.length === 0) {
      historyContainer.innerHTML = '<li class="list-group-item bg-transparent text-muted text-center">No bids placed yet.</li>';
      return;
    }
    
    historyContainer.innerHTML = bids.map(bid => `
      <li class="list-group-item bg-transparent text-white d-flex justify-content-between align-items-center">
        <div class="d-flex align-items-center gap-3">
          <img src="${bid.userId.profileImage}" alt="${bid.userId.name}" class="rounded-circle" width="30" height="30">
          <span>${bid.userId.name}</span>
        </div>
        <div class="text-end">
          <div class="fw-bold text-accent">${formatCurrency(bid.bidAmount)}</div>
          <small class="text-muted">${new Date(bid.bidTime).toLocaleString()}</small>
        </div>
      </li>
    `).join('');
    
  } catch (error) {
    console.error(error);
  }
};

const handleBid = async (e) => {
  e.preventDefault();
  const userStr = localStorage.getItem('user');
  if (!userStr) {
    showToast('You must be logged in to place a bid', 'error');
    setTimeout(() => { window.location.href = '/login.html'; }, 1500);
    return;
  }
  
  const bidAmount = document.getElementById('bid-amount').value;
  
  try {
    const res = await apiFetch('/bids', {
      method: 'POST',
      body: JSON.stringify({ productId, bidAmount: Number(bidAmount) })
    });
    
    const data = await res.json();
    
    if (res.ok) {
      showToast('Bid placed successfully!');
      await fetchProductDetails();
      await fetchBidHistory();
    } else {
      showToast(data.message, 'error');
    }
  } catch (error) {
    showToast('Error placing bid', 'error');
  }
};
