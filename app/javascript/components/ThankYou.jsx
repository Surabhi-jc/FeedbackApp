import React from "react";

const ThankYou = () => {
    const imgSrc = "/check.png";

    return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: 40 }}>
            <img
                src={imgSrc}
                alt="Thank you"
                style={{ width: "100px", height: "100px", objectFit: "contain" }}
            />
            <h2>Thank you for your valuable feedback.</h2>

        </div>
    );
};

export default ThankYou;
