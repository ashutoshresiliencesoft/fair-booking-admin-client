
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
    { name: "Dashboard", href: "/admin" },
    { name: "Shops", href: "/admin/shops" },
    { name: "Reservations", href: "/admin/reservations" },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="sidebar">
            <h2 className="logo">Fair Booking</h2>

            <p className="menu-heading">MENU</p>

            <nav className="sidebar-nav">
                {menuItems.map((item) => {
                    const active =
                        item.href === "/admin"
                            ? pathname === "/admin"
                            : pathname.startsWith(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`nav-link ${active ? "active" : ""}`}
                        >
                            {item.name}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}
