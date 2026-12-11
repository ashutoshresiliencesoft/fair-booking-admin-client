
"use client";

import { useEffect, useMemo, useState } from "react";
import { apiRequest, Shop } from "@/lib/api";

type ShopForm = {
    shopCode: string;
    length: string;
    width: string;
    unit: string;
    description: string;
};

const initialForm: ShopForm = {
    shopCode: "",
    length: "",
    width: "",
    unit: "inches",
    description: "",
};

export default function ShopsPage() {
    const [shops, setShops] = useState<Shop[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [error, setError] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingShop, setEditingShop] = useState<Shop | null>(null);
    const [form, setForm] = useState<ShopForm>(initialForm);

    async function fetchShops() {
        try {
            setLoading(true);
            setError("");

            const data = await apiRequest<Shop[]>("/client/shops");
            setShops(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load shops");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchShops();
    }, []);

    const filteredShops = useMemo(() => {
        return shops.filter((shop) => {
            const matchesSearch = shop.shopCode
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesFilter =
                filter === "all" || shop.status === filter;

            return matchesSearch && matchesFilter;
        });
    }, [shops, search, filter]);

    function openAddModal() {
        setEditingShop(null);
        setForm(initialForm);
        setModalOpen(true);
    }

    function openEditModal(shop: Shop) {
        setEditingShop(shop);

        setForm({
            shopCode: shop.shopCode,
            length: String(shop.dimensions?.length ?? ""),
            width: String(shop.dimensions?.width ?? ""),
            unit: shop.dimensions?.unit || "inches",
            description: shop.description || "",
        });

        setModalOpen(true);
    }

    function closeModal() {
        setModalOpen(false);
        setEditingShop(null);
        setForm(initialForm);
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!form.shopCode.trim()) {
            alert("Enter shop number");
            return;
        }

        if (
            !form.length ||
            !form.width ||
            Number(form.length) <= 0 ||
            Number(form.width) <= 0
        ) {
            alert("Enter valid shop dimensions");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                shopCode: form.shopCode.trim(),
                dimensions: {
                    length: Number(form.length),
                    width: Number(form.width),
                    unit: form.unit,
                },
                description: form.description.trim(),
            };

            if (editingShop) {
                await apiRequest(`/shops/${editingShop._id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload),
                });
            } else {
                await apiRequest("/shops", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
            }

            closeModal();
            await fetchShops();
        } catch (err) {
            alert(err instanceof Error ? err.message : "Failed to save shop");
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(shop: Shop) {
        if (!window.confirm(`Delete ${shop.shopCode}?`)) return;

        try {
            await apiRequest(`/shops/${shop._id}`, {
                method: "DELETE",
            });

            await fetchShops();
        } catch (err) {
            alert(err instanceof Error ? err.message : "Failed to delete shop");
        }
    }

    return (
        <div className="shops-page">
            <div className="shops-heading">
                <div>
                    <h1>Shops</h1>
                    <p>Manage fair shops here.</p>
                </div>

                <button className="primary-btn" onClick={openAddModal}>
                    + Add Shop
                </button>
            </div>

            <div className="shops-toolbar">
                <input
                    type="text"
                    placeholder="Search by shop number..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="all">All Statuses</option>
                    <option value="available">Available</option>
                    <option value="reserved">Reserved</option>
                </select>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="shops-table-wrapper">
                {loading ? (
                    <div className="empty-state">Loading shops...</div>
                ) : filteredShops.length === 0 ? (
                    <div className="empty-state">No shops found.</div>
                ) : (
                    <table className="shops-table">
                        <thead>
                            <tr>
                                <th>Shop Number</th>
                                <th>Dimensions</th>
                                <th>Description</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredShops.map((shop) => (
                                <tr key={shop._id}>
                                    <td className="shop-code">{shop.shopCode}</td>

                                    <td>
                                        {shop.dimensions?.length ?? "-"} ×{" "}
                                        {shop.dimensions?.width ?? "-"}{" "}
                                        {shop.dimensions?.unit || ""}
                                    </td>

                                    <td>
                                        <div
                                            className="shop-description"
                                            title={shop.description || ""}
                                        >
                                            {shop.description || "—"}
                                        </div>
                                    </td>

                                    <td>
                                        <span className={`shop-status ${shop.status}`}>
                                            {shop.status}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="shop-actions">
                                            <button
                                                className="edit-btn"
                                                onClick={() => openEditModal(shop)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="delete-btn"
                                                onClick={() => handleDelete(shop)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {modalOpen && (
                <div
                    className="shop-modal-overlay"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) closeModal();
                    }}
                >
                    <div className="shop-modal">
                        <div className="shop-modal-header">
                            <div>
                                <h2>{editingShop ? "Edit Shop" : "Add New Shop"}</h2>
                                <p>Enter shop information.</p>
                            </div>

                            <button
                                type="button"
                                className="close-btn"
                                onClick={closeModal}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="shop-form-body">
                                <div className="form-group">
                                    <label>Shop Number *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Shop 101"
                                        value={form.shopCode}
                                        onChange={(e) =>
                                            setForm({ ...form, shopCode: e.target.value })
                                        }
                                        required
                                    />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Length *</label>
                                        <input
                                            type="number"
                                            min="0.01"
                                            step="any"
                                            value={form.length}
                                            onChange={(e) =>
                                                setForm({ ...form, length: e.target.value })
                                            }
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Width *</label>
                                        <input
                                            type="number"
                                            min="0.01"
                                            step="any"
                                            value={form.width}
                                            onChange={(e) =>
                                                setForm({ ...form, width: e.target.value })
                                            }
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Unit</label>
                                        <select
                                            value={form.unit}
                                            onChange={(e) =>
                                                setForm({ ...form, unit: e.target.value })
                                            }
                                        >
                                            <option value="inches">Inches</option>
                                            <option value="feet">Feet</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea
                                        rows={4}
                                        placeholder="Enter shop description..."
                                        value={form.description}
                                        onChange={(e) =>
                                            setForm({ ...form, description: e.target.value })
                                        }
                                    />
                                </div>
                            </div>

                            <div className="shop-modal-footer">
                                <button
                                    type="button"
                                    className="secondary-btn"
                                    onClick={closeModal}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingShop
                                            ? "Update Shop"
                                            : "Save Shop"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
