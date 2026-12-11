
"use client";

import { useEffect, useState } from "react";
import { apiRequest, Shop, Reservation } from "@/lib/api";

export default function DashboardPage() {
    const [shops, setShops] = useState<Shop[]>([]);
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadDashboard() {
            try {
                setLoading(true);
                setError("");

                const [shopData, reservationData] = await Promise.all([
                    apiRequest<Shop[]>("/client/shops"),
                    apiRequest<Reservation[]>("/reservations"),
                ]);

                setShops(shopData);
                setReservations(reservationData);
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Failed to load dashboard"
                );
            } finally {
                setLoading(false);
            }
        }

        loadDashboard();
    }, []);

    const totalShops = shops.length;

    const availableShops = shops.filter(
        (shop) => shop.status === "available"
    ).length;

    const reservedShops = shops.filter(
        (shop) => shop.status === "reserved"
    ).length;

    const totalReservations = reservations.length;

    const pendingReservations = reservations.filter(
        (item) => item.status === "pending"
    ).length;

    const approvedReservations = reservations.filter(
        (item) => item.status === "approved"
    ).length;

    const rejectedReservations = reservations.filter(
        (item) => item.status === "rejected"
    ).length;

    const stats = [
        {
            title: "Total Shops",
            value: totalShops,
            icon: "🏪",
            color: "blue",
        },
        {
            title: "Available Shops",
            value: availableShops,
            icon: "✓",
            color: "green",
        },
        {
            title: "Reserved Shops",
            value: reservedShops,
            icon: "▣",
            color: "orange",
        },
        {
            title: "Total Reservations",
            value: totalReservations,
            icon: "📋",
            color: "purple",
        },
    ];

    const reservationStats = [
        {
            title: "Pending",
            value: pendingReservations,
            color: "orange",
        },
        {
            title: "Approved",
            value: approvedReservations,
            color: "green",
        },
        {
            title: "Rejected",
            value: rejectedReservations,
            color: "red",
        },
    ];

    return (
        <div className="dashboard-page">
            <div className="dashboard-heading">
                <div>
                    <h1>Dashboard</h1>
                    <p>Overview of your fair booking system.</p>
                </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            {loading ? (
                <div className="empty-state">Loading dashboard...</div>
            ) : (
                <>
                    <div className="dashboard-section">
                        <h2>Shop Overview</h2>

                        <div className="dashboard-stats-grid">
                            {stats.map((stat) => (
                                <div className="dashboard-stat-card" key={stat.title}>
                                    <div className={`stat-icon ${stat.color}`}>
                                        {stat.icon}
                                    </div>

                                    <div>
                                        <p>{stat.title}</p>
                                        <h3>{stat.value}</h3>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="dashboard-section">
                        <h2>Reservation Overview</h2>

                        <div className="dashboard-stats-grid reservation-grid">
                            {reservationStats.map((stat) => (
                                <div className="dashboard-stat-card" key={stat.title}>
                                    <div>
                                        <p>{stat.title} Reservations</p>
                                        <h3>{stat.value}</h3>
                                    </div>

                                    <span className={`reservation-dot ${stat.color}`} />
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
