# vdartFood 🍕 - Premium Food Delivery Ecosystem

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)

vdartFood is a high-performance, full-stack food delivery application designed with a focus on premium aesthetics and seamless user experience. It features three distinct portals: Customer, Seller (Restaurant), and Admin.

---

## ✨ Features

### 👤 Customer Experience
- **Elegant UI:** Modern glassmorphism design with fluid animations.
- **Restaurant Discovery:** Explore local eateries with high-quality visual menus.
- **Smart Cart:** Dynamic item management with real-time updates.
- **Fast Ordering:** New "Buy Now" button for instant redirection to checkout.
- **Essential Products:** dedicated marketplace for food, medical, and beverage essentials.
- **Secure Checkout:** Streamlined flow for quick food ordering.
- **Order Tracking:** Real-time feedback on order status.

### 🏪 Seller Dashboard (Enterprise Grade)
- **Business Management:** Full control over restaurant profile, branding, and hours.
- **Menu Engineering:** Add, edit, and categorize dishes with instant previews.
- **Order Pipeline:** Manage incoming orders through a 4-step processing workflow:
    - `Placed` → `Preparing` → `Out for Delivery` → `Delivered`
- **Analytics:** Data-driven insights with revenue charts and order statistics.
- **Instant Activation:** Automatic redirection to dashboard upon registration.

### 🛡️ Admin Control Panel
- **Comprehensive Oversight:** Manage all users (Admins, Sellers, Customers).
- **Quality Control:** Approve or revoke seller licenses to maintain platform standards.
- **Global Inventory:** Edit any restaurant or menu item across the platform.
- **Metrics:** Track platform-wide growth and active restaurant counts.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js (Vite), Vanilla CSS (Custom Design System), Lucide Icons, Framer Motion |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **Auth** | Firebase Auth (Customers) + JWT (Sellers/Admins) |
| **Styling** | State-of-the-Art Design Tokens, Glassmorphism, Micro-interactions |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.x or higher)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account
- [Firebase](https://console.firebase.google.com/) project

### Installation

1. **Clone the Project**
   ```bash
   git clone https://github.com/ansarismt/Food-Cart-System.git
   cd Food-Cart-System
   ```

2. **Backend Configuration**
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file in the `backend/` directory:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   FRONTEND_URL=http://localhost:5173
   ```

3. **Frontend Configuration**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the App

1. **Start Backend**
   ```bash
   # From the backend directory
   npm run dev
   ```

2. **Start Frontend**
   ```bash
   # From the frontend directory
   npm run dev
   ```

---

## 🔐 Testing Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@vdart.com` | `admin` |
| **Seller** | `seller@vdartfood.com` | `Seller@123` |
| **Customer** | Use Google Sign-in | N/A |

---

## 📂 Project Structure

```text
vdartFood/
├── frontend/          # React application (Vite-powered)
│   ├── src/pages/     # Customer, Seller, and Admin views
│   └── src/firebase.js# Client-side Firebase config
├── backend/           # Node/Express API
│   ├── models/        # Mongoose Schemas
│   ├── controllers/   # Business logic
│   └── routes/        # API Endpoints
└── README.md          # Project documentation
```

---

Built with passion by the **vdartFood Team**. 🚀
