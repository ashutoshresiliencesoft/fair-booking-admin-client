
"use client";

import { useEffect, useState } from "react";
import { apiRequest, Reservation } from "@/lib/api";

export default function ReservationsPage() {
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState<string | null>(null);
    const [error, setError] = useState("");

    async function loadReservations() {
        try {
            setError("");
            const data = await apiRequest<Reservation[]>("/reservations");
            setReservations(data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load reservations"
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadReservations();
    }, []);

    async function updateStatus(
        id: string,
        status: "approved" | "rejected"
    ) {
        try {
            setUpdating(id);
            setError("");

            await apiRequest(`/reservations/${id}/status`, {
                method: "PATCH",
                body: JSON.stringify({ status }),
            });

            await loadReservations();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Status update failed"
            );
        } finally {
            setUpdating(null);
        }
    }

    const filteredReservations =
        filter === "all"
            ? reservations
            : reservations.filter((r) => r.status === filter);

    return (
        <div>
            <div className="page-title">
                <h1>Reservations</h1>
                <p>Manage customer shop reservations.</p>
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="filter-row">
                <label>Filter:</label>

                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="all">All Reservations</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                </select>

                <button
                    className="secondary-btn"
                    onClick={() => {
                        setLoading(true);
                        loadReservations();
                    }}
                >
                    Refresh
                </button>
            </div>

            <div className="table-container">
                {loading ? (
                    <p className="table-message">Loading reservations...</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Customer</th>
                                <th>Shop</th>
                                <th>Phone</th>
                                <th>Email</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredReservations.map((reservation) => {
                                const shop =
                                    typeof reservation.shopId === "object"
                                        ? reservation.shopId
                                        : null;

                                return (
                                    <tr key={reservation._id}>
                                        <td>{reservation.customerName}</td>
                                        <td>{shop?.shopCode || "N/A"}</td>
                                        <td>{reservation.phone}</td>
                                        <td>{reservation.email}</td>

                                        <td>
                                            <span className={`status ${reservation.status}`}>
                                                {reservation.status}
                                            </span>
                                        </td>

                                        <td>
                                            {reservation.status === "pending" ? (
                                                <div className="action-buttons">
                                                    <button
                                                        className="approve-btn"
                                                        disabled={updating === reservation._id}
                                                        onClick={() =>
                                                            updateStatus(
                                                                reservation._id,
                                                                "approved"
                                                            )
                                                        }
                                                    >
                                                        Approve
                                                    </button>

                                                    <button
                                                        className="reject-btn"
                                                        disabled={updating === reservation._id}
                                                        onClick={() =>
                                                            updateStatus(
                                                                reservation._id,
                                                                "rejected"
                                                            )
                                                        }
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            ) : (
                                                "-"
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}

                            {filteredReservations.length === 0 && (
                                <tr>
                                    <td colSpan={6}>No reservations found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
