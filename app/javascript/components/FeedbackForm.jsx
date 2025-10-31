import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./FeedbackForm.css";

const FeedbackForm = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        category: "",
        description: "",
        location: "",
        image: null,
        urgency: "",
        name: "",
        email: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        setFormData((prev) => ({ ...prev, image: e.target.files[0] }));
    };

    const userId = localStorage.getItem("user_id");

    const handleSubmit = async (e) => {
        e.preventDefault();

        const desc = formData.description.trim();

        if (!/[a-zA-Z]/.test(desc)) {
            alert("Description must contain meaningful words, not just numbers or symbols.");
            return;
        }

        if (desc.length < 10 || desc.split(/\s+/).length < 3) {
            alert("Please provide a more detailed description (at least 10 characters and 3 words).");
            return;
        }

        const location = formData.location.trim();
        if (location.length > 0) {

            if (!/[a-zA-Z]/.test(location)) {
                alert("Please enter a valid location (should include letters, not just numbers or symbols).");
                return;
            }


            if (location.length < 3 || /^(.)\1+$/.test(location)) {
                alert("Please enter a more specific location.");
                return;
            }
        }


        const name = formData.name.trim();
        const nameRegex = /^(?!.*(.)\1{2})[A-Za-z ]{3,}$/;
        if (!nameRegex.test(name)) {
            alert("Please enter a valid name (letters only, at least 3 characters).");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (formData.email && !emailRegex.test(formData.email)) {
            alert("Please enter a valid email address.");
            return;
        }

        const formDataToSend = new FormData();
        formDataToSend.append("category", formData.category);
        formDataToSend.append("description", formData.description);
        formDataToSend.append("location", formData.location);
        formDataToSend.append("urgency", formData.urgency);
        formDataToSend.append("name", formData.name);
        formDataToSend.append("email", formData.email);
        formDataToSend.append("user_id", userId);

        if (formData.image) {
            formDataToSend.append("image", formData.image);
        }

        try {
            const response = await fetch("/feedbacks", {
                method: "POST",
                body: formDataToSend,
            });

            if (!response.ok) {
                const errorData = await response.json();
                alert(errorData.error || "Failed to submit feedback.");
                return;
            }

            alert("Feedback submitted successfully!");
            setFormData({
                category: "",
                description: "",
                location: "",
                image: null,
                urgency: "",
                name: "",
                email: "",
            });
            navigate("/thank-you");
        } catch (error) {
            console.error("Error submitting feedback:", error);
            alert("Something went wrong while submitting feedback.");
        }
    };


    return (
        <div className="feedback-container">
            <h2 className="form-title">Community Feedback Hub</h2>
            <p className="form-subtitle">Your voice helps us improve our community!</p>

            <form className="feedback-form" onSubmit={handleSubmit}>

                <label className="form-label">Category</label>
                <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="form-select"
                    required
                >
                    <option value="">Select a category</option>
                    <option value="infrastructure">Infrastructure (e.g. roads, lighting)</option>
                    <option value="environment">Environment (e.g. waste, greenery)</option>
                    <option value="event_suggestion">Event Suggestion</option>
                    <option value="general_suggestion">General Suggestion</option>
                    <option value="security_concern">Security Concern</option>
                    <option value="other">Other</option>
                </select>


                <label className="form-label">Description of Issue or Feedback</label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="form-textarea"
                    placeholder="Describe your issue or feedback..."
                    maxLength="500"
                    required
                ></textarea>
                <p className="char-limit">Max 500 Characters</p>


                <label className="form-label">Specific Location (E.g., Building A, Street Name, Park Area)</label>
                <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Enter specific location"

                />


                <label className="form-label">Attach an Image (Optional)</label>
                <div className="image-upload">
                    <input type="file" accept="image/*" onChange={handleFileChange} />
                    <span className="image-placeholder">📷 Add Image</span>
                </div>


                <label className="form-label">Urgency</label>
                <div className="urgency-options">
                    {["Low", "Medium", "High", "Critical"].map((level, index) => (
                        <label key={level} className="urgency-item">
                            <input
                                type="radio"
                                name="urgency"
                                value={level.toLowerCase()}
                                checked={formData.urgency === level.toLowerCase()}
                                onChange={handleChange}
                                required={index === 0}
                            />
                            <span>{level}</span>
                        </label>
                    ))}
                </div>

                <hr className="divider" />


                <h3 className="contact-heading">Your Contact Information</h3>

                <label className="form-label">Your Name*</label>
                <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Enter your name"
                    required
                />

                <label className="form-label">Email</label>
                <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Enter your email (optional)"
                />

                <button type="submit" className="submit-button">Submit Feedback</button>
            </form>
        </div>
    );
};

export default FeedbackForm;
