import React, { useState} from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const Login = () => {
    const [phone, setPhone] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();
    localStorage.clear();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        const phoneRegex = /^[6-9]\d{9}$/;
        if (!phoneRegex.test(phone)) {
            setError("Please enter a valid 10-digit Indian phone number!");
            return;
        }

        try {
            const response = await fetch("/send_otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone_number: phone }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Failed to send OTP");
                return;
            }


            localStorage.setItem("phone_number", phone);


            navigate("/enter-otp");
        } catch (err) {
            console.error("Error:", err);
            setError("Something went wrong.");
        }
    };


    return (
        <div className="login-container">
            <div className="login-content">
                <h1 className="login-welcome">Welcome</h1>
                <p className="login-subtitle">Sign in to give your valuable feedback</p>

                <div className="login-box">
                    <h2>Community Feedback Hub</h2>
                    <p>Your voice helps us improve our community!</p>
                </div>

                <form className="login-form" onSubmit={handleLogin}>
                    <label htmlFor="phone" className="login-label">Phone Number</label>
                    <input
                        type="text"
                        id="phone"
                        className="login-input"
                        placeholder="Enter your phone number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                    />
                    {error && <p className="error-text">{error}</p>}
                    <button className="login-button" type="submit">Login</button>
                </form>
            </div>
        </div>
    );
};

export default Login;
