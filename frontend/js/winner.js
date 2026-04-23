document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await apiFetch('/winners');
    const winners = await res.json();
    const container = document.getElementById('winners-container');
    
    if (winners.length === 0) {
      container.innerHTML = '<div class="col-12 text-center text-muted">No winners declared yet.</div>';
      return;
    }
    
    container.innerHTML = winners.map(winner => `
      <div class="col-md-6 col-lg-4">
        <div class="card h-100 winner-card">
          <div class="card-body text-center">
            <h4 class="text-accent mb-3">Winner Declared!</h4>
            <img src="${winner.winnerUserId.profileImage}" alt="winner" class="rounded-circle mb-3 border border-3 border-accent winner-avatar" width="80" height="80">
            <h5 class="text-white">${winner.winnerUserId.name}</h5>
            <hr class="bg-secondary">
            <h6 class="text-primary">${winner.productId.title}</h6>
            <p class="small text-muted mb-2">${winner.productId.animeName}</p>
            <div class="fw-bold fs-5 text-success">Winning Bid: ${formatCurrency(winner.winningBid)}</div>
            <p class="small text-muted mt-2 mb-0">Won on: ${new Date(winner.declaredAt).toLocaleDateString()}</p>
          </div>
        </div>
      </div>
    `).join('');
    
  } catch (error) {
    console.error(error);
    document.getElementById('winners-container').innerHTML = '<div class="col-12 text-center text-danger">Error loading winners.</div>';
  }
});
