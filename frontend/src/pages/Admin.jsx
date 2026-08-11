import React, { useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

export default function Admin() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadOrders = async () => {
            try {
                const response = await fetch(`${API_BASE}/api/orders`);
                if (!response.ok) {
                    throw new Error("Unable to load orders");
                }
                const data = await response.json();
                setOrders(data.orders || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadOrders();
    }, []);

    return (
        <div style={{ minHeight: "100vh", background: "var(--ink)", color: "var(--paper)", padding: "5vw" }}>
            <div style={{ maxWidth: 1200, margin: "0 auto" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                    <div>
                        <h1 style={{ margin: 0, fontFamily: "Anton, sans-serif", fontSize: "3rem", textTransform: "uppercase" }}>Admin Dashboard</h1>
                    </div>
                </div>

                <div style={{ marginTop: 32 }}>
                    {loading ? (
                        <div style={{ color: "var(--grey)" }}>Loading orders…</div>
                    ) : error ? (
                        <div style={{ color: "#ff9466" }}>Error: {error}</div>
                    ) : !orders.length ? (
                        <div style={{ color: "var(--grey)" }}>No orders yet.</div>
                    ) : (
                        <div style={{ overflowX: "auto" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 900 }}>
                                <thead>
                                    <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)", color: "var(--grey)", fontSize: "0.85rem" }}>
                                        <th style={{ padding: "14px 10px" }}>Order ID</th>
                                        <th style={{ padding: "14px 10px" }}>Customer</th>
                                        <th style={{ padding: "14px 10px" }}>Phone</th>
                                        <th style={{ padding: "14px 10px" }}>Payment</th>
                                        <th style={{ padding: "14px 10px" }}>Status</th>
                                        <th style={{ padding: "14px 10px" }}>Total</th>
                                        <th style={{ padding: "14px 10px" }}>Created</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map((order) => (
                                        <tr key={order._id} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.08)" }}>
                                            <td style={{ padding: "14px 10px", verticalAlign: "top", fontFamily: "JetBrains Mono, monospace", fontSize: "0.82rem" }}>
                                                {order._id}
                                            </td>
                                            <td style={{ padding: "14px 10px", verticalAlign: "top" }}>
                                                {order.fullName}
                                                <div style={{ color: "var(--grey)", marginTop: 4, fontSize: "0.82rem" }}>
                                                    {order.address}, {order.city}, {order.state} - {order.pincode}
                                                </div>
                                            </td>
                                            <td style={{ padding: "14px 10px", verticalAlign: "top", fontFamily: "JetBrains Mono, monospace" }}>
                                                {order.phone}
                                            </td>
                                            <td style={{ padding: "14px 10px", verticalAlign: "top", textTransform: "uppercase" }}>
                                                {order.paymentMethod}
                                            </td>
                                            <td style={{ padding: "14px 10px", verticalAlign: "top", textTransform: "capitalize" }}>
                                                {order.status}
                                            </td>
                                            <td style={{ padding: "14px 10px", verticalAlign: "top", fontFamily: "Anton, sans-serif", fontSize: "1rem" }}>
                                                ₹{order.total}
                                            </td>
                                            <td style={{ padding: "14px 10px", verticalAlign: "top", color: "var(--grey)", fontFamily: "JetBrains Mono, monospace", fontSize: "0.82rem" }}>
                                                {new Date(order.createdAt).toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
