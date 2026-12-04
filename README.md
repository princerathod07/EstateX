# EstateX – Real Estate Marketplace 
#### LIVE DEMO : https://estatex-frontend-six.vercel.app

EstateX is a full-stack real estate marketplace where users can explore properties for sale, publish their own listings, manage buyer inquiries, save favourite properties, schedule site visits, and negotiate purchase offers.

The platform includes multi-layered authentication (JWT, bcrypt, Google OAuth, email verification, and 6-digit email OTP on every login), role-based access for administrators and regular users (`ADMIN` and `USER`), automated property matching, real-time notifications via Socket.IO, and a structured property transaction workflow.

---

## Features

### Authentication & Security
- **Email & Password Registration with Email Verification:** New accounts receive a time-limited SHA-256 hashed verification link via Nodemailer (`/verify-email`) before they can sign in.
- **Continue with Google (OAuth 2.0):** Sign in or sign up with Google using `@react-oauth/google` and server-side token verification (`google-auth-library`).
  - Automatically creates a `USER` account for new Google sign-ins.
  - Links existing verified-email accounts without creating duplicates while preserving existing `ADMIN` or `USER` roles.
- **Two-Step Login with 6-Digit Email OTP:** Every login (both email/password and Google sign-in) requires verifying a 6-digit OTP sent to the user's email before an access JWT is issued.
  - 5-minute OTP expiry.
  - Maximum 5 incorrect attempts before invalidation.
  - 60-second resend cooldown.
  - HMAC-SHA256 hashed OTP storage and constant-time comparison.
  - Pre-OTP challenge tokens are rejected by `protect` middleware on all protected routes.
- **Role-Based Authorization (`ADMIN` and `USER`):** Separate dashboards and protected endpoints.
- **User Profile Management:** Update account details (`name`, `phone`) and view user info.

### Property Management
- Create, edit, and delete property listings.
- Support for apartments, houses, villas, plots, and commercial properties.
- Detailed property metadata including price, area, configuration, amenities, and location.
- Mark properties as sold (sold properties are hidden from public listings and become read-only).
- Multiple property image uploads (up to 10 images per request, 5 MB limit) using Multer and Cloudinary.
- Property reporting workflow for users and moderation tools for admins.

### Property Discovery
- Browse available properties.
- Search by title, city, state, and address.
- Filter by property type, price, configuration, and area.
- Sort by newest listings and price.
- View detailed property information on `/property/:id`.

### Buyer Preferences & Matching
- Save and manage buyer preferences (property type, budget, etc.).
- Automatically match newly listed properties with interested buyers.

### Favourites
- Save and remove favourite properties (`/saved-properties`).
- Star-based favourite toggle on property cards.
- Displays sold status for previously saved properties.

### Real-Time Notifications
- In-app notifications for matching properties, new inquiries, site visits, and offers.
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
- **React 18** & **React Router v7**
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
- **Nodemailer** (SMTP transactional emails for verification links & login OTPs)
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
│   ├── controllers/        # auth, admin, property, inquiry, offer, siteVisit, favorite, notification, preference, profile, propertyImage, propertyReport
│   ├── middlewares/        # authMiddleware.js (protect, authorizeRoles), uploadMiddleware.js
│   ├── models/             # user.js, property.js, Inquiry.js, Offer.js, SiteVisit.js, Favourite.js, Notification.js, BuyerPreference.js, PropertyReport.js
│   ├── routes/             # authRoutes, adminRoutes, propertyRoutes, inquiryRoutes, offerRoutes, siteVisitRoutes, favoriteRoutes, notificationRoutes, preferenceRoutes, profileRoutes
│   ├── services/           # emailService.js, notificationService.js, propertyMatchingService.js
│   ├── app.js
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/     # OtpVerificationStep.jsx, FavoriteButton.jsx, InquiryForm.jsx, NotificationBell.jsx, BuyerPreferencesModal.js, protectedRoutes.js, Footer.jsx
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
- Gmail account with 2-Step Verification & App Password (or an SMTP provider)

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

Create a `.env` file inside `backend/`:

```env
PORT=5000
CLIENT_URL=http://localhost:3000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=1d
OTP_SECRET=your_long_random_otp_secret

GOOGLE_CLIENT_ID=your_google_oauth_web_client_id.apps.googleusercontent.com

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_16_char_gmail_app_password
EMAIL_FROM="EstateX <your_gmail@gmail.com>"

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

Set the frontend environment variables (or configure `dotenv` in `webpack.config.js` / pass in your shell or hosting dashboard):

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
1. **Normal Registration (`/register`):** Sends a 24-hour verification link to the user's email; account must be verified at `/verify-email` before logging in.
2. **Google Sign-In / Sign-Up:** Verifies the Google ID token on `/auth/google` (Google-verified emails are marked verified automatically).
3. **2-Step Email OTP (`/auth/verify-login-otp`):** Both password and Google logins trigger a 6-digit OTP email (5-minute expiry, max 5 attempts, 60-second resend cooldown). Only after OTP verification does the backend issue the access JWT.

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
| **Authentication** | `POST /auth/register`, `POST /auth/verify-email`, `POST /auth/resend-verification`, `POST /auth/login`, `POST /auth/google`, `POST /auth/verify-login-otp`, `POST /auth/resend-login-otp`, `GET /auth/me`, `POST /auth/logout` |
| **Admin** | `GET /admin/dashboard`, `GET /admin/users`, `PATCH /admin/users/:id/status`, `GET /admin/reports`, `PATCH /admin/reports/:id/status` |
| **Profile** | `PATCH /profile/me` |
| **Properties** | `GET /properties`, `GET /properties/my-listings`, `GET /properties/:id`, `POST /properties`, `PATCH /properties/:id`, `DELETE /properties/:id`, `POST /properties/:id/report` |
| **Property Images** | `POST /properties/:id/images`, `DELETE /properties/:id/images/:imageId` |
| **Preferences** | `/preferences` |
| **Notifications** | `/notifications` |
| **Favourites** | `/favorites` |
| **Inquiries** | `POST /inquiries/:propertyId`, `GET /inquiries/my-inquiries`, `GET /inquiries/received`, `PATCH /inquiries/:id/status`, `DELETE /inquiries/:id` |
| **Site Visits** | `POST /site-visits`, `GET /site-visits`, `PATCH /site-visits/:id/respond` |
| **Offers** | `POST /offers`, `GET /offers`, `PATCH /offers/:id/respond` |

---

## Author

**Prince Rathod**

## License

This project is developed for educational and portfolio purposes.
