/**
 * SOURABH MOBILE SHOP - Shop Owner Admin Panel Controller
 * Phase 4 Interactive Frontend Logic
 */

const AdminController = {
  activeOrder: null,

  init() {
    // Check if initial custom orders exist in localStorage
    this.syncLocalOrders();
  },

  syncLocalOrders() {
    try {
      const placedOrders = JSON.parse(localStorage.getItem('sourabh_placed_orders') || '[]');
      if (placedOrders.length > 0) {
        // Local placed orders exist - can be referenced
      }
    } catch (e) {}
  },

  // Toggle Mobile Admin Sidebar
  toggleMobileSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    const overlay = document.getElementById('admin-sidebar-overlay');
    if (sidebar && overlay) {
      if (sidebar.classList.contains('-translate-x-full')) {
        sidebar.classList.remove('-translate-x-full');
        overlay.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
      } else {
        sidebar.classList.add('-translate-x-full');
        overlay.classList.add('hidden');
        document.body.style.overflow = 'auto';
      }
    }
  },

  closeMobileSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    const overlay = document.getElementById('admin-sidebar-overlay');
    if (sidebar) sidebar.classList.add('-translate-x-full');
    if (overlay) overlay.classList.add('hidden');
    document.body.style.overflow = 'auto';
  },

  // View Order Details Modal
  viewOrder(orderData) {
    this.activeOrder = orderData;
    const modal = document.getElementById('admin-order-modal');
    if (!modal) return;

    // Fill Modal Fields
    document.getElementById('modal-order-id').textContent = '#' + orderData.id;
    document.getElementById('modal-order-time').textContent = orderData.time || 'Today';
    document.getElementById('modal-cust-name').textContent = orderData.customer_name || 'Customer';
    document.getElementById('modal-cust-phone').textContent = orderData.phone || '9835557572';
    document.getElementById('modal-cust-phone-link').href = 'tel:' + (orderData.phone || '9835557572');
    document.getElementById('modal-cust-wa-link').href = 'https://wa.me/91' + (orderData.phone || '9835557572');
    
    document.getElementById('modal-delivery-addr').textContent = orderData.address || 'Dehri Bazar, Dehri-on-Sone';
    document.getElementById('modal-delivery-landmark').textContent = orderData.landmark || 'Dehri';
    document.getElementById('modal-delivery-loc').textContent = orderData.location || 'Dehri Bazar';

    document.getElementById('modal-payment-status').textContent = orderData.payment_status || 'Payment Pending';
    this.updatePaymentBadge(orderData.payment_status);

    document.getElementById('modal-order-status-select').value = orderData.order_status || 'New Order';

    // Populate Items List
    const itemsContainer = document.getElementById('modal-order-items');
    if (itemsContainer && orderData.items) {
      itemsContainer.innerHTML = orderData.items.map(it => `
        <div class="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100">
          <div class="flex items-center gap-2.5">
            <img src="${it.image || 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=100'}" class="w-10 h-10 object-contain rounded-lg bg-white border border-slate-200 p-0.5" />
            <div>
              <div class="text-xs font-bold text-slate-900">${it.name}</div>
              <div class="text-[10px] text-slate-500 font-semibold">${it.qty} × ₹${it.price}</div>
            </div>
          </div>
          <div class="text-xs font-black text-slate-900">₹${it.price * it.qty}</div>
        </div>
      `).join('');
    }

    document.getElementById('modal-subtotal').textContent = '₹' + (orderData.subtotal || orderData.amount);
    document.getElementById('modal-delivery-fee').textContent = (orderData.delivery_fee === 0 ? 'FREE' : '₹' + orderData.delivery_fee);
    document.getElementById('modal-total').textContent = '₹' + orderData.amount;

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  },

  closeOrderModal() {
    const modal = document.getElementById('admin-order-modal');
    if (modal) {
      modal.classList.add('hidden');
      document.body.style.overflow = 'auto';
    }
  },

  updatePaymentBadge(status) {
    const badge = document.getElementById('modal-payment-status');
    if (!badge) return;
    if (status === 'Payment Verified' || status === 'VERIFIED') {
      badge.className = 'text-xs font-black uppercase text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300';
      badge.textContent = '✓ PAYMENT VERIFIED';
    } else if (status === 'Rejected') {
      badge.className = 'text-xs font-black uppercase text-rose-800 bg-rose-100 px-3 py-1 rounded-full border border-rose-300';
      badge.textContent = '✕ PAYMENT REJECTED';
    } else {
      badge.className = 'text-xs font-black uppercase text-amber-800 bg-amber-100 px-3 py-1 rounded-full border border-amber-300';
      badge.textContent = '● PAYMENT PENDING';
    }
  },

  // Confirm Payment Action (✓ CONFIRM PAYMENT)
  confirmPayment() {
    if (!this.activeOrder) return;
    this.activeOrder.payment_status = 'Payment Verified';
    this.updatePaymentBadge('Payment Verified');

    // Automatically advance order status to Confirmed or Preparing
    const statusSelect = document.getElementById('modal-order-status-select');
    if (statusSelect) {
      statusSelect.value = 'Confirmed';
    }

    // Update row on table if exists
    const rowPayment = document.getElementById(`row-payment-${this.activeOrder.id}`);
    if (rowPayment) {
      rowPayment.innerHTML = `
        <span class="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
          <i class="fa-solid fa-check"></i> Verified
        </span>
      `;
    }

    Toast.show(`✓ Payment Verified for #${this.activeOrder.id}!`, 'success');
  },

  // Reject Payment Action (✕ REJECT PAYMENT)
  rejectPayment() {
    if (!this.activeOrder) return;
    this.activeOrder.payment_status = 'Rejected';
    this.updatePaymentBadge('Rejected');

    const statusSelect = document.getElementById('modal-order-status-select');
    if (statusSelect) {
      statusSelect.value = 'Cancelled';
    }

    const rowPayment = document.getElementById(`row-payment-${this.activeOrder.id}`);
    if (rowPayment) {
      rowPayment.innerHTML = `
        <span class="inline-flex items-center gap-1 text-[10px] font-bold text-rose-800 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
          <i class="fa-solid fa-xmark"></i> Rejected
        </span>
      `;
    }

    Toast.show(`Payment Rejected for #${this.activeOrder.id}`, 'error');
  },

  // Update Order Status (New Order -> Confirmed -> Preparing -> Out for Delivery -> Delivered)
  updateOrderStatus(newStatus) {
    if (!this.activeOrder) return;
    this.activeOrder.order_status = newStatus;

    const rowStatus = document.getElementById(`row-status-${this.activeOrder.id}`);
    if (rowStatus) {
      rowStatus.textContent = newStatus;
    }

    Toast.show(`Order #${this.activeOrder.id} status changed to: ${newStatus}`, 'info');
  },

  // Product Add / Edit Modal
  openAddProductModal() {
    const modal = document.getElementById('admin-product-modal');
    const title = document.getElementById('product-modal-title');
    const form = document.getElementById('product-modal-form');
    if (form) form.reset();
    if (title) title.textContent = 'Add New Product';
    if (modal) {
      modal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    }
  },

  openEditProductModal(productData) {
    const modal = document.getElementById('admin-product-modal');
    const title = document.getElementById('product-modal-title');
    if (title) title.textContent = 'Edit Product: ' + productData.name;

    document.getElementById('prod-name').value = productData.name || '';
    document.getElementById('prod-category').value = productData.category_slug || 'tempered-glass';
    document.getElementById('prod-brand').value = productData.brand || 'Sourabh Pro Edition';
    document.getElementById('prod-price').value = productData.price || '';
    document.getElementById('prod-orig-price').value = productData.original_price || '';
    document.getElementById('prod-stock').value = productData.stock_count || 50;
    document.getElementById('prod-avail').value = productData.in_stock ? '1' : '0';
    document.getElementById('prod-delivery').value = productData.delivery_time || '⚡ 10 MINS';
    document.getElementById('prod-image').value = productData.image || '';
    document.getElementById('prod-desc').value = productData.description || '';

    if (modal) {
      modal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    }
  },

  closeProductModal() {
    const modal = document.getElementById('admin-product-modal');
    if (modal) {
      modal.classList.add('hidden');
      document.body.style.overflow = 'auto';
    }
  },

  saveProduct(e) {
    e.preventDefault();
    const name = document.getElementById('prod-name').value;
    this.closeProductModal();
    Toast.show(`Product "${name}" saved successfully!`, 'success');
  },

  deleteProduct(name) {
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      Toast.show(`Product "${name}" deleted from store inventory`, 'error');
    }
  },

  // Repair Request Status Update
  updateRepairStatus(reqId, newStatus) {
    Toast.show(`Repair ${reqId} updated to: ${newStatus}`, 'success');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  AdminController.init();
});
