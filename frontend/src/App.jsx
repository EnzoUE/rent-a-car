import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/layout/Layout";

import LoginPage     from "./pages/auth/LoginPage";
import RegisterPage  from "./pages/auth/RegisterPage";
import HomePage      from "./pages/HomePage";
import VehiclesPage  from "./pages/vehicles/VehiclesPage";
import VehicleDetail from "./pages/vehicles/VehicleDetail";
import DashboardPage from "./pages/DashboardPage";
import AdminPage     from "./pages/admin/AdminPage";
import PaymentSuccess from "./pages/bookings/PaymentSuccess";
import PaymentCancel  from "./pages/bookings/PaymentCancel";

function PrivateRoute({ children }) {
    const { user } = useAuth();
    return user ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
    const { user, isAdmin } = useAuth();
    if (!user) return <Navigate to="/login" />;
    if (!isAdmin) return <Navigate to="/dashboard" />;
    return children;
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login"    element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    <Route path="/" element={<Layout><HomePage /></Layout>} />
                    <Route path="/vehicles" element={<Layout><VehiclesPage /></Layout>} />
                    <Route path="/vehicles/:id" element={<Layout><VehicleDetail /></Layout>} />

                    <Route path="/dashboard" element={
                        <PrivateRoute><Layout><DashboardPage /></Layout></PrivateRoute>
                    } />

                    <Route path="/admin" element={
                        <AdminRoute><Layout><AdminPage /></Layout></AdminRoute>
                    } />

                    <Route path="/payment/success" element={<Layout><PaymentSuccess /></Layout>} />
                    <Route path="/payment/cancel"  element={<Layout><PaymentCancel /></Layout>} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}
