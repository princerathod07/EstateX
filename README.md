# EstateX – Real Estate Marketplace
#### LIVE DEMO : https://estatex-frontend-six.vercel.app

EstateX is a full-stack real estate marketplace where users can explore properties for sale, publish their own listings, manage buyer inquiries, save favourite properties, schedule site visits, and negotiate purchase offers.

The platform includes multi-layered authentication (JWT, bcrypt, Google OAuth 2.0, 6-digit email OTP for pending registrations and unverified accounts, and verification link support), role-based access for administrators and regular users (`ADMIN` and `USER`), paginated property discovery, automated buyer preference matching with real-time Socket.IO alerts and email notifications, and a structured property transaction workflow.

---

## Features

### Authentication & Security
- **Registration with 6-Digit Email OTP (`PendingRegistration`):** New email/password and Google sign-ups are held in a 30-minute TTL `PendingRegistration` collection and receive a 6-digit email OTP before the `User` account is created:
  - 5-minute OTP expiry.
  - Maximum 5 incorrect attempts before invalidation.
  - 60-second resend cooldown.
  - HMAC-SHA256 hashed OTP storage and constant-time comparison (`crypto.timingSafeEqual`).
- **Legacy Email Verification Link Support (`/verify-email`):** Supports 24-hour SHA-256 hashed verification tokens (`/auth/verify-email` and `/auth/resend-verification`) for pre-existing unverified accounts.
- **Continue with Google (OAuth 2.0):** Sign in or sign up with Google using `@react-oauth/google` and server-side token verification (`google-auth-library`).
  - `register` mode creates a `USER` account after 6-digit email OTP verification.
  - `login` mode requires an existing account and links Google credentials to verified accounts without creating duplicates while preserving existing `ADMIN` or `USER` roles.
- **Scoped JWT Access Control:** Verified users and admins sign in directly without OTP and receive a purpose-scoped JWT (`purpose: "ACCESS"`). Pre-OTP challenge tokens are rejected by `protect` middleware on all protected routes, and `protect` validates current database `isActive` status and role on every request.
- **Role-Based Authorization (`ADMIN` and `USER`):** Separate dashboards and protected endpoints.
- **User Profile Management:** Update account details (`name`, `phone`) and view user info.

### Property Management
- Create, edit, and delete property listings.
- Support for apartments, houses, villas, plots, and commercial properties.
- Detailed property metadata including price, area, configuration, amenities, and location.
- Mark properties as sold (sold properties are hidden from public listings, become read-only, and have their Cloudinary images cleaned up).
- Multiple property image uploads (up to 10 images per request, 5 MB limit) using Multer and Cloudinary, with rollback cleanup on failed uploads.
- Property reporting workflow for users and moderation tools for admins.

### Property Discovery
- Browse available properties with **server-side pagination** (`6` properties per page with Previous/Next and page-number navigation).
- Search by title, city, state, and address.
- Filter by property type, price range, and configuration.
- Sort by newest listings and price (`newest`, `price_asc`, `price_desc`).
- View detailed property information on `/property/:id`.

### Buyer Preferences & Automated Matching
- Save, update, and delete buyer preferences (preferred property types and budget range).
- Automatically match newly listed properties (and qualifying price/type/availability updates) with active, verified buyers (excluding the listing owner).
- Deliver both real-time in-app notifications and automated match emails containing property details and a direct link to `/property/:id` (deduplicated for already-notified buyers on updates).

### Favourites
- Save and remove favourite properties (`/saved-properties`).
- Star-based favourite toggle on property cards.
- Displays sold status for previously saved properties.

### Real-Time Notifications
- In-app notifications for matching properties, new inquiries, site visits, offers, account status changes, and property reports.
- Real-time delivery using Socket.IO authenticated with JWT.
- Notification read/unread management and history.

### Inquiry, Site Visit & Offer Negotiation Workflow
- **Inquiries:** Buyers submit inquiries; owners view received inquiries and update statuses; buyers can view and delete their inquiries.
- **Site Visits:** Buyers request visits; owners accept, reject, or propose alternative times; buyers accept or decline proposed times.
- **Offers & Transactions:** Buyers submit purchase offers; owners accept, reject, or submit counteroffers; buyers accept or reject counteroffers with maintained negotiation history.

### Admin Dashboard
- Admin-only workspace (`/admin`) to view platform metrics, inspect and toggle user account status, and review/update property reports.

---

## Technology Stack

### Frontend
- **React 18** & **React Router v7** (with `React.lazy` & `Suspense` route splitting)
- **Axios** (with JWT interceptor)
- **@react-oauth/google** (Google Sign-In)
- **Socket.IO Client** (real-time notifications)
- **Lucide React** (icons)
- **Webpack 5** & **Babel**

### Backend
- **Node.js** & **Express v5**
- **MongoDB** & **Mongoose v9**
- **JSON Web Tokens (`jsonwebtoken`)** & **`bcrypt`**
- **Google Auth Library (`google-auth-library`)**
- **Brevo API / Resend API / Nodemailer (SMTP fallback)** (transactional emails for OTPs, verification links, and property preference-match alerts)
- **Socket.IO** (real-time events)
- **Cloudinary** & **Multer** (image storage & uploads)
- **Helmet** & **CORS**

### Deployment
- **Frontend:** Vercel (`frontend/vercel.json` SPA rewrites)
- **Backend:** Render / Railway (persistent Node + Socket.IO server)
- **Database:** MongoDB Atlas

---

## Project Structure

```text
EstateX/
├── backend/
│   ├── config/             # db.js, cloudinary.js, socket.js
│   ├── controllers/        # admin, auth, favorite, inquiry, notification, offer, preference, profile, property, propertyImage, propertyReport
│   ├── middlewares/        # authMiddleware.js (protect, authorizeRoles), uploadMiddleware.js
│   ├── models/             # BuyerPreference, Favourite, Inquiry, Notification, Offer, PendingRegistration, property, PropertyReport, SiteVisit, user
│   ├── routes/             # adminRoutes, authRoutes, favoriteRoutes, inquiryRoutes, notificationRoutes, offerRoutes, preferenceRoutes, profileRoutes, propertyRoutes, siteVisitRoutes
│   ├── services/           # emailService.js, notificationService.js, propertyMatchingService.js
│   ├── app.js
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/     # BuyerPreferencesModal.js, FavoriteButton.jsx, Footer.jsx, GoogleContinueButton.jsx, InquiryForm.jsx, NotificationBell.jsx, OtpVerificationStep.jsx, protectedRoutes.js
│   │   ├── context/        # authContext.jsx
│   │   ├── pages/          # Home, Login, Register, VerifyEmail, Dashboard, AdminDashboard, AddProperty, EditProperty, PropertyDetails, MyListings, SavedProperties, MyInquiries, ReceivedInquiries, Transactions, profile
│   │   ├── services/       # api.js, authServices.js, propertyServices.js, offerServices.js, siteVisitServices.js, inquiryServices.js, favoriteServices.js, notificationServices.js, preferenceServices.js, adminServices.js
│   │   ├── utils/          # config.js
│   │   ├── app.jsx
│   │   ├── index.jsx
│   │   └── index.css
│   ├── babel.config.js
│   ├── vercel.json
│   └── webpack.config.js
│
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites
- Node.js & npm
- MongoDB Atlas account
- Cloudinary account
- Google Cloud OAuth 2.0 Web Client ID
- Brevo API key, Resend API key, or an SMTP provider (e.g., Gmail with 2-Step Verification & App Password)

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

Create a `.env` file inside `backend/` (see [`backend/.env.example`](backend/.env.example)):

```env
PORT=5000
CLIENT_URL=http://localhost:3000
# Optional public frontend URL used in preference-match email property links (defaults to https://estatex-frontend-six.vercel.app)
# PUBLIC_CLIENT_URL=https://estatex-frontend-six.vercel.app

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=1d
OTP_SECRET=your_long_random_otp_secret

GOOGLE_CLIENT_ID=your_google_oauth_web_client_id.apps.googleusercontent.com

# Preferred HTTPS email API (set one to avoid SMTP port timeouts)
BREVO_API_KEY=your_brevo_api_key
# RESEND_API_KEY=your_resend_api_key
EMAIL_FROM="EstateX <your_verified_sender_email@gmail.com>"

# Optional SMTP fallback (used only when BREVO_API_KEY and RESEND_API_KEY are unset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_16_char_gmail_app_password

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Start the backend:

```bash
npm run dev
```

Backend runs at `http://localhost:5000`.

### 3. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
```

Set the frontend environment variables in `frontend/.env` (or your hosting dashboard):

```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_GOOGLE_CLIENT_ID=your_google_oauth_web_client_id.apps.googleusercontent.com
```

Start the frontend:

```bash
npm start
```

Frontend runs at `http://localhost:3000`.

---

## Authentication Flow & Roles

### Registration & Login Workflow
1. **Registration (`/register` & Google Sign-Up):** Stores pending sign-up details in `PendingRegistration` (30-minute TTL) and sends a 6-digit OTP to the user's email (5-minute expiry, max 5 attempts, 60-second resend cooldown). Completing `POST /auth/verify-registration-otp` creates the verified `USER` account and issues the access JWT.
2. **Password & Google Sign-In (`/login`):** Verified users, admins, and legacy pre-verification accounts sign in directly and receive an access JWT (`POST /auth/login` or `POST /auth/google` with `mode: "login"`). Existing unverified accounts receive a 6-digit OTP challenge (`POST /auth/verify-login-otp`) before receiving an access JWT.
3. **Legacy Verification Links (`/verify-email`):** Supports 24-hour SHA-256 hashed email verification tokens (`POST /auth/verify-email` and `POST /auth/resend-verification`).

### Roles

| Role | Permissions |
|---|---|
| `USER` | Browse properties, save favourites, manage buyer preferences, submit inquiries, request site visits, negotiate offers, report listings, and manage own property listings. |
| `ADMIN` | Access `/admin` dashboard, view platform analytics, manage user active statuses, and review/resolve property reports. |

Public registration (email/password or Google) always assigns `USER` to new accounts. Existing `ADMIN` accounts retain their `ADMIN` role when signing in with Google.

---

## Backend API Endpoints

All backend routes are mounted directly without an `/api` prefix:

| Module | Endpoints |
|---|---|
| **Authentication** | `POST /auth/register`, `POST /auth/verify-email`, `POST /auth/resend-verification`, `POST /auth/login`, `POST /auth/google`, `POST /auth/verify-registration-otp`, `POST /auth/resend-registration-otp`, `POST /auth/verify-login-otp`, `POST /auth/resend-login-otp`, `GET /auth/me`, `POST /auth/logout` |
| **Admin** | `GET /admin/dashboard`, `GET /admin/users`, `PATCH /admin/users/:id/status`, `GET /admin/reports`, `PATCH /admin/reports/:id/status` |
| **Profile** | `PATCH /profile/me` |
| **Properties** | `GET /properties` (`search`, `propertyType`, `minPrice`, `maxPrice`, `propertyConfiguration`, `sort`, `page`, `limit`), `GET /properties/my-listings`, `GET /properties/:id`, `POST /properties`, `PATCH /properties/:id`, `DELETE /properties/:id`, `POST /properties/:id/report` |
| **Property Images** | `POST /properties/:id/images`, `DELETE /properties/:id/images/:imageId` |
| **Preferences** | `POST /preferences`, `GET /preferences/me`, `PATCH /preferences/me`, `DELETE /preferences/me` |
| **Notifications** | `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/read-all`, `PATCH /notifications/:id/read`, `DELETE /notifications/:id` |
| **Favourites** | `GET /favorites`, `POST /favorites/:propertyId`, `DELETE /favorites/:propertyId` |
| **Inquiries** | `POST /inquiries/:propertyId`, `GET /inquiries/my-inquiries`, `GET /inquiries/received`, `PATCH /inquiries/:id/status`, `DELETE /inquiries/:id` |
| **Site Visits** | `POST /site-visits`, `GET /site-visits`, `PATCH /site-visits/:id/respond` |
| **Offers** | `POST /offers`, `GET /offers`, `PATCH /offers/:id/respond` |

---

## Author

**Prince Rathod**

## License

This project is developed for educational and portfolio purposes.
