
"use client";

import { usePathname, useRouter } from "next/navigation";

export default function Header() {
    const pathname = usePathname();
    const router = useRouter();

    const pageName =
        pathname === "/admin"
            ? "Dashboard"
            : pathname.split("/")[2] || "Dashboard";

    function handleLogout() {
        localStorage.removeItem("admin");
        router.replace("/login");
    }

    return (
        <header className="header">
            <h3>
                {pageName.charAt(0).toUpperCase() + pageName.slice(1)}
            </h3>

            <button className="logout-btn" onClick={handleLogout}>
                Logout
            </button>
        </header>
    );
}
