# StoreRate – Store Rating & Management System

StoreRate is a full-stack web application that allows customers to discover stores, submit ratings, and view store ratings. Store owners can monitor ratings for their stores, while administrators can manage users, stores, and ratings through a dedicated admin dashboard.

---

## 🚀 Features

### 👤 Customer

- User registration and login
- Secure authentication using JWT
- Search stores
- View stores and their ratings
- Submit store ratings from 1 to 5
- Update ratings
- View submitted ratings
- Responsive customer dashboard

### 🏪 Store Owner

- Secure Store Owner login
- View owned store
- View average store rating
- View total number of ratings
- View customer ratings
- View rating distribution
- Monitor customer feedback through the dashboard

### 🛡️ Administrator

- Secure Admin login
- Admin dashboard with statistics
- Manage users
- Search users
- Filter users by role
- Sort users
- View user details
- Create users
- Create Store Owner accounts
- Create stores
- Search stores
- Sort stores
- View store ratings
- Delete ratings

---

## 🛠️ Technology Stack

### Frontend

- React.js
- Vite
- React Router
- Axios
- JavaScript
- CSS

### Backend

- Node.js
- Express.js
- Prisma ORM
- JWT
- bcrypt

### Database

- PostgreSQL

### Development Tools

- Git
- GitHub
- Visual Studio Code
- npm

---

## 🏗️ Project Structure

```text
store-rating-app/
│
├── README.md
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── App.css
│   │
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── prisma/
│   │   └── schema.prisma
│   │
│   ├── package.json
│   └── .env
│
└── .gitignore