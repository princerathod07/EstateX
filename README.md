# EstateX — Real Estate Marketplace

EstateX is a full-stack real estate marketplace where users can discover properties for sale, list their own properties, manage buyer preferences, and receive intelligent property recommendations.

The platform supports two account roles: `USER` and `ADMIN`. A USER can act as both a property buyer and a property owner.

---

## Technology Stack

### Frontend
- React.js
- JavaScript
- React Router DOM
- Axios
- Webpack and Babel

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose

### Authentication and Security
- JWT (JSON Web Tokens)
- bcrypt
- Helmet
- CORS
- Cookie Parser

### Image Storage
- Multer
- Cloudinary

### Development and Deployment
- Postman
- Git and GitHub
- Vercel — frontend deployment
- Render — backend deployment

---

## Core Features

### 1. Authentication and Authorization
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes and role-based authorization.
- User and Admin roles.
- Public registration always creates a USER account.
- Admin accounts are provisioned manually.

### 2. User Dashboard
- Separate Buyer and Owner workspaces.
- User profile management.
- Buyer preferences management.
- Property listing management.
- Dashboard action buttons and popup interfaces.

### 3. Property Listing Management
- Create, view, update and delete property listings.
- Properties are listed for sale only.
- Supported property types:
  - Apartment
  - House
  - Villa
  - Plot
  - Commercial
- Property configuration options:
  - 1 BHK
  - 2 BHK
  - 3 BHK
  - 4 BHK
  - 5+ BHK
  - Studio
  - 1 RK
  - Not Applicable
- Property details include price, address, city, state, area and amenities.
- Property status: AVAILABLE or SOLD.
- Owners cannot edit or delete sold properties.
- Sold properties remain visible in the owner's listings but are hidden from the public property homepage.

### 4. Property Image Management
- Upload multiple property images using Multer and Cloudinary.
- Maximum 10 images per property.
- Maximum file size of 5 MB per image.
- Supported formats: JPG, JPEG, PNG and WEBP.
- Preview images before uploading.
- Delete individual uploaded images.
- Property image gallery with previous/next controls, thumbnails and image counter.
- Automatically delete associated Cloudinary images when a property is marked SOLD.
- Video uploads are not supported.

### 5. Property Search and Filters
- Search properties by title, city, state and address.
- Filter by property type.
- Filter by minimum and maximum price.
- Filter by property configuration.
- Sort by:
  - Newest first
  - Price: low to high
  - Price: high to low
- Combine multiple filters.
- Server-side filtering using MongoDB.
- No pagination.

### 6. Buyer Preferences
- One preference record per USER account.
- Select multiple property types.
- Set minimum and maximum budget.
- Create, view, update and delete preferences.
- Buyers can edit or replace their saved preferences.
- Preferences are managed through a dashboard popup.
- ADMIN accounts do not use buyer preferences.

### 7. Smart Property Matching Engine — In Progress
- Compare available property listings with saved buyer preferences.
- Match properties using selected property types and budget range.
- Calculate a match score based on budget suitability.
- Rank matching properties by score.
- Planned integration with in-app notifications.

### 8. Popup-Based User Interface
- Login and registration popups on the homepage.
- Profile popup on the Dashboard.
- Buyer Preferences popup on the Dashboard.
- Add Property popup on the Dashboard and My Listings.
- Existing standalone routes remain available.

---

## Project Structure

The following is a representative structure of the project. It may expand as additional modules are implemented.

```text
EstateX/
│
├── backend/
│   ├── config/
│   │   └── cloudinary.js
│   │
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── preferenceController.js
│   │   ├── profileController.js
│   │   ├── propertyController.js
│   │   └── propertyImageController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   │
│   ├── models/
│   │   ├── BuyerPreference.js
│   │   ├── Property.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── preferenceRoutes.js
│   │   ├── profileRoutes.js
│   │   ├── propertyRoutes.js
│   │   └── userRoutes.js
│   │
│   ├── services/
│   │   └── propertyMatchingService.js
│   │
│   ├── app.js
│   ├── server.js
│   └── .env.example
│
├── frontend/
│   └── src/
│       ├── components/
│       │   └── BuyerPreferencesModal.jsx
│       │
│       ├── context/
│       │   └── authContext.jsx
│       │
│       ├── pages/
│       │   ├── AddProperty.jsx
│       │   ├── Dashboard.jsx
│       │   ├── EditProperty.jsx
│       │   ├── Home.jsx
│       │   ├── Login.jsx
│       │   ├── MyListings.jsx
│       │   ├── Profile.jsx
│       │   ├── PropertyDetails.jsx
│       │   └── Register.jsx
│       │
│       ├── services/
│       │   ├── api.js
│       │   ├── authServices.js
│       │   ├── preferenceServices.js
│       │   └── propertyServices.js
│       │
│       ├── App.jsx
│       ├── index.css
│       └── index.jsx
│
├── .gitignore
└── README.md
```

---

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account
- Cloudinary account
- Git

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd EstateX
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm start
```

The frontend runs at:

```text
http://localhost:3000
```

---

## API Endpoints

All backend routes are mounted without an `/api` prefix.

### Authentication

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Register a user | Public |
| POST | `/auth/login` | Login | Public |
| GET | `/auth/me` | Get logged-in user | Protected |
| POST | `/auth/logout` | Logout | Protected |

### Users

| Method | Endpoint | Description |
|---|---|---|
| POST | `/users` | Create user |
| GET | `/users` | Get users |

### Profile

| Method | Endpoint | Description |
|---|---|---|
| PATCH | `/profile/me` | Update own profile |

### Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/dashboard` | Admin dashboard data |

### Properties

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/properties` | Get available properties with filters | Public |
| GET | `/properties/:id` | Get property details | Public |
| POST | `/properties` | Create property | Protected USER |
| GET | `/properties/my-listings` | Get owner's listings | Protected USER |
| PATCH | `/properties/:id` | Update property | Owner |
| DELETE | `/properties/:id` | Delete property | Owner |

### Property Images

| Method | Endpoint | Description |
|---|---|---|
| POST | `/properties/:id/images` | Upload property images |
| DELETE | `/properties/:id/images/:imageId` | Delete a property image |

### Buyer Preferences

| Method | Endpoint | Description |
|---|---|---|
| POST | `/preferences` | Create buyer preference |
| GET | `/preferences/me` | Get own preference |
| PATCH | `/preferences/me` | Update own preference |
| DELETE | `/preferences/me` | Delete own preference |

Protected endpoints require a valid JWT in the Authorization header:

```text
Authorization: Bearer <your_jwt_token>
```

---

## Frontend Routes

| Route | Page | Access |
|---|---|---|
| `/` | Homepage and property search | Public |
| `/login` | Login page | Public |
| `/register` | Registration page | Public |
| `/dashboard` | User dashboard | Protected |
| `/profile` | Profile page | Protected |
| `/add-property` | Add property page | USER |
| `/my-listings` | Owner's property listings | USER |
| `/edit-property/:id` | Edit property | Owner |
| `/property/:id` | Property details | Public |

Some authentication and dashboard actions are also available through popup interfaces.

---

## Account Roles

EstateX has exactly two account roles:

**USER**
- Can browse properties.
- Can save buyer preferences.
- Can act as a buyer.
- Can list and manage owned properties.
- Can act as a property owner.

**ADMIN**
- Has access to protected administrative functionality.
- Does not use buyer preferences.

A USER can act as both buyer and owner. Buyer and Owner are dashboard workspaces, not separate account roles.

---

## Project Goal

The goal of EstateX is to build a practical, scalable real estate marketplace with secure authentication, property management, image storage, advanced search, personalized buyer preferences and intelligent property recommendations.
