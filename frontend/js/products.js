let allProducts = [];

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await fetch(`${API_URL}/products`);
    allProducts = await res.json();
    renderProducts(allProducts);

    document.getElementById('search-input').addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase();
      const filtered = allProducts.filter(p => 
        p.title.toLowerCase().includes(term) || 
        p.animeName.toLowerCase().includes(term)
      );
      renderProducts(filtered);
    });
  } catch (error) {
    console.error(error);
  }
});

const renderProducts = (products) => {
  const container = document.getElementById('products-container');
  container.innerHTML = '';
  
  if (products.length === 0) {
    container.innerHTML = '<div class="col-12 text-center text-muted">No auctions found.</div>';
    return;
  }
  
  products.forEach(product => {
    let statusBadge = product.status === 'active' 
      ? '<span class="badge-new bg-success">Active</span>' 
      : (product.status === 'ended' ? '<span class="badge-new bg-danger">Ended</span>' : '<span class="badge-new bg-secondary">Upcoming</span>');

    const card = `
      <div class="col-md-4 col-lg-3">
        <div class="card h-100">
          <div class="position-relative">
            <img src="${product.image}" class="card-img-top" alt="${product.title}">
            ${statusBadge}
          </div>
          <div class="card-body">
            <h6 class="card-title text-primary text-truncate">${product.title}</h6>
            <p class="small text-muted mb-1">${product.animeName}</p>
            <div class="mb-2">
              <span class="text-accent fw-bold">Bid: ${formatCurrency(product.currentBid)}</span>
            </div>
            ${product.status === 'active' ? `<p class="small text-warning" id="timer-list-${product._id}"></p>` : ''}
            <a href="/product-detail.html?id=${product._id}" class="btn btn-outline-primary btn-sm w-100 mt-2">View Details</a>
          </div>
        </div>
      </div>
    `;
    container.insertAdjacentHTML('beforeend', card);
    
    if(product.status === 'active') {
      setInterval(() => {
        const timerEl = document.getElementById(`timer-list-${product._id}`);
        if(timerEl) {
          timerEl.innerText = `${formatTime(product.auctionEndTime)}`;
        }
      }, 1000);
    }
  });
};
