document.addEventListener('DOMContentLoaded', async () => {
  const user = checkAuth();
  if (!user) {
    window.location.href = '/login.html';
    return;
  }
  
  if (user.role === 'admin') {
    window.location.href = '/admin.html';
    return;
  }

  document.getElementById('profile-name').innerText = user.name;
  document.getElementById('profile-email').innerText = user.email;
  if(user.profileImage) {
    document.getElementById('profile-img').src = user.profileImage;
  }

  await fetchMyBids();
  await fetchMyWishlist();
  await fetchMyWins();
});

const fetchMyBids = async () => {
  try {
    const res = await apiFetch('/bids/user/my-bids');
    if (res.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/login.html';
      return;
    }
    const bids = await res.json();
    const container = document.getElementById('my-bids-container');
    
    if (bids.length === 0) {
      container.innerHTML = '<div class="col-12 text-center text-muted">You have not placed any bids yet.</div>';
      return;
    }

    container.innerHTML = bids.map(bid => {
      const product = bid.productId;
      if(!product) return ''; // if product deleted
      
      let badge = '';
      if (product.status === 'active') badge = '<span class="badge bg-success">Active</span>';
      else if (product.status === 'ended') {
        if (product.winnerId === JSON.parse(localStorage.getItem('user'))._id) {
          badge = '<span class="badge bg-warning text-dark">You Won! 🎉</span>';
        } else {
          badge = '<span class="badge bg-danger">Ended</span>';
        }
      }

      return `
        <div class="col-12">
          <div class="card mb-3 bg-transparent border-primary">
            <div class="row g-0 align-items-center">
              <div class="col-md-3">
                <img src="${product.image}" class="img-fluid rounded-start activity-image" alt="${product.title}">
              </div>
              <div class="col-md-7">
                <div class="card-body">
                  <h6 class="card-title text-primary mb-1">${product.title}</h6>
                  <p class="card-text small text-muted mb-1">Your Bid: <strong class="text-accent">${formatCurrency(bid.bidAmount)}</strong></p>
                  <p class="card-text"><small class="text-muted">Placed on ${new Date(bid.bidTime).toLocaleDateString()}</small></p>
                </div>
              </div>
              <div class="col-md-2 text-center">
                ${badge}
                <a href="/product-detail.html?id=${product._id}" class="btn btn-sm btn-outline-primary mt-2">View</a>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  } catch (error) {
    document.getElementById('my-bids-container').innerHTML = '<div class="text-danger">Failed to load bids.</div>';
  }
};

const fetchMyWishlist = async () => {
  try {
    const res = await apiFetch('/wishlist');
    if (res.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/login.html';
      return;
    }
    const wishlist = await res.json();
    const container = document.getElementById('my-wishlist-container');
    
    if (wishlist.length === 0) {
      container.innerHTML = '<div class="col-12 text-center text-muted">Your wishlist is empty.</div>';
      return;
    }

    container.innerHTML = wishlist.map(item => {
      const product = item.productId;
      if(!product) return '';
      
      return `
        <div class="col-md-6">
          <div class="card h-100 bg-transparent border-accent">
            <img src="${product.image}" class="card-img-top wishlist-image" alt="${product.title}">
            <div class="card-body p-3">
              <h6 class="card-title text-primary text-truncate">${product.title}</h6>
              <div class="d-flex justify-content-between align-items-center">
                <span class="text-accent fw-bold">${formatCurrency(product.currentBid)}</span>
                <a href="/product-detail.html?id=${product._id}" class="btn btn-sm btn-outline-accent">Bid Now</a>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  } catch (error) {
    document.getElementById('my-wishlist-container').innerHTML = '<div class="text-danger">Failed to load wishlist.</div>';
  }
};

const fetchMyWins = async () => {
  try {
    const res = await apiFetch('/winners/me');
    if (res.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/login.html';
      return;
    }

    const wins = await res.json();
    const container = document.getElementById('my-wins-container');

    if (wins.length === 0) {
      container.innerHTML = '<div class="col-12 text-center text-muted">You have not won any auctions yet.</div>';
      return;
    }

    container.innerHTML = wins.map(win => {
      const product = win.productId;
      if (!product) return '';

      return `
        <div class="col-md-6">
          <div class="card h-100 winner-card">
            <img src="${product.image}" class="card-img-top wishlist-image" alt="${product.title}">
            <div class="card-body p-3">
              <h6 class="card-title text-primary">${product.title}</h6>
              <p class="small text-muted mb-2">${product.animeName}</p>
              <div class="fw-bold text-success mb-2">Winning Bid: ${formatCurrency(win.winningBid)}</div>
              <p class="small text-muted mb-3">Won on ${new Date(win.declaredAt).toLocaleDateString()}</p>
              <a href="/product-detail.html?id=${product._id}" class="btn btn-sm btn-outline-primary">View Auction</a>
            </div>
          </div>
        </div>
      `;
    }).join('');
  } catch (error) {
    document.getElementById('my-wins-container').innerHTML = '<div class="text-danger">Failed to load wins.</div>';
  }
};
