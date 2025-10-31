import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import EnterOtp from "./components/EnterOtp";
import FeedbackForm from "./components/FeedbackForm";
import ThankYou from "./components/ThankYou";
import AdminDashboard from "./components/AdminDashboard";


const App = () => {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/enter-otp" element={<EnterOtp />} />
                <Route path="/feedback-form" element={<FeedbackForm />} />
                <Route path="/thank-you" element={<ThankYou />} />
                <Route
                    path="/admin-dashboard"
                    element={
                        localStorage.getItem("is_admin") === "true" ? (
                            <AdminDashboard />
                        ) : (
                            <Navigate to="/feedback-form" replace />
                        )
                    }
                />
            </Routes>
        </Router>
    );
};

export default App;
