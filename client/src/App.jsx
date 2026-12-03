
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";

import Home from "./pages/Home";
import AddProduct from "./pages/AddProduct";
import MyListings from "./pages/MyListings";
import MyBookings from "./pages/MyBookings";
import Profile from "./pages/Profile";

import Login from "./pages/Login";
import Signup from "./pages/Signup";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import About from "./pages/About";
import Rentals from "./pages/Rentals";
import Contact from "./pages/Contact";
import Categories from "./components/Categories";
import ProductDetails from "./pages/ProductDetails";
import RentalForm from "./pages/RentalForm";
import Payment from "./pages/Payment";
import Bill from "./pages/Bill";
import Footer from "./components/Footer";

import AdminLogin from "./admin/AdminLogin";
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import AdminProducts from "./admin/AdminProducts";
import AdminUsers from "./admin/AdminUsers";
import AdminBookings from "./admin/AdminBookings";
import AdminKYC from "./admin/AdminKYC";
import AdminMessages from "./admin/AdminMessages";

const getAuthData = () => {
  const token = localStorage.getItem("token");

  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    return {
      isLoggedIn: Boolean(token),
      isAdmin: Boolean(token && user?.role === "admin"),
    };
  } catch {
    return {
      isLoggedIn: Boolean(token),
      isAdmin: false,
    };
  }
};

function AdminGuard({ children }) {
  const { isLoggedIn, isAdmin } = getAuthData();

  if (!isLoggedIn) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function UserGuard({ children }) {
  const { isLoggedIn, isAdmin } = getAuthData();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return <ProtectedRoute>{children}</ProtectedRoute>;
}

function App() {
  const [auth, setAuth] = useState(getAuthData);

  useEffect(() => {
    const updateAuth = () => {
      setAuth(getAuthData());
    };

    window.addEventListener("authChanged", updateAuth);
    window.addEventListener("storage", updateAuth);

    return () => {
      window.removeEventListener("authChanged", updateAuth);
      window.removeEventListener("storage", updateAuth);
    };
  }, []);

  const { isLoggedIn, isAdmin } = auth;

  return (
    <BrowserRouter>
      {!isAdmin && isLoggedIn && <Navbar />}

      <Routes>
        <Route
          path="/login"
          element={
            isLoggedIn ? (
              <Navigate to={isAdmin ? "/admin" : "/"} replace />
            ) : (
              <Login />
            )
          }
        />

        <Route
          path="/signup"
          element={
            isLoggedIn ? (
              <Navigate to={isAdmin ? "/admin" : "/"} replace />
            ) : (
              <Signup />
            )
          }
        />

        <Route
          path="/"
          element={
            <UserGuard>
              <Home />
            </UserGuard>
          }
        />

        <Route
          path="/about"
          element={
            <UserGuard>
              <About />
            </UserGuard>
          }
        />

        <Route
          path="/rentals"
          element={
            <UserGuard>
              <Rentals />
            </UserGuard>
          }
        />

        <Route
          path="/add-product"
          element={
            <UserGuard>
              <AddProduct />
            </UserGuard>
          }
        />

        <Route
          path="/my-listings"
          element={
            <UserGuard>
              <MyListings />
            </UserGuard>
          }
        />

        <Route
          path="/my-bookings"
          element={
            <UserGuard>
              <MyBookings />
            </UserGuard>
          }
        />

        <Route
          path="/profile"
          element={
            <UserGuard>
              <Profile />
            </UserGuard>
          }
        />

        <Route
          path="/contact"
          element={
            <UserGuard>
              <Contact />
            </UserGuard>
          }
        />

        <Route
          path="/categories"
          element={
            <UserGuard>
              <Categories />
            </UserGuard>
          }
        />

        <Route
          path="/product/:id"
          element={
            <UserGuard>
              <ProductDetails />
            </UserGuard>
          }
        />

        <Route
          path="/rental/:id"
          element={
            <UserGuard>
              <RentalForm />
            </UserGuard>
          }
        />

        <Route
          path="/payment/:id"
          element={
            <UserGuard>
              <Payment />
            </UserGuard>
          }
        />

        <Route
          path="/bill/:id"
          element={
            <UserGuard>
              <Bill />
            </UserGuard>
          }
        />

        <Route
          path="/admin/login"
          element={
            isLoggedIn ? (
              <Navigate to={isAdmin ? "/admin" : "/"} replace />
            ) : (
              <AdminLogin />
            )
          }
        />

        <Route
          path="/admin"
          element={
            <AdminGuard>
              <AdminLayout />
            </AdminGuard>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="kyc" element={<AdminKYC />} />
          <Route path="messages" element={<AdminMessages />} />
        </Route>

        <Route
          path="*"
          element={
            <Navigate
              to={
                !isLoggedIn
                  ? "/login"
                  : isAdmin
                  ? "/admin"
                  : "/"
              }
              replace
            />
          }
        />
      </Routes>

      {!isAdmin && isLoggedIn && <Footer />}
    </BrowserRouter>
  );
}

export default App;
