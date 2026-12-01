# 🏡 EstateX – Real Estate Marketplace

**EstateX** is a modern, full-stack real estate marketplace designed to simplify property exploration and management. It provides a platform where users can create accounts, securely authenticate, manage their profiles, and access dedicated Buyer and Owner workspaces.

The application is being developed with a focus on secure authentication, scalable architecture, responsive design, and real-world property management functionality.

---

## ✨ Features

### Implemented Features

- User Registration and Login
- JWT-Based Authentication
- Password Hashing using bcrypt
- Protected Routes and Role-Based Authorization
- User Logout Functionality
- User Profile Management
- Buyer and Owner Dashboard Workspaces
- Responsive User Interface
- MongoDB Database Integration
- Authenticated API Requests

---

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Tailwind CSS
- React Router DOM
- Axios
- Webpack
- Babel

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT (JSON Web Token)
- bcrypt
- Helmet
- CORS
- Cookie Parser

### Development and Deployment
- Postman – API Testing
- MongoDB Atlas – Cloud Database
- MongoDB Compass – Database Management
- Git and GitHub – Version Control
- Vercel – Frontend Deployment
- Render – Backend Deployment

---

## 📂 Project Structure

```text
EstateX/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── adminController.js
│   │   └── profileController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── adminRoutes.js
│   │   └── profileRoutes.js
│   │
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   │
│   ├── src/
│   │   ├── components/
│   │   │   └── ProtectedRoute.jsx
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── Profile.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── authServices.js
│   │   │
│   │   ├── App.jsx
│   │   ├── index.jsx
│   │   └── index.css
│   │
│   ├── webpack.config.js
│   ├── babel.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
└── README.md
└── .gitignore
```

*Note: This structure represents the current implementation. Additional folders and files will be introduced as development progresses.*

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project

```bash
cd EstateX
```

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_strong_jwt_secret
JWT_EXPIRES_IN=1d
```

Start the backend server:

```bash
npm run dev
```

The backend server will run at:

```text
http://localhost:5000
```

### 4. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd EstateX/frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm start
```

The frontend application will run at:

```text
http://localhost:3000
```

---

## 🔐 Authentication and Authorization

EstateX implements secure authentication using JWT and bcrypt.

Authentication features include:

- User Registration with password hashing.
- User Login with credential verification.
- JWT generation and verification.
- Protected API endpoints.
- Protected frontend routes.
- Role-Based Authorization.
- User Profile Retrieval and Updates.
- Logout functionality.

### User Roles

EstateX currently supports two account roles:

| Role | Description |
|---|---|
| USER | Can access the Buyer and Owner workspaces. |
| ADMIN | Has administrative access to protected admin endpoints. |

Buyer and Owner represent different workflows within a USER account, not separate account roles.

---

## 🛣️ Application Routes

| Route | Description |
|---|---|
| `/` | Homepage and property exploration |
| `/login` | User Login |
| `/register` | User Registration |
| `/dashboard` | User Dashboard |
| `/profile` | User Profile |

---

## 📡 Current Backend API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/auth/me` | Get authenticated user profile |
| POST | `/auth/logout` | Logout request |

### User Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/users` | Create a user |
| GET | `/users` | Retrieve users |

### Profile Management

| Method | Endpoint | Description |
|---|---|---|
| PATCH | `/profile/me` | Update authenticated user profile |

### Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/dashboard` | Access admin dashboard endpoint |

---

## 👨‍💻 Author

Developed as a full-stack real estate marketplace project.

---

## 📄 License

This project is intended for educational and development purposes.
