import React, { useEffect, useState } from "react";
import "./AdminDashboard.css";
import {
    BarChart,
        Bar,
        XAxis,
        YAxis,
        Tooltip,
        CartesianGrid,
        ResponsiveContainer,
} from "recharts";
import { PieChart, Pie, Cell } from "recharts";


const AdminDashboard = () => {
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        resolved: 0,
        highPriority: 0,
    });

    const [feedbacks, setFeedbacks] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const feedbacksPerPage = 10;

    const totalPages = Math.ceil(feedbacks.length / feedbacksPerPage);


    const indexOfLastFeedback = currentPage * feedbacksPerPage;
    const indexOfFirstFeedback = indexOfLastFeedback - feedbacksPerPage;
    const currentFeedbacks = feedbacks.slice(indexOfFirstFeedback, indexOfLastFeedback);

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };



    useEffect(() => {
        fetch("/admin/feedbacks_overview")
            .then((res) => res.json())
            .then((data) => {
                setStats(data.stats);
                setFeedbacks(data.feedbacks);
            })
            .catch((err) => console.error("Error loading admin data:", err));
    }, []);


    const categoryData = Object.entries(
        feedbacks.reduce((acc, fb) => {
            acc[fb.category] = (acc[fb.category] || 0) + 1;
            return acc;
        }, {})
    ).map(([category, count]) => ({ category, count }));


    const URGENCY_ORDER = [
        { key: "critical", label: "Critical", color: "#e53935" }, // red
        { key: "high",     label: "High",     color: "#fb8c00" }, // orange
        { key: "medium",   label: "Medium",   color: "#f4c542" }, // yellow
        { key: "low",      label: "Low",      color: "#43a047" }, // green
    ];

    const urgencyCounts = URGENCY_ORDER.reduce((acc, u) => {
        acc[u.key] = 0;
        return acc;
    }, {});

    feedbacks.forEach((f) => {
        const k = (f.urgency || "").toLowerCase();
        if (urgencyCounts.hasOwnProperty(k)) urgencyCounts[k] += 1;
    });


    const totalUrgency = Object.values(urgencyCounts).reduce((s, v) => s + v, 0) || 0;

    const urgencyData = URGENCY_ORDER.map((u) => ({
        name: u.label,
        key: u.key,
        value: urgencyCounts[u.key],
        color: u.color,
        percentage: totalUrgency ? Math.round((urgencyCounts[u.key] / totalUrgency) * 100) : 0,
    }));

    const handleStatusToggle = async (id) => {
        try {
            const res = await fetch(`/admin/feedbacks/${id}/toggle_status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
            });
            const data = await res.json();

            if (data.success) {
                setFeedbacks((prev) =>
                    prev.map((fb) =>
                        fb.id === id ? { ...fb, status: data.status } : fb
                    )
                );
            } else {
                console.error("Failed to toggle status:", data.errors);
            }
        } catch (err) {
            console.error("Error toggling status:", err);
        }
    };

    const handleExportCSV = () => {
        fetch("/admin/export_feedbacks")
            .then((res) => res.blob())
            .then((blob) => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);

                a.href = url;
                a.download = `feedbacks_${timestamp}.csv`;
                a.click();
                window.URL.revokeObjectURL(url);
            })
            .catch((err) => console.error("Error exporting CSV:", err));
    };

    return (
        <div className="admin-dashboard">
            <h1>Admin Dashboard</h1>
            <h2>Community Feedback Overview</h2>

            <div className="summary-cards">
                <div className="card">
                    <h3>Total Submissions</h3>
                    <p>{stats.total}</p>
                </div>
                <div className="card">
                    <h3>Pending</h3>
                    <p>{stats.pending}</p>
                </div>
                <div className="card">
                    <h3>Resolved</h3>
                    <p>{stats.resolved}</p>
                </div>
                <div className="card">
                    <h3>High Priority Pending</h3>
                    <p>{stats.highPriority}</p>
                </div>
            </div>


            <div className="charts-section">
                <div className="chart-box">
                    <h3>Feedback by Category</h3>
                    {categoryData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={categoryData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="category" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Bar dataKey="count" fill="#007bff" barSize={50} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p>No feedback data yet.</p>
                    )}
                </div>

                <div className="chart-box">
                    <h3>Urgency Levels</h3>

                    {totalUrgency > 0 ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>

                            <div style={{ width: 180, height: 180 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={urgencyData}
                                            dataKey="value"
                                            nameKey="name"
                                            innerRadius={55}
                                            outerRadius={85}
                                            startAngle={90}
                                            endAngle={450}
                                            paddingAngle={2}
                                        >
                                            {urgencyData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(value) => `${value} feedback(s)`} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>


                            <div style={{ minWidth: 160 }}>
                                {urgencyData.map((u) => (
                                    <div key={u.key} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <span style={{
                width: 14,
                height: 14,
                borderRadius: 4,
                background: u.color,
                display: "inline-block"
            }} />
                                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            <span style={{ fontSize: 14, fontWeight: 600 }}>{u.percentage}%</span>
                                            <span style={{ fontSize: 14 }}>{u.name}</span>
                                        </div>

                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <p>No urgency data yet.</p>
                    )}
                </div>

            </div>

            <div className="feedback-table">
                <div className="feedback-header">
                    <h3>Recent Feedback</h3>
                    <button className="export-btn" onClick={handleExportCSV}>Export CSV</button>
                </div>

                <table className="feedbacks-table">
                    <thead>
                    <tr>
                        <th>S.No.</th>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Urgency</th>
                        <th>Location</th>
                        <th>Status</th>
                        <th>Feedback</th>
                        <th>Date</th>
                        <th>Image</th>
                    </tr>
                    </thead>
                    <tbody>
                    {currentFeedbacks.map((f, index) => (
                        <tr key={f.id} className={index % 2 === 0 ? "row-light" : "row-dark"}>
                            <td>{index + 1}</td>
                            <td>{f.name}</td>
                            <td>{f.category}</td>
                            <td>{f.urgency}</td>
                            <td>{f.location}</td>
                            <td>
                                <div
                                    onClick={() => handleStatusToggle(f.id)}
                                    style={{
                                        display: "inline-block",
                                        padding: "4px 10px",
                                        borderRadius: "6px",
                                        backgroundColor: f.status === "pending" ? "#fff3cd" : "#d4edda",
                                        color: f.status === "pending" ? "#856404" : "#155724",
                                        cursor: "pointer",
                                        fontWeight: 500,
                                        textAlign: "center",
                                        minWidth: "80px",
                                        border: "1px solid",
                                        borderColor: f.status === "pending" ? "#ffeeba" : "#c3e6cb",
                                    }}
                                >
                                    {f.status.charAt(0).toUpperCase() + f.status.slice(1)}
                                </div>
                            </td>

                            <td>{f.description}</td>
                            <td>{new Date(f.created_at).toLocaleDateString()}</td>
                            <td>
                                {f.image_url ? (
                                    <img
                                        src={f.image_url}
                                        alt="Feedback"
                                        width="50"
                                        height="50"
                                        style={{ objectFit: "cover", borderRadius: "4px" }}
                                    />
                                ) : (
                                    "—"
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>

                {totalPages > 1 && (
                    <div className="pagination">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="page-btn"
                        >
                            Prev
                        </button>

                        <div className="page-numbers">
                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                                .filter(page =>
                                    page === 1 ||
                                    page === totalPages ||
                                    (page >= currentPage - 1 && page <= currentPage + 1)
                                )
                                .map((page, index, array) => (
                                    <React.Fragment key={page}>
                                        {index > 0 && array[index - 1] !== page - 1 && (
                                            <span className="dots">...</span>
                                        )}
                                        <button
                                            onClick={() => handlePageChange(page)}
                                            className={`page-btn ${currentPage === page ? "active" : ""}`}
                                        >
                                            {page}
                                        </button>
                                    </React.Fragment>
                                ))}
                        </div>

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="page-btn"
                        >
                            Next
                        </button>
                    </div>
                )}


            </div>

        </div>
    );
};

export default AdminDashboard;
