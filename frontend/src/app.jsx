import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/protectedRoutes";

const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Profile = lazy(() => import("./pages/profile"));
const AddProperty = lazy(() => import("./pages/AddProperty"));
const PropertyDetails = lazy(() => import("./pages/PropertyDetails"));
const MyListings = lazy(() => import("./pages/MyListings"));
const EditProperty = lazy(() => import("./pages/EditProperty"));
const SavedProperties = lazy(() => import("./pages/SavedProperties"));
const MyInquiries = lazy(() => import("./pages/MyInquiries"));
const ReceivedInquiries = lazy(() => import("./pages/ReceivedInquiries"));
const Transactions = lazy(() => import("./pages/Transactions"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail"));

function RouteFallback() {
  return (
    <div className="dashboard-status">
      <div className="dashboard-loader" />
      <p>Loading EstateX...</p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/property/:id" element={<PropertyDetails />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["USER", "ADMIN"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={["USER", "ADMIN"]}>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/add-property"
            element={
              <ProtectedRoute allowedRoles={["USER"]}>
                <AddProperty />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-listings"
            element={
              <ProtectedRoute allowedRoles={["USER"]}>
                <MyListings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit-property/:id"
            element={
              <ProtectedRoute allowedRoles={["USER"]}>
                <EditProperty />
              </ProtectedRoute>
            }
          />
          <Route
            path="/saved-properties"
            element={
              <ProtectedRoute allowedRoles={["USER"]}>
                <SavedProperties />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-inquiries"
            element={
              <ProtectedRoute allowedRoles={["USER"]}>
                <MyInquiries />
              </ProtectedRoute>
            }
          />
          <Route
            path="/received-inquiries"
            element={
              <ProtectedRoute allowedRoles={["USER"]}>
                <ReceivedInquiries />
              </ProtectedRoute>
            }
          />
          <Route
            path="/transactions"
            element={
              <ProtectedRoute allowedRoles={["USER"]}>
                <Transactions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;