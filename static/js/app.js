/**
 * Sourabh Mobile Shop — Interactive Client-side Engine (Phase 2 Enhanced)
 * Features:
 * - Reactive LocalStorage Cart State & Card Quantity Synchronizer
 * - Floating Mobile Sticky Cart Summary Bar
 * - Live Search Autocomplete & Quick Suggestion Engine
 * - Product Details Multi-Image Gallery Switcher & Buy Now Controller
 * - Location Switcher & Mock GPS Locator
 * - Live Order Tracker with Real-Time Milestone Animation
 * - Interactive Repair Estimator & Toast System
 */

// =========================================================================
// 1. STATE & STORAGE CONFIG
// =========================================================================

const STORAGE_KEYS = {
  CART: 'sourabh_cart_items',
  LOCATION: 'sourabh_delivery_location',
  ORDERS: 'sourabh_placed_orders',
  ACTIVE_ORDER: 'sourabh_active_tracking_order'
};

const DEFAULT_LOCATION = {
  id: 'dehri-bazar',
  name: 'Dehri Bazar',
  landmark: 'Main Market / Cinema Road',
  eta: '8–10 min',
  distance: '0.3 km'
};

// =========================================================================
// 2. CART CONTROLLER
// =========================================================================

const Cart = {
  getItems() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CART);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error reading cart', e);
      return [];
    }
  },

  saveItems(items) {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(items));
      this.updateUI();
      window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { items } }));
    } catch (e) {
      console.error('Error saving cart', e);
    }
  },

  addItem(product, qtyToAdd = 1) {
    const items = this.getItems();
    const existingIndex = items.findIndex(item => item.id == product.id);

    if (existingIndex > -1) {
      items[existingIndex].qty += qtyToAdd;
    } else {
      items.push({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        original_price: Number(product.original_price || product.price),
        image: product.image,
        category: product.category_name || product.category || 'Mobile Accessory',
        delivery_time: product.delivery_time || '⚡ 10 MINS',
        qty: qtyToAdd
      });
    }

    this.saveItems(items);
    Toast.show(`Added ${product.name} to cart!`, 'success');
  },

  updateQty(productId, delta) {
    let items = this.getItems();
    const index = items.findIndex(item => item.id == productId);

    if (index > -1) {
      items[index].qty += delta;
      if (items[index].qty <= 0) {
        items.splice(index, 1);
        Toast.show('Item removed from cart', 'info');
      }
      this.saveItems(items);
    }
  },

  removeItem(productId) {
    let items = this.getItems();
    items = items.filter(item => item.id != productId);
    this.saveItems(items);
    Toast.show('Item removed from cart', 'info');
  },

  clearCart() {
    localStorage.removeItem(STORAGE_KEYS.CART);
    this.updateUI();
    window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { items: [] } }));
  },

  getCount() {
    return this.getItems().reduce((total, item) => total + item.qty, 0);
  },

  getSubtotal() {
    return this.getItems().reduce((total, item) => total + (item.price * item.qty), 0);
  },

  getSavings() {
    return this.getItems().reduce((total, item) => {
      const orig = item.original_price || item.price;
      return total + ((orig - item.price) * item.qty);
    }, 0);
  },

  getDeliveryFee() {
    const subtotal = this.getSubtotal();
    if (subtotal === 0) return 0;
    return subtotal >= 199 ? 0 : 25;
  },

  getTotal() {
    const subtotal = this.getSubtotal();
    if (subtotal === 0) return 0;
    return subtotal + this.getDeliveryFee();
  },

  updateUI() {
    const count = this.getCount();
    const total = this.getTotal();
    const subtotal = this.getSubtotal();

    // Update cart badges
    document.querySelectorAll('.cart-badge-count').forEach(el => {
      el.textContent = count;
      if (count > 0) {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    });

    // Update cart price tags in headers
    document.querySelectorAll('.cart-total-display').forEach(el => {
      el.textContent = `₹${total}`;
    });

    // Update Mobile Floating Cart Pill
    this.updateMobileStickyCartBar();

    // Update Drawer if present
    this.renderDrawer();

    // Update Full Cart Page if on /cart/
    this.renderCartPage();

    // Update all product card button states
    this.syncProductCardButtons();
  },

  updateMobileStickyCartBar() {
    const bar = document.getElementById('mobile-sticky-cart-bar');
    if (!bar) return;

    const count = this.getCount();
    const total = this.getTotal();

    // Don't show if on cart page itself
    if (window.location.pathname.includes('/cart/')) {
      bar.classList.add('hidden');
      return;
    }

    if (count > 0) {
      bar.classList.remove('hidden');
      const countEl = bar.querySelector('.mobile-cart-item-count');
      const totalEl = bar.querySelector('.mobile-cart-total-amount');
      if (countEl) countEl.textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
      if (totalEl) totalEl.textContent = `₹${total}`;
    } else {
      bar.classList.add('hidden');
    }
  },

  syncProductCardButtons() {
    const items = this.getItems();
    const itemMap = {};
    items.forEach(it => { itemMap[it.id] = it.qty; });

    document.querySelectorAll('[data-product-id]').forEach(card => {
      const productId = card.getAttribute('data-product-id');
      const addBtn = card.querySelector('.btn-add-to-cart');
      const qtyControls = card.querySelector('.product-qty-controls');
      const qtyCount = card.querySelector('.product-qty-value');

      if (!addBtn || !qtyControls) return;

      const qty = itemMap[productId] || 0;

      if (qty > 0) {
        addBtn.classList.add('hidden');
        qtyControls.classList.remove('hidden');
        qtyControls.classList.add('flex');
        if (qtyCount) qtyCount.textContent = qty;
      } else {
        addBtn.classList.remove('hidden');
        qtyControls.classList.add('hidden');
        qtyControls.classList.remove('flex');
      }
    });
  },

  renderDrawer() {
    const container = document.getElementById('cart-drawer-items');
    const emptyState = document.getElementById('cart-drawer-empty');
    const footer = document.getElementById('cart-drawer-footer');
    if (!container) return;

    const items = this.getItems();

    if (items.length === 0) {
      container.innerHTML = '';
      if (emptyState) emptyState.classList.remove('hidden');
      if (footer) footer.classList.add('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');
    if (footer) footer.classList.remove('hidden');

    const subtotal = this.getSubtotal();
    const deliveryFee = this.getDeliveryFee();
    const total = this.getTotal();
    const savings = this.getSavings();

    // Render items list
    container.innerHTML = items.map(item => `
      <div class="flex items-center gap-3 p-3 bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:border-blue-200 transition-all">
        <img src="${item.image}" alt="${item.name}" class="w-16 h-16 rounded-xl object-contain bg-slate-50 flex-shrink-0 border border-slate-100 p-1" />
        <div class="flex-1 min-w-0">
          <span class="inline-block text-[9px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full mb-1">
            ${item.category}
          </span>
          <h4 class="text-xs font-bold text-slate-900 line-clamp-1 leading-snug mb-1">${item.name}</h4>
          <div class="flex items-center gap-2">
            <span class="text-sm font-black text-slate-950">₹${item.price}</span>
            ${item.original_price > item.price ? `<span class="text-xs text-slate-400 line-through">₹${item.original_price}</span>` : ''}
            <span class="text-[9px] font-semibold text-emerald-600">⚡ 10 min</span>
          </div>
        </div>
        
        <div class="flex items-center bg-blue-50 border border-blue-200 rounded-xl p-0.5">
          <button onclick="Cart.updateQty(${item.id}, -1)" class="w-7 h-7 flex items-center justify-center text-blue-700 hover:bg-blue-200 rounded-lg text-sm font-bold transition-colors">
            <i class="fa-solid fa-minus text-[10px]"></i>
          </button>
          <span class="w-6 text-center text-xs font-black text-blue-950">${item.qty}</span>
          <button onclick="Cart.updateQty(${item.id}, 1)" class="w-7 h-7 flex items-center justify-center text-blue-700 hover:bg-blue-200 rounded-lg text-sm font-bold transition-colors">
            <i class="fa-solid fa-plus text-[10px]"></i>
          </button>
        </div>
      </div>
    `).join('');

    // Summary Elements
    const drawerSubtotal = document.getElementById('drawer-subtotal');
    const drawerDelivery = document.getElementById('drawer-delivery');
    const drawerTotal = document.getElementById('drawer-total');
    const drawerSavings = document.getElementById('drawer-savings');
    const drawerFreeDeliveryBar = document.getElementById('drawer-free-delivery-bar');
    const drawerFreeDeliveryText = document.getElementById('drawer-free-delivery-text');

    if (drawerSubtotal) drawerSubtotal.textContent = `₹${subtotal}`;
    if (drawerDelivery) {
      drawerDelivery.textContent = deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`;
      drawerDelivery.className = deliveryFee === 0 ? 'text-xs font-bold text-emerald-600' : 'text-xs font-semibold text-slate-700';
    }
    if (drawerTotal) drawerTotal.textContent = `₹${total}`;
    if (drawerSavings && savings > 0) {
      drawerSavings.textContent = `You saved ₹${savings} on this order!`;
      drawerSavings.parentElement.classList.remove('hidden');
    } else if (drawerSavings) {
      drawerSavings.parentElement.classList.add('hidden');
    }

    if (drawerFreeDeliveryBar && drawerFreeDeliveryText) {
      if (subtotal >= 199) {
        drawerFreeDeliveryBar.style.width = '100%';
        drawerFreeDeliveryText.innerHTML = '<span class="text-emerald-600 font-bold">🎉 Congratulations! You unlocked FREE ~10 min delivery!</span>';
      } else {
        const remaining = 199 - subtotal;
        const percent = Math.min(100, Math.round((subtotal / 199) * 100));
        drawerFreeDeliveryBar.style.width = `${percent}%`;
        drawerFreeDeliveryText.innerHTML = `Add <strong>₹${remaining}</strong> more for <span class="font-bold text-blue-600">FREE Delivery</span>`;
      }
    }
  },

  renderCartPage() {
    const pageItems = document.getElementById('cart-page-items');
    const pageEmpty = document.getElementById('cart-page-empty');
    const pageContent = document.getElementById('cart-page-content');
    if (!pageItems) return;

    const items = this.getItems();

    if (items.length === 0) {
      if (pageEmpty) pageEmpty.classList.remove('hidden');
      if (pageContent) pageContent.classList.add('hidden');
      return;
    }

    if (pageEmpty) pageEmpty.classList.add('hidden');
    if (pageContent) pageContent.classList.remove('hidden');

    const subtotal = this.getSubtotal();
    const deliveryFee = this.getDeliveryFee();
    const total = this.getTotal();
    const savings = this.getSavings();

    pageItems.innerHTML = items.map(item => `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
        <div class="flex items-center gap-4">
          <img src="${item.image}" alt="${item.name}" class="w-20 h-20 rounded-xl object-contain bg-slate-50 border border-slate-100 flex-shrink-0 p-2" />
          <div>
            <span class="inline-block text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full mb-1">
              ${item.category}
            </span>
            <h3 class="text-sm sm:text-base font-bold text-slate-900 mb-1">${item.name}</h3>
            <div class="flex items-center gap-2">
              <span class="text-base font-black text-slate-900">₹${item.price}</span>
              ${item.original_price > item.price ? `<span class="text-xs text-slate-400 line-through">₹${item.original_price}</span>` : ''}
              <span class="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                ⚡ ~10 min
              </span>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-3 sm:pt-0">
          <div class="flex items-center bg-blue-50 border border-blue-200 rounded-xl p-1">
            <button onclick="Cart.updateQty(${item.id}, -1)" class="w-8 h-8 flex items-center justify-center text-blue-700 hover:bg-blue-200 rounded-lg text-sm font-bold transition-colors">
              <i class="fa-solid fa-minus text-xs"></i>
            </button>
            <span class="w-8 text-center text-sm font-black text-blue-950">${item.qty}</span>
            <button onclick="Cart.updateQty(${item.id}, 1)" class="w-8 h-8 flex items-center justify-center text-blue-700 hover:bg-blue-200 rounded-lg text-sm font-bold transition-colors">
              <i class="fa-solid fa-plus text-xs"></i>
            </button>
          </div>

          <div class="text-right">
            <div class="text-base font-black text-slate-900">₹${item.price * item.qty}</div>
            <button onclick="Cart.removeItem(${item.id})" class="text-xs text-rose-500 hover:text-rose-700 font-semibold hover:underline">
              <i class="fa-solid fa-trash-can mr-1"></i> Remove
            </button>
          </div>
        </div>
      </div>
    `).join('');

    const pageSubtotal = document.getElementById('cart-page-subtotal');
    const pageDelivery = document.getElementById('cart-page-delivery');
    const pageTotal = document.getElementById('cart-page-total');
    const pageSavings = document.getElementById('cart-page-savings');

    if (pageSubtotal) pageSubtotal.textContent = `₹${subtotal}`;
    if (pageDelivery) {
      pageDelivery.textContent = deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`;
      pageDelivery.className = deliveryFee === 0 ? 'text-sm font-bold text-emerald-600' : 'text-sm font-semibold text-slate-800';
    }
    if (pageTotal) pageTotal.textContent = `₹${total}`;
    if (pageSavings && savings > 0) {
      pageSavings.textContent = `-₹${savings}`;
    }
  }
};

// =========================================================================
// 3. PRODUCT DETAIL INTERACTION CONTROLLER
// =========================================================================

const ProductDetail = {
  activeQty: 1,

  changeQty(delta) {
    this.activeQty = Math.max(1, this.activeQty + delta);
    const qtyEl = document.getElementById('detail-qty-display');
    if (qtyEl) qtyEl.textContent = this.activeQty;

    const unitPriceEl = document.getElementById('detail-unit-price');
    const totalPriceEl = document.getElementById('detail-total-price');
    if (unitPriceEl && totalPriceEl) {
      const unitPrice = parseFloat(unitPriceEl.getAttribute('data-price') || '0');
      totalPriceEl.textContent = `₹${unitPrice * this.activeQty}`;
    }
  },

  switchImage(thumbnailEl, src) {
    const mainImg = document.getElementById('detail-main-image');
    if (mainImg) {
      mainImg.src = src;
      // Update active thumbnail border
      document.querySelectorAll('.detail-thumb-btn').forEach(btn => {
        btn.classList.remove('border-blue-600', 'ring-2', 'ring-blue-200');
        btn.classList.add('border-slate-200');
      });
      thumbnailEl.classList.remove('border-slate-200');
      thumbnailEl.classList.add('border-blue-600', 'ring-2', 'ring-blue-200');
    }
  },

  addToCartFromDetail(product) {
    Cart.addItem(product, this.activeQty);
    openCartDrawer();
  },

  buyNowFromDetail(product) {
    Cart.addItem(product, this.activeQty);
    window.location.href = '/cart/';
  }
};

// =========================================================================
// 4. SEARCH SUGGESTION & AUTOCOMPLETE ENGINE
// =========================================================================

const SearchEngine = {
  suggestions: [
    'Fast Chargers',
    'Type-C Cables',
    '11D Tempered Glass',
    'UV Curved Glass',
    'boAt Neckbands',
    'Airbuds ANC',
    'Smart Watches',
    'Camera Lens Protector',
    'Phone Covers',
    'SanDisk Memory Card',
    '360 Lamination Skin',
    'iPhone Fast Charger'
  ],

  init() {
    const inputs = document.querySelectorAll('.site-search-input');
    inputs.forEach(input => {
      const dropdown = input.closest('form')?.querySelector('.search-suggestions-dropdown');
      if (!dropdown) return;

      input.addEventListener('focus', () => {
        this.renderSuggestions(dropdown, input.value.trim());
        dropdown.classList.remove('hidden');
      });

      input.addEventListener('input', (e) => {
        this.renderSuggestions(dropdown, e.target.value.trim());
      });

      // Hide on click outside
      document.addEventListener('click', (e) => {
        if (!input.closest('.search-container')?.contains(e.target)) {
          dropdown.classList.add('hidden');
        }
      });
    });
  },

  renderSuggestions(dropdown, query) {
    let filtered = this.suggestions;
    if (query) {
      filtered = this.suggestions.filter(s => s.toLowerCase().includes(query.toLowerCase()));
    }

    if (filtered.length === 0) {
      dropdown.innerHTML = `
        <div class="p-3 text-xs text-slate-400 text-center font-medium">
          Press enter to search for "<strong>${query}</strong>"
        </div>
      `;
      return;
    }

    dropdown.innerHTML = `
      <div class="p-2 border-b border-slate-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center justify-between">
        <span>⚡ Quick Suggestions</span>
        <span>Dehri Delivery</span>
      </div>
      <div class="py-1">
        ${filtered.slice(0, 6).map(item => `
          <a href="/shop/?q=${encodeURIComponent(item)}" class="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors">
            <i class="fa-solid fa-magnifying-glass text-slate-400 text-[11px]"></i>
            <span>${item}</span>
            <span class="ml-auto text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">10 min</span>
          </a>
        `).join('')}
      </div>
    `;
  },

  clearSearch(form) {
    const input = form.querySelector('input[name="q"]');
    if (input) {
      input.value = '';
      input.focus();
    }
  }
};

// =========================================================================
// 5. MOBILE FILTER DRAWER
// =========================================================================

function openMobileFilterDrawer() {
  const drawer = document.getElementById('mobile-filter-drawer');
  if (drawer) {
    drawer.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }
}

function closeMobileFilterDrawer() {
  const drawer = document.getElementById('mobile-filter-drawer');
  if (drawer) {
    drawer.classList.add('hidden');
    document.body.style.overflow = '';
  }
}

// =========================================================================
// 6. LOCATION MANAGER
// =========================================================================

const LocationManager = {
  getLocation() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.LOCATION);
      return data ? JSON.parse(data) : DEFAULT_LOCATION;
    } catch (e) {
      return DEFAULT_LOCATION;
    }
  },

  setLocation(locationObj) {
    try {
      localStorage.setItem(STORAGE_KEYS.LOCATION, JSON.stringify(locationObj));
      this.updateUI();
      Toast.show(`Delivery location set to ${locationObj.name} (${locationObj.eta})`, 'success');
      this.closeModal();
    } catch (e) {
      console.error('Error saving location', e);
    }
  },

  updateUI() {
    const loc = this.getLocation();
    document.querySelectorAll('.current-location-text').forEach(el => {
      el.textContent = loc.name;
    });
    document.querySelectorAll('.current-location-eta').forEach(el => {
      el.textContent = loc.eta || '10 min';
    });
    document.querySelectorAll('.current-location-full').forEach(el => {
      el.textContent = `${loc.name}, Dehri-on-Sone (${loc.eta})`;
    });
  },

  openModal() {
    const modal = document.getElementById('location-modal');
    if (modal) {
      modal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    }
  },

  closeModal() {
    const modal = document.getElementById('location-modal');
    if (modal) {
      modal.classList.add('hidden');
      document.body.style.overflow = '';
    }
  },

  useCurrentLocation() {
    const btn = document.getElementById('btn-gps-location');
    if (btn) {
      btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin mr-2"></i> Detecting GPS in Dehri...';
      btn.disabled = true;
    }

    setTimeout(() => {
      this.setLocation({
        id: 'dehri-bazar',
        name: 'Dehri Bazar (Live GPS)',
        landmark: 'Near Sourabh Mobile Shop, Main Market',
        eta: '8–10 min',
        distance: '0.2 km'
      });
      if (btn) {
        btn.innerHTML = '<i class="fa-solid fa-location-crosshairs mr-2 text-blue-600"></i> Use Current Location (GPS)';
        btn.disabled = false;
      }
    }, 900);
  }
};

// =========================================================================
// 7. TOAST SYSTEM
// =========================================================================

const Toast = {
  show(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    const bgClass = type === 'success' ? 'bg-slate-900 text-white border-emerald-500' :
                    type === 'info' ? 'bg-blue-900 text-white border-blue-400' :
                    'bg-rose-900 text-white border-rose-400';

    const icon = type === 'success' ? '<i class="fa-solid fa-circle-check text-emerald-400"></i>' :
                 type === 'info' ? '<i class="fa-solid fa-circle-info text-blue-400"></i>' :
                 '<i class="fa-solid fa-triangle-exclamation text-rose-400"></i>';

    toast.className = `flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border-l-4 text-xs sm:text-sm font-semibold transform transition-all duration-300 translate-y-3 opacity-0 ${bgClass}`;
    toast.innerHTML = `
      <span>${icon}</span>
      <span class="flex-1">${message}</span>
      <button onclick="this.parentElement.remove()" class="text-slate-400 hover:text-white p-1">
        <i class="fa-solid fa-xmark"></i>
      </button>
    `;

    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-3', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
    });

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-x-full');
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }
};

// =========================================================================
// 8. CART DRAWER CONTROLLER
// =========================================================================

function openCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-drawer-overlay');
  const panel = document.getElementById('cart-drawer-panel');
  if (drawer && overlay && panel) {
    drawer.classList.remove('hidden');
    setTimeout(() => {
      overlay.classList.remove('opacity-0');
      overlay.classList.add('opacity-100');
      panel.classList.remove('translate-x-full');
      panel.classList.add('translate-x-0');
    }, 10);
    document.body.style.overflow = 'hidden';
    Cart.renderDrawer();
  }
}

function closeCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-drawer-overlay');
  const panel = document.getElementById('cart-drawer-panel');
  if (drawer && overlay && panel) {
    overlay.classList.remove('opacity-100');
    overlay.classList.add('opacity-0');
    panel.classList.remove('translate-x-0');
    panel.classList.add('translate-x-full');
    setTimeout(() => {
      drawer.classList.add('hidden');
      document.body.style.overflow = '';
    }, 300);
  }
}

// =========================================================================
// 9. CHECKOUT & ORDER MANAGER
// =========================================================================

const OrderManager = {
  placeMockOrder(event) {
    if (event) event.preventDefault();

    const items = Cart.getItems();
    if (items.length === 0) {
      Toast.show('Your cart is empty! Add accessories to order.', 'info');
      return;
    }

    const loc = LocationManager.getLocation();
    const orderId = 'SMS-' + Math.floor(100000 + Math.random() * 900000);
    const subtotal = Cart.getSubtotal();
    const deliveryFee = Cart.getDeliveryFee();
    const total = Cart.getTotal();

    const nameInput = document.getElementById('checkout-name');
    const phoneInput = document.getElementById('checkout-phone');
    const addressInput = document.getElementById('checkout-address');
    const paymentMethodInput = document.querySelector('input[name="payment_method"]:checked');

    const customerName = nameInput ? nameInput.value.trim() : 'Valued Customer';
    const customerPhone = phoneInput ? phoneInput.value.trim() : '9835557572';
    const customerAddress = addressInput ? addressInput.value.trim() : loc.name;
    const paymentMethod = paymentMethodInput ? paymentMethodInput.value : 'Cash on Delivery (COD)';

    const order = {
      id: orderId,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', Today',
      timestamp: Date.now(),
      status: 'CONFIRMED',
      statusStep: 1,
      items: items,
      subtotal: subtotal,
      deliveryFee: deliveryFee,
      total: total,
      location: loc,
      customer: {
        name: customerName,
        phone: customerPhone,
        address: customerAddress
      },
      paymentMethod: paymentMethod,
      rider: {
        name: 'Ravi Kumar (Local Partner)',
        phone: '9835557572',
        vehicle: 'Hero Splendor (BR-24-1102)'
      },
      etaMinutes: 10
    };

    const existingOrders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]');
    existingOrders.unshift(order);
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(existingOrders));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ORDER, JSON.stringify(order));

    Cart.clearCart();
    Toast.show(`🎉 Order ${orderId} placed! ⚡ 10-min delivery dispatched.`, 'success');

    setTimeout(() => {
      window.location.href = '/orders/';
    }, 900);
  },

  initTracker() {
    const trackerContainer = document.getElementById('live-order-tracker-container');
    if (!trackerContainer) return;

    let activeOrder = null;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ACTIVE_ORDER);
      if (data) activeOrder = JSON.parse(data);
    } catch (e) {}

    if (!activeOrder) {
      const allOrders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]');
      if (allOrders.length > 0) activeOrder = allOrders[0];
    }

    if (!activeOrder) {
      document.getElementById('no-active-orders')?.classList.remove('hidden');
      trackerContainer.classList.add('hidden');
      return;
    }

    document.getElementById('no-active-orders')?.classList.add('hidden');
    trackerContainer.classList.remove('hidden');

    this.renderTrackerUI(activeOrder);
    this.startLiveSimulation(activeOrder);
  },

  renderTrackerUI(order) {
    const idEl = document.getElementById('tracker-order-id');
    const timeEl = document.getElementById('tracker-order-time');
    const totalEl = document.getElementById('tracker-order-total');
    const addressEl = document.getElementById('tracker-delivery-address');
    const itemsList = document.getElementById('tracker-items-list');

    if (idEl) idEl.textContent = '#' + order.id;
    if (timeEl) timeEl.textContent = order.date;
    if (totalEl) totalEl.textContent = `₹${order.total}`;
    if (addressEl) addressEl.textContent = `${order.customer.address || order.location.name}, Dehri-on-Sone`;

    if (itemsList && order.items) {
      itemsList.innerHTML = order.items.map(it => `
        <div class="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0">
          <div class="flex items-center gap-2">
            <span class="w-5 h-5 flex items-center justify-center bg-blue-100 text-blue-800 rounded font-bold text-[10px]">${it.qty}x</span>
            <span class="font-medium text-slate-800">${it.name}</span>
          </div>
          <span class="font-bold text-slate-900">₹${it.price * it.qty}</span>
        </div>
      `).join('');
    }
  },

  startLiveSimulation(order) {
    const elapsedSeconds = Math.floor((Date.now() - order.timestamp) / 1000);
    let step = 1;
    let etaLeft = 10;

    if (elapsedSeconds < 25) {
      step = 1;
      etaLeft = 10;
    } else if (elapsedSeconds < 60) {
      step = 2;
      etaLeft = 8;
    } else if (elapsedSeconds < 120) {
      step = 3;
      etaLeft = 4;
    } else {
      step = 4;
      etaLeft = 0;
    }

    this.updateTrackerStepUI(step, etaLeft);

    if (step < 4) {
      const interval = setInterval(() => {
        const freshElapsed = Math.floor((Date.now() - order.timestamp) / 1000);
        if (freshElapsed >= 120) {
          this.updateTrackerStepUI(4, 0);
          clearInterval(interval);
        } else if (freshElapsed >= 60) {
          this.updateTrackerStepUI(3, Math.max(1, 10 - Math.floor(freshElapsed / 12)));
        } else if (freshElapsed >= 25) {
          this.updateTrackerStepUI(2, 8);
        }
      }, 5000);
    }
  },

  updateTrackerStepUI(step, etaMinutes) {
    const etaDisplay = document.getElementById('tracker-eta-countdown');
    const progressBar = document.getElementById('tracker-progress-bar');

    if (etaDisplay) {
      etaDisplay.textContent = step === 4 ? 'DELIVERED 🎉' : `${etaMinutes} Mins`;
    }

    if (progressBar) {
      const widths = ['20%', '50%', '80%', '100%'];
      progressBar.style.width = widths[step - 1] || '20%';
    }

    for (let i = 1; i <= 4; i++) {
      const stepDot = document.getElementById(`step-dot-${i}`);
      if (!stepDot) continue;

      if (i < step) {
        stepDot.className = 'w-9 h-9 rounded-full flex items-center justify-center bg-emerald-500 text-white shadow-md text-sm';
        stepDot.innerHTML = '<i class="fa-solid fa-check"></i>';
      } else if (i === step) {
        stepDot.className = 'w-9 h-9 rounded-full flex items-center justify-center bg-blue-600 text-white ring-4 ring-blue-100 shadow-md text-sm animate-pulse';
        stepDot.innerHTML = i === 1 ? '<i class="fa-solid fa-receipt"></i>' :
                            i === 2 ? '<i class="fa-solid fa-box-open"></i>' :
                            i === 3 ? '<i class="fa-solid fa-motorcycle"></i>' :
                            '<i class="fa-solid fa-house-chimney-check"></i>';
      } else {
        stepDot.className = 'w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 text-slate-400 text-sm';
      }
    }
  }
};

// =========================================================================
// 10. REPAIR ESTIMATOR CONTROLLER
// =========================================================================

const RepairEstimator = {
  calculate() {
    const brandSelect = document.getElementById('estimator-brand');
    const issueSelect = document.getElementById('estimator-issue');
    const resultBox = document.getElementById('estimator-result');
    const resultRange = document.getElementById('estimator-price-range');
    const resultTime = document.getElementById('estimator-time');
    const whatsappBtn = document.getElementById('estimator-whatsapp-btn');
    const callBtn = document.getElementById('estimator-call-btn');

    if (!brandSelect || !issueSelect || !resultBox) return;

    const brand = brandSelect.value;
    const issueOption = issueSelect.options[issueSelect.selectedIndex];
    const issueLabel = issueOption ? issueOption.text : '';
    const priceRange = issueOption ? issueOption.getAttribute('data-price') : '';

    if (!brand || !issueSelect.value) {
      resultBox.classList.add('hidden');
      return;
    }

    resultBox.classList.remove('hidden');
    if (resultRange) resultRange.textContent = priceRange || '₹299 - ₹1,499';
    if (resultTime) resultTime.textContent = '⚡ 20–35 Mins at Shop / Doorstep';

    const waText = encodeURIComponent(
      `Hello Sourabh Mobile Shop! I need a repair estimate for:\n📱 Phone: ${brand}\n🛠️ Issue: ${issueLabel}\nEstimated: ${priceRange}\nPlease confirm availability and pickup in Dehri.`
    );

    if (whatsappBtn) {
      whatsappBtn.href = `https://wa.me/919835557572?text=${waText}`;
    }
    if (callBtn) {
      callBtn.href = `tel:9835557572`;
    }
  }
};

// =========================================================================
// 11. GLOBAL INITIALIZATION
// =========================================================================

document.addEventListener('DOMContentLoaded', () => {
  LocationManager.updateUI();
  Cart.updateUI();
  SearchEngine.init();
  OrderManager.initTracker();

  // Add-to-cart Delegation
  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.btn-add-to-cart');
    if (addBtn) {
      const rawData = addBtn.getAttribute('data-product-json');
      if (rawData) {
        try {
          const product = JSON.parse(rawData);
          Cart.addItem(product);
        } catch (err) {
          console.error('Invalid product JSON', err);
        }
      }
    }
  });

  // Category horizontal scroll buttons
  const scroller = document.getElementById('category-scroll-container');
  const scrollLeftBtn = document.getElementById('scroll-cat-left');
  const scrollRightBtn = document.getElementById('scroll-cat-right');

  if (scroller && scrollLeftBtn && scrollRightBtn) {
    scrollLeftBtn.addEventListener('click', () => {
      scroller.scrollBy({ left: -240, behavior: 'smooth' });
    });
    scrollRightBtn.addEventListener('click', () => {
      scroller.scrollBy({ left: 240, behavior: 'smooth' });
    });
  }
});
