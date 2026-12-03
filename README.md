# EstateX – Real Estate Marketplace

EstateX is a full-stack real estate marketplace where users can explore properties for sale, publish their own listings, manage buyer inquiries, save favourite properties, schedule site visits, and negotiate purchase offers.

The platform includes role-based access for administrators and regular users, property matching, real-time notifications, and a structured property transaction workflow.

## Features

### Authentication and User Management
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based authorization (`ADMIN` and `USER`).
- User profile management.
- Separate buyer and owner dashboard workspaces.

### Property Management
- Create, edit, and delete property listings.
- Support for apartments, houses, villas, plots, and commercial properties.
- Property details including price, area, configuration, amenities, and location.
- Mark properties as sold.
- Sold properties are hidden from public listings and become read-only.
- Multiple property image uploads using Cloudinary.

### Property Discovery
- Browse available properties.
- Search by title, city, state, and address.
- Filter by property type, price, configuration, and area.
- Sort by newest listings and price.
- View detailed property information.

### Buyer Preferences and Matching
- Save and manage buyer preferences.
- Match properties using property type and budget.
- Identify buyers whose preferences match newly listed properties.

### Favourites
- Save and remove favourite properties.
- View saved properties.
- Star-based favourite controls on property cards.
- Display sold status for previously saved properties.

### Notifications
- In-app notifications for matching properties and new inquiries.
- Real-time notification delivery using Socket.IO.
- Notification read/unread management.
- Notification history.

### Inquiry Management
- Buyers can submit property inquiries.
- Owners can view received inquiries.
- Buyers can view and delete their inquiries.
- Owners can update inquiry statuses.

### Site Visits and Offer Negotiation
- Buyers can request property visits.
- Owners can accept, reject, or propose alternative visit times.
- Buyers can accept or decline proposed times.
- Buyers can submit purchase offers.
- Owners can accept, reject, or submit counteroffers.
- Buyers can accept or reject counteroffers.
- Offer negotiation history is maintained.
- Submitted inquiries are automatically removed from the corresponding site visit or offer dropdown.

## Technology Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- React Router
- Axios
- Webpack and Babel

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- Socket.IO

### Additional Tools and Services
- Cloudinary – Property image storage
- Multer – Image upload handling
- Postman – API testing
- Google Maps API – Planned integration
- Nodemailer – Planned email notifications
- node-cron – Planned scheduled jobs

### Deployment
- Vercel – Frontend
- Render – Backend
- MongoDB Atlas – Database

## Project Structure

```text
EstateX/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── scripts/
│   ├── app.js
│   └── server.js
│
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       ├── index.jsx
│       └── index.css
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites
- Node.js and npm
- MongoDB Atlas account
- Cloudinary account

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

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm start
```

Frontend runs at:

`http://localhost:3000`

## Authentication and Roles

EstateX supports two roles:

| Role | Permissions |
|---|---|
| USER | Browse properties, save favourites, manage buyer preferences, submit inquiries, request site visits, negotiate offers, and manage property listings. |
| ADMIN | Access administrative functionality and protected admin endpoints. |

Public registration always creates a `USER` account. Administrator accounts are provisioned manually.

Users can access both buyer and owner dashboard workspaces.

## Backend API Endpoints

All backend routes are used without an `/api` prefix.

| Module | Endpoint |
|---|---|
| Authentication | `/auth/register`, `/auth/login`, `/auth/me`, `/auth/logout` |
| Users | `/users` |
| Admin | `/admin/dashboard` |
| Profile | `/profile/me` |
| Properties | `/properties` |
| Property Images | `/properties/:id/images` |
| Preferences | `/preferences` |
| Matching | Internal matching service |
| Notifications | `/notifications` |
| Favourites | `/favorites` |
| Inquiries | `/inquiries` |
| Site Visits | `/site-visits` |
| Offers | `/offers` |

## Author

Prince Rathod

## License

This project is developed for educational and portfolio purposes.
