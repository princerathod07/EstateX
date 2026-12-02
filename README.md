# EstateX – Real Estate Marketplace

EstateX is a full-stack real estate marketplace where users can explore properties, create property listings, manage buyer preferences, and receive real-time notifications about properties matching their requirements.

The application supports two account roles: `ADMIN` and `USER`. A USER can operate as both a buyer and a property owner through separate dashboard workspaces.

---

## 1. Technology Stack

### Frontend
- React.js (without Vite)
- JavaScript
- React Router DOM
- Axios
- Webpack and Babel
- Socket.IO Client

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT Authentication
- bcrypt
- Socket.IO
- Multer
- Cloudinary

### Development and Testing
- Visual Studio Code
- Postman
- MongoDB Compass
- Git and GitHub

### Deployment
- Frontend: Vercel
- Backend: Render

---

## 2. Project Structure

```text
EstateX/
│
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   ├── cloudinary.js
│   │   └── socket.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── adminController.js
│   │   ├── profileController.js
│   │   ├── propertyController.js
│   │   ├── propertyImageController.js
│   │   ├── preferenceController.js
│   │   └── notificationController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Property.js
│   │   ├── BuyerPreference.js
│   │   └── Notification.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── profileRoutes.js
│   │   ├── propertyRoutes.js
│   │   ├── preferenceRoutes.js
│   │   └── notificationRoutes.js
│   │
│   ├── services/
│   │   ├── propertyMatchingService.js
│   │   └── notificationService.js
│   │
│   ├── app.js
│   ├── server.js
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BuyerPreferencesModal.jsx
│   │   │   └── NotificationBell.jsx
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
│   │   │   ├── MyListings.jsx
│   │   │   └── PropertyDetails.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authServices.js
│   │   │   ├── propertyServices.js
│   │   │   ├── preferenceServices.js
│   │   │   └── notificationServices.js
│   │   │
│   │   ├── app.jsx
│   │   ├── index.jsx
│   │   └── index.css
│   │
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 3. Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account
- Cloudinary account

### Backend Setup

Navigate to the backend directory:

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

# Add your Cloudinary credentials
# using the variable names configured in cloudinary.js
```

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Start the frontend:

```bash
npm start
```

Frontend URL:

```text
http://localhost:3000
```

---

## 4. User Roles

EstateX has exactly two account roles:

| Role | Permissions |
|---|---|
| USER | Create and manage property listings, explore properties, save preferences, and interact with other users |
| ADMIN | Access administrative functionality and manage the platform |

Public registration always creates a USER account. ADMIN accounts are provisioned manually in MongoDB.

Buyers and property owners are USER workspaces, not separate account roles.

---

## 5. Implemented Modules

### Module 1 – Project Setup and Backend Server
- Initialized Node.js and Express.js backend.
- Configured environment variables using dotenv.
- Configured CORS, Helmet, cookie-parser, and JSON middleware.
- Created Express application and server.
- Implemented backend health-check functionality.

### Module 2 – MongoDB Database and Models
- Connected MongoDB Atlas using Mongoose.
- Created User model.
- Implemented user creation and retrieval APIs.
- Configured schema validation and timestamps.
- Used bcrypt for password hashing.

### Module 3 – Authentication and Authorization
- Implemented user registration and login.
- Implemented JWT authentication.
- Implemented password hashing using bcrypt.
- Created authentication middleware.
- Implemented role-based authorization.
- Added protected user profile and admin dashboard access.
- Implemented logout functionality.

Authentication routes:

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a USER |
| POST | `/auth/login` | Login |
| GET | `/auth/me` | Get authenticated user |
| POST | `/auth/logout` | Logout |

### Module 4 – Frontend Foundation and Routing
- Created React frontend using Webpack and Babel.
- Integrated Tailwind CSS.
- Configured React Router DOM.
- Integrated Axios for API communication.
- Implemented authentication context.
- Created protected routes.
- Connected frontend authentication with backend APIs.

Main frontend routes:

| Route | Description |
|---|---|
| `/` | Homepage |
| `/login` | Login |
| `/register` | Registration |
| `/dashboard` | User dashboard |
| `/profile` | User profile |
| `/property/:id` | Property details |
| `/add-property` | Add property |
| `/my-listings` | Owner listings |

### Module 5 – User Profiles and Dashboards
- Implemented user profile management.
- Added profile update functionality.
- Created Buyer Workspace and Owner Workspace.
- Added dashboard navigation and activity sections.
- Integrated profile and property creation modals.
- Added dashboard action sections.

Profile API:

| Method | Endpoint | Description |
|---|---|---|
| PATCH | `/profile/me` | Update user profile |

### Module 6 – Property Listing Management
- Created Property model.
- Implemented property creation and management.
- Added owner-based property access.
- Implemented property details page.
- Added property editing and deletion.
- Implemented AVAILABLE and SOLD property statuses.
- Prevented editing and deleting SOLD properties.
- Displayed AVAILABLE properties on the homepage.
- Added property cards and owner listings.

Property types:
- APARTMENT
- HOUSE
- VILLA
- PLOT
- COMMERCIAL

EstateX currently supports properties **for sale only**.

Property APIs:

| Method | Endpoint | Description |
|---|---|---|
| POST | `/properties` | Create property |
| GET | `/properties` | Get available properties |
| GET | `/properties/my-listings` | Get owner's listings |
| GET | `/properties/:id` | Get property details |
| PATCH | `/properties/:id` | Update property |
| DELETE | `/properties/:id` | Delete property |

### Module 7 – Property Image Uploads
- Integrated Cloudinary.
- Implemented image uploads using Multer.
- Added multiple property images.
- Implemented image previews.
- Added image deletion.
- Created property image gallery.
- Added next/previous image navigation and thumbnails.
- Limited each property to a maximum of 10 images.
- Limited individual image size to 5 MB.
- Supported JPG, JPEG, PNG, and WebP.
- Automatically deleted property images when a property is marked SOLD.

Videos are not supported.

### Module 8 – Property Search and Filters
Implemented property searching, filtering, and sorting.

Available filters:
- Search by title, city, state, and address.
- Property type.
- Minimum price.
- Maximum price.
- Property configuration.
- Sorting by newest, price ascending, and price descending.

### Module 9 – Buyer Preferences
- Created BuyerPreference model.
- Allowed each USER to maintain one preference document.
- Implemented preference creation, retrieval, updating, and deletion.
- Added property type selection.
- Added minimum and maximum budget.
- Integrated preferences modal into Buyer Dashboard.
- Implemented preference validation.
- Restricted preference management to USER accounts.

Buyer preference APIs:

| Method | Endpoint | Description |
|---|---|---|
| POST | `/preferences` | Create preferences |
| GET | `/preferences/me` | Get own preferences |
| PATCH | `/preferences/me` | Update preferences |
| DELETE | `/preferences/me` | Delete preferences |

Preference fields:
- `propertyTypes`
- `minPrice`
- `maxPrice`

### Module 10 – Smart Property Matching Engine

Implemented an internal property-to-buyer matching service.

File:

```text
backend/services/propertyMatchingService.js
```

Main function:

```js
getMatchingBuyers(propertyId)
```

Matching conditions:
- Property type must be selected in the buyer's preferences.
- Property price must be greater than or equal to the buyer's minimum budget.
- Property price must be less than or equal to the buyer's maximum budget.
- Only AVAILABLE properties are considered.

The matching service returns the matching buyer IDs and property information.

No matching score, percentage, ranking, or buyer dashboard recommendation system is included in the current scope.

### Module 11 – In-App Notification System

Implemented MongoDB-based notification storage and Socket.IO real-time delivery.

#### Notification Types

Exactly three notification types are defined:

| Notification Type | Trigger | Integration |
|---|---|---|
| `NEW_MATCHING_PROPERTY` | A newly listed property matches a buyer's preferences | Modules 10 and 11 |
| `NEW_INQUIRY` | A buyer submits an inquiry | Module 13 |
| `NEW_MESSAGE` | A user receives a chat message | Module 14 |

#### Backend Implementation
- Created Notification model.
- Stored notifications in MongoDB.
- Implemented notification controller and routes.
- Implemented notification creation service.
- Integrated Socket.IO with the Express HTTP server.
- Authenticated socket connections using JWT.
- Joined authenticated users to their own private socket rooms.
- Implemented real-time notification delivery.
- Saved notifications even when users are offline.

#### Frontend Implementation
- Created reusable `NotificationBell` component.
- Integrated notification bell into the homepage and dashboard.
- Displayed unread notification count.
- Implemented notification fetching.
- Implemented real-time notification updates.
- Implemented mark-as-read functionality.
- Implemented mark-all-as-read functionality.
- Implemented notification deletion.
- Added notification panel with title, message, and timestamp.
- Clicking a `NEW_MATCHING_PROPERTY` notification redirects the buyer to the corresponding property details page.

#### Notification API Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/notifications` | Get user's notifications |
| GET | `/notifications/unread-count` | Get unread count |
| PATCH | `/notifications/:id/read` | Mark one notification as read |
| PATCH | `/notifications/read-all` | Mark all notifications as read |
| DELETE | `/notifications/:id` | Delete a notification |

#### Module 10 + Module 11 Integration

The property creation flow is connected to the matching and notification services:

1. Owner creates a property.
2. Property is saved in MongoDB.
3. Matching service identifies buyers whose preferences match.
4. Notification service creates a notification for each matching buyer.
5. Socket.IO delivers notifications to connected buyers.
6. Offline buyers can retrieve stored notifications when they return.
7. Clicking a matching-property notification opens the corresponding property details page.

The notification creation process is isolated from property creation failures so that a notification delivery issue does not undo a successfully saved property.

**Deferred integrations:**
- `NEW_INQUIRY` will be connected in Module 13.
- `NEW_MESSAGE` will be connected in Module 14.
- Email notifications using Nodemailer are planned separately.

---

## 7. Important Project Conventions

- Backend routes do not use an `/api` prefix.
- MongoDB is accessed through Mongoose.
- Passwords are hashed using bcrypt.
- JWT is used for authentication.
- Property ownership is verified on protected operations.
- Public registration always creates USER accounts.
- Buyer and Owner are dashboard workspaces, not separate roles.
- EstateX supports property sales, not rentals.
- Property images are stored using Cloudinary.
- Socket.IO notification rooms are derived from authenticated JWT identity.
- Notifications are stored in MongoDB so offline users can retrieve them.
- Matching is based on property type and budget only.

---

## 8. Project Goal

The goal of EstateX is to build a practical real estate marketplace with secure authentication, property management, image uploads, advanced search, buyer preferences, automatic property matching, and real-time communication.

The application is being developed incrementally, with each module integrated into the existing architecture.
