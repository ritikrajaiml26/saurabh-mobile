from django.urls import path
from . import views

app_name = 'shop'

urlpatterns = [
    # Customer Routes
    path('', views.home_view, name='home'),
    path('shop/', views.shop_view, name='shop'),
    path('category/<slug:slug>/', views.category_detail_view, name='category_detail'),
    path('product/<int:product_id>/', views.product_detail_view, name='product_detail'),
    path('repairing/', views.repairing_view, name='repairing'),
    path('cart/', views.cart_view, name='cart'),
    path('checkout/', views.checkout_view, name='checkout'),
    path('order-success/', views.order_success_view, name='order_success'),
    path('orders/', views.orders_view, name='orders'),
    path('contact/', views.contact_view, name='contact'),

    # Shop Owner Admin Panel Routes (Phase 4)
    path('admin-panel/', views.admin_dashboard_view, name='admin_dashboard'),
    path('admin-panel/login/', views.admin_login_view, name='admin_login'),
    path('admin-panel/orders/', views.admin_orders_view, name='admin_orders'),
    path('admin-panel/products/', views.admin_products_view, name='admin_products'),
    path('admin-panel/categories/', views.admin_categories_view, name='admin_categories'),
    path('admin-panel/repairs/', views.admin_repairs_view, name='admin_repairs'),
    path('admin-panel/customers/', views.admin_customers_view, name='admin_customers'),
    path('admin-panel/settings/', views.admin_settings_view, name='admin_settings'),
]
