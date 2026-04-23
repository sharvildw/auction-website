let adminProducts = [];

document.addEventListener('DOMContentLoaded', async () => {
  const user = checkAuth();
  if (!user || user.role !== 'admin') {
    window.location.href = '/login.html';
    return;
  }

  const createForm = document.getElementById('create-product-form');
  const cancelEditBtn = document.getElementById('cancel-edit-btn');
  const refreshProductsBtn = document.getElementById('refresh-products-btn');
  const refreshUsersBtn = document.getElementById('refresh-users-btn');
  const finalizeWinnersBtn = document.getElementById('finalize-winners-btn');

  if (createForm) {
    createForm.addEventListener('submit', handleSaveProduct);
  }

  if (cancelEditBtn) {
    cancelEditBtn.addEventListener('click', resetProductForm);
  }

  if (refreshProductsBtn) {
    refreshProductsBtn.addEventListener('click', fetchAdminProducts);
  }

  if (refreshUsersBtn) {
    refreshUsersBtn.addEventListener('click', fetchUsers);
  }

  if (finalizeWinnersBtn) {
    finalizeWinnersBtn.addEventListener('click', finalizeWinners);
  }

  await Promise.all([fetchStats(), fetchAdminProducts(), fetchUsers()]);
});

const handleUnauthorized = () => {
  localStorage.removeItem('user');
  showToast('Admin session expired. Please login again.', 'error');
  setTimeout(() => {
    window.location.href = '/login.html';
  }, 1200);
};

const escapeHtml = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

const formatDateTime = (value) => {
  if (!value) return '';
  return new Date(value).toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const toDateTimeLocal = (value) => {
  if (!value) return '';
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

const fetchStats = async () => {
  try {
    const res = await apiFetch('/admin/stats');
    if (res.status === 401 || res.status === 403) {
      handleUnauthorized();
      return;
    }

    const stats = await res.json();

    document.getElementById('admin-stats').innerHTML = `
      <div class="col-md-6 col-xl">
        <div class="card p-3 text-center border-primary">
          <h2 class="text-primary">${stats.totalUsers}</h2>
          <p class="text-muted mb-0">Users</p>
        </div>
      </div>
      <div class="col-md-6 col-xl">
        <div class="card p-3 text-center border-info">
          <h2 class="text-info">${stats.totalProducts}</h2>
          <p class="text-muted mb-0">Auctions</p>
        </div>
      </div>
      <div class="col-md-6 col-xl">
        <div class="card p-3 text-center border-success">
          <h2 class="text-success">${stats.activeAuctions}</h2>
          <p class="text-muted mb-0">Active</p>
        </div>
      </div>
      <div class="col-md-6 col-xl">
        <div class="card p-3 text-center border-accent">
          <h2 class="text-accent">${stats.endedAuctions}</h2>
          <p class="text-muted mb-0">Ended</p>
        </div>
      </div>
      <div class="col-md-6 col-xl">
        <div class="card p-3 text-center border-warning">
          <h2 class="text-warning">${stats.totalBids}</h2>
          <p class="text-muted mb-0">Bids</p>
        </div>
      </div>
    `;
  } catch (error) {
    showToast('Failed to load admin stats', 'error');
  }
};

const fetchAdminProducts = async () => {
  const container = document.getElementById('admin-products-container');
  try {
    const res = await apiFetch('/products');
    adminProducts = await res.json();
    renderAdminProducts();
  } catch (error) {
    container.innerHTML = '<div class="text-danger">Failed to load auctions.</div>';
  }
};

const renderAdminProducts = () => {
  const container = document.getElementById('admin-products-container');

  if (!adminProducts.length) {
    container.innerHTML = '<div class="text-muted">No auctions have been created yet.</div>';
    return;
  }

  container.innerHTML = `
    <div class="table-responsive">
      <table class="table align-middle admin-table">
        <thead>
          <tr>
            <th>Auction</th>
            <th>Status</th>
            <th>Current Bid</th>
            <th>Ends</th>
            <th class="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${adminProducts.map(product => `
            <tr>
              <td>
                <div class="d-flex align-items-center gap-3">
                  <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" class="admin-thumb">
                  <div>
                    <div class="fw-semibold text-primary">${escapeHtml(product.title)}</div>
                    <small class="text-muted">${escapeHtml(product.animeName)}</small>
                  </div>
                </div>
              </td>
              <td><span class="badge ${getStatusBadgeClass(product.status)}">${escapeHtml(product.status)}</span></td>
              <td class="text-accent fw-semibold">${formatCurrency(product.currentBid || product.startingPrice)}</td>
              <td>${formatDateTime(product.auctionEndTime)}</td>
              <td class="text-end">
                <button class="btn btn-sm btn-outline-primary me-2" data-action="edit" data-id="${product._id}">Edit</button>
                <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${product._id}">Delete</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  container.querySelectorAll('[data-action="edit"]').forEach(button => {
    button.addEventListener('click', () => fillProductForm(button.dataset.id));
  });

  container.querySelectorAll('[data-action="delete"]').forEach(button => {
    button.addEventListener('click', () => deleteProduct(button.dataset.id));
  });
};

const getStatusBadgeClass = (status) => {
  if (status === 'active') return 'bg-success';
  if (status === 'ended') return 'bg-danger';
  return 'bg-secondary';
};

const fetchUsers = async () => {
  const container = document.getElementById('admin-users-container');
  try {
    const res = await apiFetch('/admin/users');
    if (res.status === 401 || res.status === 403) {
      handleUnauthorized();
      return;
    }

    const users = await res.json();

    if (!users.length) {
      container.innerHTML = '<div class="text-muted">No users found.</div>';
      return;
    }

    container.innerHTML = `
      <div class="table-responsive">
        <table class="table align-middle admin-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            ${users.map(user => `
              <tr>
                <td>
                  <div class="d-flex align-items-center gap-3">
                    <img src="${escapeHtml(user.profileImage)}" alt="${escapeHtml(user.name)}" class="admin-avatar">
                    <span class="fw-semibold">${escapeHtml(user.name)}</span>
                  </div>
                </td>
                <td>${escapeHtml(user.email)}</td>
                <td><span class="badge ${user.role === 'admin' ? 'bg-primary' : 'bg-secondary'}">${escapeHtml(user.role)}</span></td>
                <td>${formatDateTime(user.createdAt)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (error) {
    container.innerHTML = '<div class="text-danger">Failed to load users.</div>';
  }
};

const fillProductForm = (productId) => {
  const product = adminProducts.find(item => item._id === productId);
  if (!product) return;

  document.getElementById('p-id').value = product._id;
  document.getElementById('p-title').value = product.title;
  document.getElementById('p-anime').value = product.animeName;
  document.getElementById('p-desc').value = product.description;
  document.getElementById('p-image').value = product.image;
  document.getElementById('p-category').value = product.category;
  document.getElementById('p-price').value = product.startingPrice;
  document.getElementById('p-start').value = toDateTimeLocal(product.auctionStartTime);
  document.getElementById('p-end').value = toDateTimeLocal(product.auctionEndTime);
  document.getElementById('p-status').value = product.status;
  document.getElementById('product-form-title').innerText = 'Edit Auction';
  document.getElementById('product-submit-btn').innerText = 'Update Auction';
  document.getElementById('cancel-edit-btn').classList.remove('d-none');
  document.getElementById('create-product-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const resetProductForm = () => {
  document.getElementById('create-product-form').reset();
  document.getElementById('p-id').value = '';
  document.getElementById('product-form-title').innerText = 'Create New Auction';
  document.getElementById('product-submit-btn').innerText = 'Create Auction';
  document.getElementById('cancel-edit-btn').classList.add('d-none');
};

const getProductFormData = () => ({
  title: document.getElementById('p-title').value.trim(),
  animeName: document.getElementById('p-anime').value.trim(),
  description: document.getElementById('p-desc').value.trim(),
  image: document.getElementById('p-image').value.trim(),
  category: document.getElementById('p-category').value,
  startingPrice: Number(document.getElementById('p-price').value),
  auctionStartTime: document.getElementById('p-start').value,
  auctionEndTime: document.getElementById('p-end').value,
  status: document.getElementById('p-status').value,
});

const handleSaveProduct = async (e) => {
  e.preventDefault();

  const productId = document.getElementById('p-id').value;
  const productData = getProductFormData();

  if (new Date(productData.auctionEndTime) <= new Date(productData.auctionStartTime)) {
    showToast('End time must be after start time', 'error');
    return;
  }

  try {
    const res = await apiFetch(productId ? `/admin/products/${productId}` : '/admin/products', {
      method: productId ? 'PUT' : 'POST',
      body: JSON.stringify(productData),
    });

    const data = await res.json();

    if (res.ok) {
      showToast(productId ? 'Auction updated successfully!' : 'Auction created successfully!');
      resetProductForm();
      await Promise.all([fetchStats(), fetchAdminProducts()]);
    } else if (res.status === 401 || res.status === 403) {
      handleUnauthorized();
    } else {
      showToast(data.message || 'Error saving auction', 'error');
    }
  } catch (error) {
    showToast('Failed to connect to server', 'error');
  }
};

const deleteProduct = async (productId) => {
  const product = adminProducts.find(item => item._id === productId);
  if (!product || !confirm(`Delete "${product.title}"? This cannot be undone.`)) return;

  try {
    const res = await apiFetch(`/admin/products/${productId}`, {
      method: 'DELETE',
    });

    if (res.ok) {
      showToast('Auction deleted successfully!');
      await Promise.all([fetchStats(), fetchAdminProducts()]);
    } else if (res.status === 401 || res.status === 403) {
      handleUnauthorized();
    } else {
      const data = await res.json();
      showToast(data.message || 'Error deleting auction', 'error');
    }
  } catch (error) {
    showToast('Failed to delete auction', 'error');
  }
};

const finalizeWinners = async () => {
  const result = document.getElementById('finalize-winners-result');
  const button = document.getElementById('finalize-winners-btn');

  button.disabled = true;
  result.innerText = 'Checking ended auctions...';

  try {
    const res = await apiFetch('/winners/finalize', { method: 'POST' });
    const data = await res.json();

    if (res.ok) {
      result.innerText = `${data.winnersDeclared} winner(s) declared, ${data.endedWithoutBids} auction(s) ended without bids, ${data.skipped} skipped.`;
      showToast('Winner finalization complete!');
      await Promise.all([fetchStats(), fetchAdminProducts()]);
    } else if (res.status === 401 || res.status === 403) {
      handleUnauthorized();
    } else {
      result.innerText = '';
      showToast(data.message || 'Could not finalize winners', 'error');
    }
  } catch (error) {
    result.innerText = '';
    showToast('Failed to finalize winners', 'error');
  } finally {
    button.disabled = false;
  }
};
