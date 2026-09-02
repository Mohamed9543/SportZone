import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AdminAuthProvider, { useAdminAuth } from './context/AdminAuthContext';
import AdminLayout from './components/AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

const AddProduct = lazy(() => import('./pages/AddProduct'));
const ListItems = lazy(() => import('./pages/ListItems'));
const Orders = lazy(() => import('./pages/Orders'));
const Users = lazy(() => import('./pages/Users'));
const Coupons = lazy(() => import('./pages/Coupons'));
const Reviews = lazy(() => import('./pages/Reviews'));
const Stores = lazy(() => import('./pages/Stores'));
const Bundles = lazy(() => import('./pages/Bundles'));
const Returns = lazy(() => import('./pages/Returns'));

const ProtectedRoute = ({ children }) => {
  const { admin, loading } = useAdminAuth();
  if (loading) return null;
  return admin ? children : <Navigate to="/login" replace />;
};

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 50%, #16213e 100%)' }}>
    <div className="w-14 h-14 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

function App() {
  return (
    <AdminAuthProvider>
      <Router>
        <ToastContainer position="top-right" autoClose={3000} theme="dark" />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/add" element={<AddProduct />} />
              <Route path="/list" element={<ListItems />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/users" element={<Users />} />
              <Route path="/coupons" element={<Coupons />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/stores" element={<Stores />} />
              <Route path="/bundles" element={<Bundles />} />
              <Route path="/returns" element={<Returns />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </AdminAuthProvider>
  );
}

export default App;
