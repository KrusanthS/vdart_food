# vdartFood 🍕

A premium, full-stack food delivery platform built with a "State of the Art" design philosophy. vdartFood connects customers, restaurant sellers, and system administrators in a seamless, real-time ecosystem.

## 🌟 Key Features

### 👤 Customer Experience
- **Interactive Menu:** Browse restaurants and view menus with high-quality images.
- **Dynamic Cart:** Real-time cart management with restaurant-locking security.
- **Fast Checkout:** Streamlined order placement process.
- **Order Tracking:** Track your food from the kitchen to your doorstep.
- **Feedback System:** Rate and review restaurants.

### 🏪 Seller Dashboard (Premium)
- **Business Profile:** Manage shop images, locations, contact info, and operational hours.
- **Menu Management:** Add, update, and categorize menu items with real-time previews.
- **Performance Analytics:** 7-day revenue charts, today's order health, and status breakdowns.
- **Real-time Orders:** Step-by-step order advancement (Placed → Preparing → Out for Delivery → Delivered).
- **Auto-Login:** Immediate dashboard access after shop registration.

### 🛡️ Admin Control Center
- **User Management:** Categorized views for Admins, Sellers, and Customers.
- **License Approval:** Grant or revoke seller licenses to control shop quality.
- **Unified Inventory:** Manage all restaurants and their menu items centrally.
- **System Stats:** Overview of total platform growth and activity.

## 🛠️ Tech Stack

- **Frontend:** React.js, Vite, Vanilla CSS (Premium Tokens), Lucide Icons, React Hot Toast.
- **Backend:** Node.js, Express.js, MongoDB Atlas (Mongoose).
- **Authentication:** Hybrid system (Firebase Auth for Customers + Custom JWT for Sellers/Admin).
- **Design:** Modern glassmorphism, fluid animations, and responsive card-based layouts.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas Account
- Firebase Project

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/ansarismt/Food-Cart-System.git
   cd Food-Cart-System
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   # Create a .env file and add:
   # PORT=5000
   # MONGODB_URI=your_mongodb_uri
   # JWT_SECRET=your_secret
   # FRONTEND_URL=http://localhost:5173
   node server.js
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## 🧪 Testing Credentials

- **Admin Portal:** `admin@vdart.com` / `admin`
- **Seller Portal:** `seller@vdartfood.com` / `Seller@123`
- **Customer Portal:** Use Google Sign-In or Firebase Auth.

---
Built with ❤️ by the vdartFood Team.
