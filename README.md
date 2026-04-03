# 💰 Finance Data Processing and Access Control Backend

## 📌 Project Overview

This project is a backend system built for a **finance dashboard application**.
It manages financial data, users, and access control based on roles.

The goal of this project is to demonstrate:

* Clean backend architecture
* Proper API design
* Role-based access control
* Data handling and validation
* Logical and maintainable code structure

---

## 🎯 Features Implemented

### 🔐 1. User and Role Management

* Users can be created and managed
* Each user has a role:

  * **Viewer** → Can only view data
  * **Analyst** → Can view records and analytics
  * **Admin** → Full access (manage users + records)
* Admin can:

  * Change user roles
  * Activate / deactivate users
  * Delete users
* Users cannot change their own role (security check)

---

### 💵 2. Financial Records Management

Each transaction includes:

* Amount
* Type (income / expense)
* Category
* Date
* Notes

Supported operations:

* Create transaction (Admin only)
* View transactions (All logged-in users)
* Update transaction (Admin only)
* Delete transaction (Admin only)
* Filtering support (based on category, type, etc.)

---

### 📊 3. Dashboard Summary APIs

The backend provides summary data for dashboard:

* Total income
* Total expenses
* Net balance
* Category-wise breakdown
* Monthly trends
* Recent activity

This shows how backend handles **aggregated data**, not just CRUD.

---

### 🛡 4. Access Control Logic

Role-based access is enforced using middleware:

* Viewer → Read-only access
* Analyst → Read + analytics access
* Admin → Full control

Security checks include:

* Protected routes using authentication
* Role-based permission checks
* Blocking unauthorized actions

---

### ⚠️ 5. Validation and Error Handling

* Input validation using express-validator
* Proper error messages returned
* Handles:

  * Missing fields
  * Invalid data
  * Unauthorized access
* Uses correct HTTP status codes

---

### 🗄 6. Data Persistence

* Uses database (MongoDB or your choice)
* Stores:

  * Users
  * Transactions
* Structured models for clean data handling

---

## 🛠 Tech Stack

* Node.js
* Express.js
* MongoDB (or your DB)
* JWT Authentication
* Express Validator

---

## 📁 Project Structure

```
src/
 ├── controllers/     → Business logic
 ├── routes/          → API routes
 ├── middleware/      → Auth & role checks
 ├── models/          → Database models
 ├── config/          → DB config
```

---

## ⚙️ Setup Instructions (VERY IMPORTANT)

Follow these steps to run the project locally:

---

### 1️⃣ Clone the Repository

```
git clone https://github.com/your-username/finance-backend-api.git
cd finance-backend-api
```

---

### 2️⃣ Install Dependencies

```
npm install
```

---

### 3️⃣ Create Environment File

Create a `.env` file in root folder and add:

```
PORT=5000
MONGO_URI=your_database_connection_string
JWT_SECRET=your_secret_key
```

👉 Important:

* Do NOT use actual secrets from others
* Use your own database URL

---

### 4️⃣ Run the Server

```
npm start
```

Server will run at:

```
http://localhost:5000
```

---

## 🧪 How to Test APIs (Using Postman)

---

### 🔹 1. Register User

```
POST /api/auth/register
```

Example:

```
{
  "name": "Admin",
  "email": "admin@test.com",
  "password": "123456",
  "role": "admin"
}
```

---

### 🔹 2. Login

```
POST /api/auth/login
```

👉 You will get a **token**

---

### 🔹 3. Use Token

For protected routes, add header:

```
Authorization: Bearer YOUR_TOKEN
```

---

## 📊 API Endpoints

---

### 🔐 Authentication

* POST `/api/auth/register`
* POST `/api/auth/login`
* GET `/api/auth/me`

---

### 💰 Transactions

* GET `/api/transactions`
* POST `/api/transactions` (Admin only)
* PUT `/api/transactions/:id` (Admin only)
* DELETE `/api/transactions/:id` (Admin only)

---

### 📊 Dashboard

* GET `/api/dashboard/recent`
* GET `/api/dashboard/summary`
* GET `/api/dashboard/category-breakdown`
* GET `/api/dashboard/monthly-trends`

---

### 👥 Users (Admin Only)

* GET `/api/users`
* PATCH `/api/users/:id/role`
* PATCH `/api/users/:id/status`
* DELETE `/api/users/:id`

---

## 🔑 Important Notes

* All protected routes require JWT token
* Role-based restrictions are enforced
* Admin cannot change their own role
* Input validation is applied to all major APIs

---

## 🧠 Assumptions Made

* Users are authenticated using JWT
* Roles are predefined (viewer, analyst, admin)
* Database structure is designed for simplicity and clarity
* Focus is on backend logic, not frontend UI

---

## ✅ Assignment Requirements Covered

✔ User & Role Management
✔ Financial Records CRUD
✔ Dashboard Summary APIs
✔ Access Control Logic
✔ Validation & Error Handling
✔ Data Persistence

---

## 👨‍💻 Author

Adarsh Singh

---
