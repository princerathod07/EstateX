# 🏡 EstateX – Real Estate Marketplace

**EstateX** is a modern, full-stack real estate marketplace designed to simplify property discovery, listing management, and owner-buyer interactions.

Users can register, securely authenticate, manage their profiles, explore available properties, and manage their own property listings through dedicated Buyer and Owner workspaces.

The application is being developed with a focus on secure authentication, scalable architecture, cloud-based image management, and real-world property marketplace functionality.

---

## ✨ Features

### Implemented Features

#### 1. Authentication and Authorization
- User Registration and Login
- JWT-Based Authentication
- Password Hashing using bcrypt
- Protected API Endpoints
- Role-Based Authorization
- User Logout Functionality
- Two Account Roles: USER and ADMIN

#### 2. User Profile Management
- View User Profile
- Update Name and Phone Number
- Email and Role Display
- Authenticated Profile Management

#### 3. Buyer and Owner Dashboards
- Dedicated Buyer Workspace
- Dedicated Owner Workspace
- Dashboard Statistics Placeholders
- Quick Access to Marketplace Features
- Recent Activity Section

#### 4. Property Listing Management
- Create Property Listings
- View All Available Properties
- View Individual Property Details
- Edit Property Listings
- Delete Property Listings
- View Personal Property Listings
- Mark Properties as SOLD
- Sold Property Read-Only Restrictions
- Property Types: Apartment, House, Villa, Plot and Commercial
- Property Configuration Support
- Property Area and Pricing Information

#### 5. Property Image Management
- Cloudinary Image Storage
- Multiple Image Uploads
- Maximum 10 Images Per Property
- JPG, JPEG, PNG and WEBP Support
- Maximum 5 MB Per Image
- Image Preview Before Upload
- Delete Individual Property Images
- Automatic Image Deletion When a Property Is Marked SOLD
- Property Image Gallery
- Previous and Next Image Navigation
- Thumbnail Image Navigation
- Homepage Property Images
- My Listings Property Images

#### 6. User Interface
- Responsive Homepage
- Property Cards
- Property Details Page
- Property Image Gallery
- My Property Listings Page
- Add and Edit Property Pages
- Responsive Navigation and Footer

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
- Multer
- Cloudinary
- Helmet
- CORS
- Cookie Parser

### Development and Deployment
- Postman – API Testing
- MongoDB Atlas – Cloud Database
- MongoDB Compass – Database Management
- Cloudinary – Image Storage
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
│   │   ├── db.js
│   │   └── cloudinary.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── adminController.js
│   │   ├── profileController.js
│   │   ├── propertyController.js
│   │   └── propertyImageController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   └── Property.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── profileRoutes.js
│   │   └── propertyRoutes.js
│   │
│   ├── scripts/
│   │   └── testCloudinary.js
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
│   │   │   └── authContext.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── AddProperty.jsx
│   │   │   ├── EditProperty.jsx
│   │   │   ├── PropertyDetails.jsx
│   │   │   └── MyListings.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authServices.js
│   │   │   └── propertyServices.js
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
├── .gitignore
└── README.md
```

*Note: This is a representative project structure. Additional files and folders may exist in the actual implementation.*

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

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Start the backend server:

```bash
npm run dev
```

Backend server:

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

Frontend application:

```text
http://localhost:3000
```

---

## 🔐 Authentication and Authorization

EstateX implements secure authentication using JWT and bcrypt.

Authentication features include:

- User registration with password hashing.
- User login with credential verification.
- JWT generation and verification.
- Protected backend endpoints.
- Protected frontend routes.
- Role-Based Authorization.
- User profile retrieval and updates.
- Logout functionality.

### User Roles

| Role | Description |
|---|---|
| USER | Can access Buyer and Owner workspaces. |
| ADMIN | Has administrative access to protected admin endpoints. |

**Important:** Buyer and Owner are different workflows within a USER account, not separate account roles.

Public registration always creates a USER account. ADMIN accounts are provisioned separately.

---

## 🏠 Property Management

EstateX currently supports properties listed exclusively for sale.

### Supported Property Types

- Apartment
- House
- Villa
- Plot
- Commercial

### Property Status

| Status | Description |
|---|---|
| AVAILABLE | Property is visible in public property listings. |
| SOLD | Property is hidden from public listings and becomes read-only for its owner. |

Sold properties remain accessible in the owner's My Listings section.

---

## 🖼️ Property Image Management

EstateX uses Cloudinary for cloud-based image storage.

---

## 🛣️ Frontend Application Routes

| Route | Description |
|---|---|
| `/` | Homepage and property exploration |
| `/login` | User Login |
| `/register` | User Registration |
| `/dashboard` | Buyer and Owner Dashboard |
| `/profile` | User Profile |
| `/add-property` | Add a Property |
| `/my-listings` | Manage Personal Listings |
| `/edit-property/:id` | Edit Property |
| `/property/:id` | View Property Details and Images |

---

## 📡 Backend API Endpoints

**Important:** All backend endpoints use the route paths below directly. There is no `/api` prefix.

### 1. Authentication

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | Public |
| POST | `/auth/login` | Authenticate a user | Public |
| GET | `/auth/me` | Get authenticated user profile | Protected |
| POST | `/auth/logout` | Logout request | Protected |

### 2. User Management

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/users` | Create a user | As configured |
| GET | `/users` | Retrieve users | As configured |

### 3. Profile Management

| Method | Endpoint | Description | Access |
|---|---|---|---|
| PATCH | `/profile/me` | Update authenticated user profile | Protected |

### 4. Admin

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/admin/dashboard` | Access admin dashboard endpoint | ADMIN |

### 5. Property Management

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/properties` | Create a property listing | Protected |
| GET | `/properties` | Get all available properties | Public |
| GET | `/properties/my-listings` | Get owner's property listings | Protected |
| GET | `/properties/:id` | Get property details | Public |
| PATCH | `/properties/:id` | Update a property listing | Owner |
| DELETE | `/properties/:id` | Delete a property listing | Owner |

### 6. Property Image Management

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/properties/:id/images` | Upload property images | Owner |
| DELETE | `/properties/:id/images/:imageId` | Delete an individual property image | Owner |

**Image Upload Request:** Use `multipart/form-data` with the field name `images`. Multiple files can be included in the same request.

---

## 🧪 API Testing

Backend APIs are tested using Postman.

Testing includes:

- User registration and login.
- JWT authentication.
- Protected route authorization.
- Admin access restrictions.
- User profile updates.
- Property creation and retrieval.
- Property editing and deletion.
- SOLD property restrictions.
- Property image uploads and deletion.
- Cloudinary integration.

---

## 👨‍💻 Author

Developed as a full-stack real estate marketplace project.

---

## 📄 License

This project is intended for educational and development purposes.
