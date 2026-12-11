
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequestRaw, Admin } from "@/lib/api";

export default function LoginPage() {
    const router = useRouter();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");

            const result = await apiRequestRaw<never>("/admin/login", {
                method: "POST",
                body: JSON.stringify({ username, password }),
            });

            const admin = result.admin ?? result.data;

            if (!admin?.username) {
                throw new Error("Admin details missing in login response");
            }

            localStorage.setItem("admin", JSON.stringify(admin));

            router.replace("/admin");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Login failed"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="login-page">
            <form className="login-form" onSubmit={handleLogin}>
                <h2>Fair Booking</h2>
                <p>Admin Login</p>

                {error && <div className="error-message">{error}</div>}

                <label>Username</label>
                <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username"
                    required
                />

                <label>Password</label>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Please wait..." : "Login"}
                </button>
            </form>
        </div>
    );
}
