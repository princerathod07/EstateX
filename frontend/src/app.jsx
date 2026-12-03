import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/profile";
import ProtectedRoute from "./components/protectedRoutes";
import AddProperty from "./pages/AddProperty";
import PropertyDetails from "./pages/PropertyDetails";
import MyListings from "./pages/MyListings";
import EditProperty from "./pages/EditProperty";
import SavedProperties from "./pages/SavedProperties";
import MyInquiries from "./pages/MyInquiries";
import ReceivedInquiries from "./pages/ReceivedInquiries";
import Transactions from "./pages/Transactions";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={["USER", "ADMIN"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/profile" element={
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
          path="/property/:id"
          element={<PropertyDetails />}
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
      </Routes>
    </BrowserRouter>
  );
}

export default App;
