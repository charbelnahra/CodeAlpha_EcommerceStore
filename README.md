# SHTERI – Full-Stack E-Commerce Platform

**Shteri** is a full-stack e-commerce web application designed to provide a smooth and user-friendly online shopping experience. It allows customers to explore products, manage their shopping carts and wishlists, place orders, and manage their accounts, while administrators can manage products, inventory, customers, and orders through a dedicated dashboard.

The application is built with **React, Node.js, Express, Prisma, and PostgreSQL**, with a responsive frontend and a RESTful backend API.

---

## 🌐 Live Demo

-https://shteri-commerce.vercel.app/
---

## ✨ Features

### 🛍️ Customer Features

- **User Authentication**
  - User registration and login.
  - JWT-based authentication.
  - Protected account pages.
  - Password reset functionality.

- **Product Browsing**
  - Browse the product catalog.
  - View detailed product information.
  - Search products by keyword.
  - Filter products by category, price range, and stock availability.
  - Sort products according to different criteria.
  - View product images and descriptions.
  - Discover best-selling products.

- **Shopping Cart**
  - Add products to the shopping cart.
  - Update product quantities.
  - Remove individual items.
  - View cart subtotal and order summary.
  - Validate stock availability.
  - Continue shopping or proceed to checkout.

- **Wishlist**
  - Add products to a personal wishlist.
  - Remove products from the wishlist.
  - Access saved products.

- **Checkout and Orders**
  - Complete the checkout process.
  - Submit shipping information.
  - Create orders from cart items.
  - View previous orders and order details.
  - Track order status through available order states.
  - Cancel eligible orders.

- **Payments**
  - Payment processing flow integrated into the checkout experience.
  - Payment records associated with orders.
  - Demo payment functionality.

- **Product Reviews**
  - Submit product reviews.
  - Rate purchased products.
  - View customer reviews.

- **Account Management**
  - Access personal account information.
  - Manage saved shipping addresses.
  - Update account information.
  - Request password resets.

### 🔐 Admin Features

- **Admin Dashboard**
  - View key store statistics.
  - Monitor sales and order activity.
  - View product and customer information.
  - Access inventory-related information.

- **Product Management**
  - Create new products.
  - Update existing products.
  - Manage product information and descriptions.
  - Manage product images.
  - Organize products into categories.
  - Manage product availability.

- **Inventory Management**
  - Update product stock quantities.
  - Monitor low-stock products.
  - Maintain stock movement history.
  - Automatically decrease inventory after checkout.

- **Order Management**
  - View customer orders.
  - Access order details.
  - Update order statuses.
  - Manage order cancellations.

- **Customer Management**
  - Access user information.
  - Manage customer-related data.

- **Store Management**
  - Manage categories.
  - Manage coupons.
  - Configure shipping-related information.
  - Manage best-selling product data.

### 📱 UI and User Experience

- Responsive design for desktop, tablet, and mobile devices.
- Modern navigation bar with search functionality.
- Product browsing and shopping sections.
- Featured products and promotional sections.
- Dedicated About Us page.
- Reusable React components.
- Interactive shopping cart and wishlist.
- Loading and error states.
- Consistent visual design and reusable styling.

---

## 🛠️ Technologies Used

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Building the user interface |
| Vite | Frontend development and build tool |
| JavaScript (ES6+) | Application logic |
| Tailwind CSS | Utility-based styling |
| CSS3 | Custom component and page styling |
| React Router DOM | Client-side navigation and routing |
| TanStack React Query | Data fetching and server-state management |
| Lucide React | Interface icons |
| React Icons | Additional icon library |
| Fetch API | Communication with the backend |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API and server-side routing |
| Prisma ORM | Database access and management |
| PostgreSQL | Relational database |
| Supabase | Hosted PostgreSQL database |
| JSON Web Tokens (JWT) | Authentication |
| bcryptjs | Password hashing |
| express-validator | Request validation |
| Helmet | HTTP security headers |
| CORS | Cross-origin resource sharing |
| express-rate-limit | API rate limiting |
| dotenv | Environment variable management |

### Database and API

- PostgreSQL relational database.
- Prisma ORM for database queries and schema management.
- RESTful API architecture.
- JSON-based request and response handling.
- Protected API endpoints.
- Role-based access control for administrative functionality.
- Stock movement and order records.

### Deployment and Development Tools

| Tool | Purpose |
|---|---|
| Git | Version control |
| GitHub | Source code hosting |
| Vercel | Frontend deployment |
| Railway | Backend deployment |
| Supabase | Database hosting |
| Postman | API testing |
| Prisma Studio | Database visualization and management |
| Visual Studio Code | Development environment |

---

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/charbelnahra/CodeAlpha_EcommerceStore
cd CodeAlpha_EcommerceStore
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
NODE_ENV=development

DATABASE_URL="your_supabase_database_url"
DIRECT_URL="your_direct_database_url"

JWT_SECRET="your_jwt_secret"

CLIENT_URL="http://localhost:5173"
```

Generate the Prisma Client:

```bash
npx prisma generate
```

Start the backend:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

---

## 🚀 Deployment

The application is deployed using the following services:

- **Frontend – Vercel:** Hosts the React application.
- **Backend – Railway:** Hosts the Express API.
- **Database – Supabase:** Provides the PostgreSQL database.

Production environment variables must be configured through the respective deployment platforms.

---

## 🔒 Security

Security measures implemented in the backend include:

- JWT-based authentication.
- Password hashing using bcryptjs.
- Protected routes and role-based authorization.
- Request validation using express-validator.
- HTTP security headers using Helmet.
- CORS configuration.
- API rate limiting.
- Environment variables for sensitive configuration.
- Server-side validation of inventory and order operations.

---

## 🎯 Project Goals

The main goals of Shteri are to:

- Develop a complete full-stack e-commerce application.
- Apply frontend and backend development concepts in a real-world project.
- Design and implement RESTful APIs.
- Work with relational databases and ORM tools.
- Implement authentication and authorization.
- Manage products, inventory, customers, and orders.
- Build a responsive and user-friendly shopping experience.
- Deploy a full-stack application using modern cloud platforms.

