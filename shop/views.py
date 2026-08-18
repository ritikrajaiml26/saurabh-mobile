from django.shortcuts import render, redirect
from django.http import JsonResponse
from .data import (
    SHOP_INFO,
    DEHRI_LOCATIONS,
    CATEGORIES,
    PRODUCTS,
    BRANDS,
    PRICE_RANGES,
    REPAIR_SERVICES,
    PHONE_BRANDS,
    REPAIR_ISSUES,
    TESTIMONIALS,
    ADMIN_STATS,
    MOCK_ADMIN_ORDERS,
    MOCK_REPAIR_REQUESTS,
    MOCK_CUSTOMERS,
)

# =========================================================================
# CUSTOMER FACING VIEWS
# =========================================================================

def home_view(request):
    popular_products = [p for p in PRODUCTS if p.get('is_popular')][:8]
    fast_delivery_products = [p for p in PRODUCTS if p.get('is_fast_delivery')][:8]
    
    context = {
        'hero_title': 'Mobile Accessories Delivered in 10 Minutes',
        'hero_subtitle': 'Chargers, cables, tempered glass, earphones, smart watches and more — delivered quickly in Dehri.',
        'categories': CATEGORIES,
        'popular_products': popular_products,
        'fast_delivery_products': fast_delivery_products,
        'repair_services_preview': REPAIR_SERVICES[:8],
        'testimonials': TESTIMONIALS,
        'phone_brands': PHONE_BRANDS,
        'repair_issues': REPAIR_ISSUES,
        'page_title': 'Sourabh Mobile Shop — 10 Min Delivery & Mobile Repairing in Dehri',
        'active_page': 'home',
    }
    return render(request, 'shop/home.html', context)

def shop_view(request):
    selected_category = request.GET.get('category', 'all')
    selected_brand = request.GET.get('brand', 'all')
    selected_price = request.GET.get('price', 'all')
    in_stock_only = request.GET.get('in_stock', '') == '1'
    fast_delivery_only = request.GET.get('fast_delivery', '') == '1'
    search_query = request.GET.get('q', '').strip().lower()
    sort_by = request.GET.get('sort', 'popular')

    filtered_products = PRODUCTS

    if selected_category and selected_category != 'all':
        filtered_products = [p for p in filtered_products if p.get('category_slug') == selected_category]

    if selected_brand and selected_brand != 'all':
        filtered_products = [p for p in filtered_products if p.get('brand') == selected_brand]

    if selected_price and selected_price != 'all':
        pr = next((p for p in PRICE_RANGES if p['id'] == selected_price), None)
        if pr:
            filtered_products = [p for p in filtered_products if pr['min'] <= p['price'] <= pr['max']]

    if in_stock_only:
        filtered_products = [p for p in filtered_products if p.get('in_stock', True)]

    if fast_delivery_only:
        filtered_products = [p for p in filtered_products if p.get('is_fast_delivery', True)]

    if search_query:
        filtered_products = [
            p for p in filtered_products 
            if search_query in p['name'].lower() 
            or search_query in p.get('category_name', '').lower()
            or search_query in p.get('brand', '').lower()
            or search_query in p.get('description', '').lower()
            or any(search_query in spec.lower() for spec in p.get('specs', []))
        ]

    if sort_by == 'price_low':
        filtered_products = sorted(filtered_products, key=lambda x: x['price'])
    elif sort_by == 'price_high':
        filtered_products = sorted(filtered_products, key=lambda x: x['price'], reverse=True)
    elif sort_by == 'rating':
        filtered_products = sorted(filtered_products, key=lambda x: float(x.get('rating', 0)), reverse=True)
    elif sort_by == 'newest':
        filtered_products = sorted(filtered_products, key=lambda x: (x.get('is_new', False), x['id']), reverse=True)

    active_category_obj = next((c for c in CATEGORIES if c['slug'] == selected_category), None)

    active_filter_count = 0
    if selected_category != 'all': active_filter_count += 1
    if selected_brand != 'all': active_filter_count += 1
    if selected_price != 'all': active_filter_count += 1
    if in_stock_only: active_filter_count += 1
    if fast_delivery_only: active_filter_count += 1

    context = {
        'products': filtered_products,
        'categories': CATEGORIES,
        'brands': BRANDS,
        'price_ranges': PRICE_RANGES,
        'selected_category': selected_category,
        'selected_brand': selected_brand,
        'selected_price': selected_price,
        'in_stock_only': in_stock_only,
        'fast_delivery_only': fast_delivery_only,
        'active_category_obj': active_category_obj,
        'active_filter_count': active_filter_count,
        'search_query': search_query,
        'sort_by': sort_by,
        'total_count': len(filtered_products),
        'page_title': f"{active_category_obj['name'] if active_category_obj else 'Shop Mobile Accessories'} — Sourabh Mobile Shop",
        'active_page': 'shop',
    }
    return render(request, 'shop/shop.html', context)

def category_detail_view(request, slug):
    return redirect(f'/shop/?category={slug}')

def product_detail_view(request, product_id):
    product = next((p for p in PRODUCTS if p['id'] == product_id), None)
    if not product:
        return redirect('shop:shop')
    
    related_products = [
        p for p in PRODUCTS 
        if (p.get('category_slug') == product.get('category_slug') or p.get('brand') == product.get('brand'))
        and p['id'] != product_id
    ][:4]
    
    if len(related_products) < 4:
        fillers = [p for p in PRODUCTS if p['id'] != product_id and p not in related_products][:4 - len(related_products)]
        related_products.extend(fillers)

    context = {
        'product': product,
        'related_products': related_products,
        'page_title': f"{product['name']} — ⚡ 10 Min Delivery",
        'active_page': 'shop',
    }
    return render(request, 'shop/product_detail.html', context)

def repairing_view(request):
    context = {
        'services': REPAIR_SERVICES,
        'phone_brands': PHONE_BRANDS,
        'repair_issues': REPAIR_ISSUES,
        'page_title': 'Mobile Repairing & Lamination Centre — Sourabh Mobile Shop Dehri',
        'active_page': 'repairing',
    }
    return render(request, 'shop/repairing.html', context)

def cart_view(request):
    context = {
        'suggested_products': PRODUCTS[:4],
        'page_title': 'Your Shopping Cart — Sourabh Mobile Shop',
        'active_page': 'cart',
    }
    return render(request, 'shop/cart.html', context)

def checkout_view(request):
    context = {
        'suggested_products': PRODUCTS[:3],
        'page_title': 'Checkout & Direct UPI Payment — Sourabh Mobile Shop',
        'active_page': 'cart',
    }
    return render(request, 'shop/checkout.html', context)

def order_success_view(request):
    context = {
        'page_title': 'Order Placed Successfully — Sourabh Mobile Shop',
        'active_page': 'orders',
    }
    return render(request, 'shop/order_success.html', context)

def orders_view(request):
    context = {
        'page_title': 'My Orders & Live Delivery Tracker — Sourabh Mobile Shop',
        'active_page': 'orders',
    }
    return render(request, 'shop/orders.html', context)

def contact_view(request):
    context = {
        'page_title': 'Visit Sourabh Mobile Shop — Dehri Bazar Contact & Map',
        'active_page': 'contact',
    }
    return render(request, 'shop/contact.html', context)

# =========================================================================
# SHOP OWNER ADMIN PANEL VIEWS (Phase 4)
# =========================================================================

def admin_dashboard_view(request):
    context = {
        'stats': ADMIN_STATS,
        'recent_orders': MOCK_ADMIN_ORDERS,
        'recent_repairs': MOCK_REPAIR_REQUESTS[:4],
        'page_title': 'Sourabh Mobile Shop — Admin Dashboard',
        'admin_active': 'dashboard',
    }
    return render(request, 'admin/dashboard.html', context)

def admin_login_view(request):
    context = {
        'page_title': 'Shop Owner Admin Login — Sourabh Mobile Shop',
        'admin_active': 'login',
    }
    return render(request, 'admin/login.html', context)

def admin_orders_view(request):
    context = {
        'orders': MOCK_ADMIN_ORDERS,
        'stats': ADMIN_STATS,
        'page_title': 'Manage Customer Orders — Admin Panel',
        'admin_active': 'orders',
    }
    return render(request, 'admin/orders.html', context)

def admin_products_view(request):
    context = {
        'products': PRODUCTS,
        'categories': CATEGORIES,
        'brands': BRANDS,
        'total_products': len(PRODUCTS),
        'page_title': 'Product & Inventory Management — Admin Panel',
        'admin_active': 'products',
    }
    return render(request, 'admin/products.html', context)

def admin_categories_view(request):
    context = {
        'categories': CATEGORIES,
        'page_title': 'Category Management — Admin Panel',
        'admin_active': 'categories',
    }
    return render(request, 'admin/categories.html', context)

def admin_repairs_view(request):
    context = {
        'repairs': MOCK_REPAIR_REQUESTS,
        'page_title': 'Repair Service Requests — Admin Panel',
        'admin_active': 'repairs',
    }
    return render(request, 'admin/repairs.html', context)

def admin_customers_view(request):
    context = {
        'customers': MOCK_CUSTOMERS,
        'page_title': 'Customer Directory — Admin Panel',
        'admin_active': 'customers',
    }
    return render(request, 'admin/customers.html', context)

def admin_settings_view(request):
    context = {
        'shop': SHOP_INFO,
        'locations': DEHRI_LOCATIONS,
        'page_title': 'Store Settings & UPI Configuration — Admin Panel',
        'admin_active': 'settings',
    }
    return render(request, 'admin/settings.html', context)
