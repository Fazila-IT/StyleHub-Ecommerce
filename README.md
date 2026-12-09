# 🛍️ StyleHub – Online Fashion E-Commerce Platform

## 🌐 Project Overview

**StyleHub** is a full-stack web-based e-commerce platform developed to make online clothing and fashion shopping easier, more organized, and accessible.

The platform provides a digital shopping environment where customers can explore fashion products, select items, add them to their shopping cart, and place orders online. At the same time, sellers have a dedicated dashboard where they can manage products, categories, customer orders, and payment statuses.

Unlike a basic static shopping website, StyleHub connects its frontend with a backend API and a PostgreSQL database to handle real application data and operations.

The project is divided into two main interfaces:

- **Buyer Website:** Designed for customers to browse products and purchase items.
- **Seller Dashboard:** Designed for sellers to manage products, categories, and customer orders.

StyleHub aims to demonstrate how a complete e-commerce system works, from user authentication and product management to order placement and order tracking.

## 🎯 Project Objectives

The main objectives of StyleHub are:

- To develop a functional online clothing and fashion shopping platform.
- To provide customers with a simple and user-friendly shopping experience.
- To allow sellers to manage their products without directly modifying the database.
- To implement user authentication and account management.
- To store product, customer, and order information in a relational database.
- To connect frontend interfaces with backend APIs.
- To provide product image uploading and cloud-based image storage.
- To implement an order management system.
- To understand the practical implementation of full-stack web development technologies.

## ✨ Main Features

### 1. Buyer Website

The buyer interface provides customers with the main shopping functionality.

**Account Management**

- Customer registration.
- Customer login.
- Authentication through the backend.
- Account-based access to shopping features.

**Product Browsing**

- View available products.
- Browse clothing and fashion items.
- Explore product categories.
- View product images, names, and prices.
- Search and filter products.

**Shopping Cart**

- Add products to the shopping cart.
- View selected products.
- Manage shopping cart items.
- Calculate the order total.

**Checkout and Orders**

- Enter customer information.
- Provide delivery address and contact details.
- Select a payment method.
- Place an order.
- Save order information in the database.

**Payment Options**

- Cash on Delivery (COD).
- Simulated online payment option for demonstration purposes.

**My Orders**

- View previously placed orders.
- View order details.
- Check order status.
- View payment information and payment status.

### 2. Seller Dashboard

The seller interface provides management functionality through a separate seller website.

**Seller Authentication**

- Dedicated seller login.
- Authentication through the backend.
- Protected seller management operations.

**Product Management**

Sellers can perform CRUD operations:

| Operation | Description                   |
| --------- | ----------------------------- |
| Create    | Add new products              |
| Read      | View existing products        |
| Update    | Edit product information      |
| Delete    | Delete or deactivate products |

Product information includes product names, descriptions, prices, categories, and images.

**Product Image Management**

- Upload product images.
- Preview product images.
- Store uploaded images using Cloudinary.
- Display product images on the buyer website.

**Category Management**

- Add new product categories.
- Edit existing categories.
- Delete categories.
- Manage category images.

**Order Management**

- View customer orders.
- Access customer and order information.
- Update order statuses.
- Manage payment statuses.

Available order statuses include:

- Pending
- Processing
- Shipped
- Delivered
- Cancelled

Payment status management includes Pending and Paid.

### 3. Backend System

The backend connects the buyer and seller interfaces with the database.

It is developed using Node.js and Express.js.

Its responsibilities include:

- Handling HTTP requests from frontend applications.
- Processing customer registration and login.
- Managing seller authentication.
- Retrieving products from PostgreSQL.
- Handling product creation, editing, and deletion.
- Managing product categories.
- Processing customer orders.
- Updating order and payment statuses.
- Handling product image uploads.
- Connecting the application with the database.

### 4. Database Management

StyleHub uses PostgreSQL as its relational database management system.

The database stores and organizes application information, including:

- Customer accounts.
- Seller accounts.
- Product information.
- Product categories.
- Customer orders.
- Order items.
- Payment information.
- Order and payment statuses.

The backend communicates with PostgreSQL to perform database operations such as INSERT, SELECT, UPDATE, and DELETE.

## 🏗️ System Architecture

StyleHub follows a three-layer application architecture.

```text
             USERS
               |
       +-------+-------+
       |               |
     BUYER           SELLER
       |               |
       v               v
 Buyer Frontend    Seller Frontend
 HTML/CSS/JS       HTML/CSS/JS
       |               |
       +-------+-------+
               |
               v
        BACKEND API
        Node.js
        Express.js
               |
       +-------+-------+
       |               |
       v               v
   PostgreSQL       Cloudinary
    Database       Image Storage
```

**Frontend Layer:** Provides the user interface and handles user interactions.

**Backend Layer:** Processes requests, applies application logic, manages authentication, and communicates with external services and the database.

**Database and Storage Layer:** PostgreSQL stores application records, while Cloudinary stores product images.

## 🛠️ Technologies and Tools

| Technology         | Purpose                                |
| ------------------ | -------------------------------------- |
| HTML5              | Structure of web pages                 |
| CSS3               | Styling and responsive layouts         |
| JavaScript         | Frontend functionality and interaction |
| Node.js            | Backend JavaScript runtime             |
| Express.js         | Server-side framework and API routes   |
| PostgreSQL         | Relational database                    |
| Cloudinary         | Cloud-based product image storage      |
| Multer             | Handling file uploads                  |
| bcryptjs           | Password hashing                       |
| JWT                | Authentication tokens                  |
| CORS               | Cross-origin request handling          |
| dotenv             | Environment variable management        |
| Git                | Version control                        |
| GitHub             | Source code repository                 |
| Vercel             | Application deployment                 |
| Visual Studio Code | Development environment                |
| pgAdmin            | Database management                    |

## 📂 Project Structure

```text
StyleHub-Ecommerce/
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── signup.html
│   ├── products.html
│   ├── checkout.html
│   ├── my-orders.html
│   ├── css/
│   ├── images/
│   └── JavaScript files
│
├── seller/
│   ├── seller-login.html
│   ├── dashboard.html
│   ├── products.html
│   └── JavaScript and CSS files
│
└── backend/
    ├── server.js
    ├── db.js
    ├── package.json
    ├── .env
    ├── .gitignore
    └── uploads/
```

*Note: This is a simplified structural overview. Individual filenames and folders may vary in the repository.*

## 🔄 How StyleHub Works

### Buyer Workflow

1. A customer opens the StyleHub buyer website.
2. The customer registers or logs into an account.
3. Available products are retrieved from the backend.
4. The customer browses products and selects desired items.
5. Selected products are added to the shopping cart.
6. The customer proceeds to checkout.
7. Delivery information and payment method are submitted.
8. The backend processes the order and stores it in PostgreSQL.
9. The customer can visit My Orders to check order details and status.

### Seller Workflow

1. The seller opens the separate seller website.
2. The seller logs into the dashboard.
3. The seller accesses product and category management.
4. The seller can add, edit, or delete products.
5. Product images can be uploaded and stored in Cloudinary.
6. Customers can view the available products on the buyer website.
7. The seller views incoming customer orders.
8. The seller updates order and payment statuses.
9. Customers can see the updated order information.

## 🔐 Security and Authentication

Security-related functionality implemented in StyleHub includes:

- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected seller API operations.
- Environment variables for sensitive configuration.
- CORS configuration for frontend and backend communication.

**Important:** Database credentials, JWT secrets, Cloudinary secrets, and other private configuration values must be stored in environment variables and must never be committed to the public GitHub repository.

## 💳 Payment Information

StyleHub currently provides two payment options:

**Cash on Delivery (COD):** Customers can select COD when placing an order. The payment status is managed through the seller dashboard.

**Simulated Online Payment:** An online payment option is included for demonstration purposes. It does not currently connect to a real payment gateway or process actual financial transactions.
## 📸 Website Screenshots

### Buyer homepage
![Buyer homepage](screenshots/homepage.png)

### Categories Page
![Categories Page](screenshots/Categories.png)

### Seller Dashboard
![Seller dashboard](screenshots/seller-dashboard.png)

### Manage Categories
![Manage categories](screenshots/Manage-categories.png)


## ☁️ Deployment

The project is deployed using Vercel.

The buyer frontend, seller frontend, and backend API are deployed as separate applications.

| Application      | Live URL                                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Buyer Website    | [https://stylehub-buyer.vercel.app/](https://stylehub-buyer.vercel.app/)                                     |
| Seller Dashboard | [https://stylehub-seller.vercel.app/seller-login.html](https://stylehub-seller.vercel.app/seller-login.html) |
| Backend API      | [https://style-hub-ecommerce.vercel.app/](https://style-hub-ecommerce.vercel.app/)                           |

The application uses a hosted PostgreSQL database and Cloudinary for product image storage.

## 🚀 Installation and Local Setup

Follow these steps to run the project locally.

### Prerequisites

Install the following tools:

- Node.js
- PostgreSQL
- Visual Studio Code
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/Fazila-IT/StyleHub-Ecommerce.git
```

### Step 2: Open the Project

```bash
cd StyleHub-Ecommerce
```

### Step 3: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file inside the backend folder.

Add the required database connection, authentication, and Cloudinary configuration according to your backend configuration.

Do not upload the `.env` file to GitHub.

### Step 5: Start the Backend

```bash
node server.js
```

The backend will run on the configured port, which defaults to 3000.

### Step 6: Run the Buyer Website

Open the `frontend` folder in Visual Studio Code.

Run `index.html` using the Live Server extension.

### Step 7: Run the Seller Website

Open the `seller` folder and run the seller login page using Live Server.

Make sure the backend and database are configured correctly before testing the application.

## 🧪 Testing

The following main workflows can be tested:

- Customer registration and login.
- Product retrieval from the database.
- Product searching and category browsing.
- Shopping cart functionality.
- Checkout and order placement.
- Customer order history.
- Seller authentication.
- Product CRUD operations.
- Category management.
- Product image uploading.
- Order status management.
- Payment status management.

## 🎓 Project Information

| Detail         | Information                  |
| -------------- | ---------------------------- |
| Project Name   | StyleHub                     |
| Project Type   | Full-Stack Web Application   |
| Domain         | E-Commerce / Online Shopping |
| Category       | Clothing and Fashion         |
| Degree Program | BS Information Technology    |
| Development    | Academic Project             |
| Frontend       | HTML, CSS, JavaScript        |
| Backend        | Node.js, Express.js          |
| Database       | PostgreSQL                   |
| Deployment     | Vercel                       |

## 🔮 Future Improvements

Possible future enhancements include:

- Integration with a real online payment gateway.
- Product reviews and ratings.
- Wishlist functionality.
- Email notifications for orders.
- Advanced product filtering.
- Improved analytics for sellers.
- More advanced inventory management.

## 👩‍💻 Developer

**Developed by:** Fazila

**Project:** StyleHub – Online Fashion E-Commerce Platform

**GitHub Repository:**
[https://github.com/Fazila-IT/StyleHub-Ecommerce](https://github.com/Fazila-IT/StyleHub-Ecommerce)

---

\<p align="center">   \*\*StyleHub – Making Fashion Shopping Simple and Accessible.\*\* \</p>
