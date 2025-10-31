import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./enterOtp.css";

const EnterOtp = () => {
    const [timer, setTimer] = useState(60);
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const phoneNumber = localStorage.getItem("phone_number");

    useEffect(() => {
        const countdown = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(countdown);
    }, []);

    const handleChange = (e, index) => {
        const value = e.target.value.slice(-1); // only one digit
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        if (value && index < 5) {
            document.getElementById(`otp-input-${index + 1}`).focus();
        }
    };

    const handleVerify = async () => {
        setError("");
        const enteredOtp = otp.join("");

        try {
            const response = await fetch("/verify_otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    phone_number: phoneNumber,
                    otp_code: enteredOtp,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Invalid OTP");
                return;
            }
            localStorage.removeItem("user_id");
            localStorage.removeItem("is_admin");

            localStorage.setItem("user_id", data.user_id);
            localStorage.setItem("is_admin", String(data.is_admin));

            alert("OTP verified successfully!");
            console.log("Response data:", data);
            if (data.is_admin) {

                window.location.href = "/admin-dashboard";
            } else {

                window.location.href = "/feedback-form";
            }
        } catch (err) {
            console.error(err);
            setError("Something went wrong.");
        }
    };

    const handleResendOtp = async () => {
        try {
            const response = await fetch("/send_otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone_number: phoneNumber }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                alert(errorData.error || "Failed to resend OTP");
                return;
            }

            alert("OTP resent successfully!");
            setTimer(60); // restart timer
            setOtp(["", "", "", "", "", ""]);
        } catch (err) {
            console.error(err);
            alert("Something went wrong while resending OTP.");
        }
    };


    return (
        <div className="otp-container">
            <h2 className="otp-title">Enter OTP</h2>
            <p className="otp-subtitle">to verify your mobile number</p>
            <p className="otp-sent-text">We have sent an OTP to +91-{phoneNumber}</p>

            <div className="otp-inputs">
                {otp.map((digit, index) => (
                    <input
                        key={index}
                        id={`otp-input-${index}`}
                        type="text"
                        maxLength="1"
                        value={digit}
                        onChange={(e) => handleChange(e, index)}
                        className="otp-box"
                    />
                ))}
            </div>

            {timer > 0 ? (
                <p className="otp-timer">Resend OTP in {timer}s</p>
            ) : (
                <button className="resend-button" onClick={handleResendOtp}>
                    Resend OTP
                </button>
            )}
            {error && <p className="error-text">{error}</p>}

            <button className="verify-button" onClick={handleVerify}>Verify OTP</button>
        </div>
    );
};

export default EnterOtp;
