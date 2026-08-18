# SOURABH MOBILE SHOP & REPAIRING CENTRE 📱⚡
> **Modern Quick-Commerce Mobile Accessories & Repairing Web Application**  
> **Location**: Dehri Bazar, Dehri-on-Sone, Bihar - 821307  
> **Shop Contact / WhatsApp**: `+91 9835557572`  
> **Lead Developer**: **Ritik Raj** (📞 `+91 7643905649`)

---

## 🚀 Overview

**Sourabh Mobile Shop** is a specialized fast-commerce web platform engineered for a real local mobile shop in Dehri-on-Sone, Bihar. It provides:
1. **⚡ ~10–15 Minute Local Delivery**: Quick-commerce storefront for mobile accessories (chargers, tempered glass, cables, neckbands, earbuds, smart watches).
2. **🛠️ Mobile Repairing Hub & Booking**: Phone screen display/folder replacement, UV curved glass installation, battery replacement, and phone/laptop 360° lamination.
3. **💳 Direct Shop UPI / QR Payment Flow**: Seamless payment flow direct to the shop owner's personal UPI number (`9835557572`) without third-party gateway fees.
4. **📊 Shop Owner Admin Panel**: Complete dashboard for managing live orders, verifying payments, tracking delivery status, and updating product inventory.

---

## 🛠️ Technology Stack

- **Backend / Templating**: Python 3.13 / Django 6.0 Templates
- **Styling**: Tailwind CSS (via CDN) + Custom CSS
- **Frontend State**: Vanilla JavaScript (ES6+), Reactive `localStorage` Cart Engine
- **Icons & Fonts**: Font Awesome 6 Pro Icons, Google Fonts (*Plus Jakarta Sans*, *Outfit*)
- **Version Control**: Git & GitHub

---

## ✨ Features Breakdown

### 🛒 Customer Storefront
- **Home Page (`/`)**: Hero carousel, Category pills, Best Sellers, Fast Delivery strip, Repair Price Estimator, Testimonials.
- **Shop Catalog (`/shop/`)**: 4-column desktop / 2-column mobile responsive grid, Faceted sidebar filters (Category, Brand, Price Range, In Stock, Fast Delivery), Sorting, and Live Search Autocomplete.
- **Product Details (`/product/<id>/`)**: Multi-image interactive thumbnail gallery, stock availability at Dehri store, quantity selector with dynamic subtotal, `ADD TO CART`, `BUY NOW`, and WhatsApp order buttons.
- **Slide-in Cart Drawer & Page (`/cart/`)**: Real-time quantity modifiers, Free Delivery Threshold Progress Bar (₹199 target), itemized bill breakdown.
- **Checkout & Direct UPI (`/checkout/`)**: Multi-section checkout with simulated GPS locality detection, QR code scanner placeholder, UPI number copy (`9835557572`), and "I HAVE PAID" confirmation.
- **Order Success & Live Tracker (`/orders/`)**: 6-stage milestone progression timeline (Order Placed $\rightarrow$ Payment Verification $\rightarrow$ Order Confirmed $\rightarrow$ Preparing $\rightarrow$ Out for Delivery $\rightarrow$ Delivered).
- **Repair Service & Booking (`/repairing/`)**: Service cards and frontend booking request form with pre-filled WhatsApp confirmation.

### 👔 Shop Owner Admin Panel
- **Dashboard (`/admin-panel/`)**: 7 KPI stat cards (Today's Orders, Pending UPI, Confirmed, Preparing, Out for Delivery, Delivered, Total Sales), Recent Orders table, Repair Inquiries summary.
- **Orders Management (`/admin-panel/orders/`)**: Filterable orders table, Interactive Order Details modal, `✓ CONFIRM PAYMENT`, `✕ REJECT PAYMENT`, and 8-stage order status updater.
- **Product Inventory (`/admin-panel/products/`)**: Full product table, Stock count tracking, Add / Edit Product modal.
- **Category Management (`/admin-panel/categories/`)**: Grid of all 14 categories.
- **Repair Inquiries (`/admin-panel/repairs/`)**: Requests manager with status update and customer contact links.
- **Customer Directory (`/admin-panel/customers/`)**: Local customer profiles with repeat order metrics.
- **Store Settings (`/admin-panel/settings/`)**: Shop address, operating hours, primary UPI ID (`9835557572@upi`).

---

## 🏃 How to Run Locally

### 1. Clone Repository
```bash
git clone https://github.com/ritikrajaiml26/saurabh-mobile.git
cd saurabh-mobile
```

### 2. Set Up Virtual Environment (Optional but Recommended)
```bash
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate
```

### 3. Install Requirements
```bash
pip install django
```

### 4. Run Django Migrations & Server
```bash
python manage.py migrate
python manage.py runserver
```

Open your browser at **`http://127.0.0.1:8000/`** to view the customer store, or **`http://127.0.0.1:8000/admin-panel/`** for the admin dashboard.

---

## 👨‍💻 Developer & Ownership

- **Client**: Sourabh Mobile Shop & Repairing Centre (Dehri-on-Sone, Bihar)
- **Lead Developer**: **Ritik Raj** (📞 `7643905649`)
- **License**: Proprietary / All Rights Reserved © 2026
