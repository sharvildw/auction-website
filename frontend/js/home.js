document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await fetch(`${API_URL}/products`);
    const products = await res.json();
    
    const container = document.getElementById('featured-auctions');
    container.innerHTML = '';
    
    if (products.length === 0) {
      container.innerHTML = '<div class="col-12 text-center text-muted">No active auctions at the moment.</div>';
      return;
    }
    
    // Only show top 3 active products
    const activeProducts = products.filter(p => p.status === 'active').slice(0, 3);
    
    activeProducts.forEach(product => {
      const card = `
        <div class="col-md-4">
          <div class="card h-100">
            <div class="position-relative">
              <img src="${product.image}" class="card-img-top" alt="${product.title}">
              <span class="badge-new">Active</span>
            </div>
            <div class="card-body">
              <h5 class="card-title text-primary">${product.title}</h5>
              <h6 class="text-muted mb-2">${product.animeName}</h6>
              <div class="d-flex justify-content-between mb-3">
                <span>Start Price: ${formatCurrency(product.startingPrice)}</span>
                <span class="text-accent fw-bold">Current Bid: ${formatCurrency(product.currentBid)}</span>
              </div>
              <p class="small text-warning" id="timer-${product._id}">Ends in: Loading...</p>
              <a href="/product-detail.html?id=${product._id}" class="btn btn-primary w-100 mt-2">Bid Now</a>
            </div>
          </div>
        </div>
      `;
      container.insertAdjacentHTML('beforeend', card);
      
      // Setup timer
      setInterval(() => {
        const timerEl = document.getElementById(`timer-${product._id}`);
        if(timerEl) {
          timerEl.innerText = `Ends in: ${formatTime(product.auctionEndTime)}`;
        }
      }, 1000);
    });
    
  } catch (err) {
    console.error(err);
    document.getElementById('featured-auctions').innerHTML = '<div class="col-12 text-center text-danger">Error loading auctions.</div>';
  }
});
