
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminGuard({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        const admin = localStorage.getItem("admin");

        if (!admin) {
            router.replace("/login");
            return;
        }

        try {
            const parsed = JSON.parse(admin);

            if (!parsed.username) {
                localStorage.removeItem("admin");
                router.replace("/login");
                return;
            }

            setAuthorized(true);
        } catch {
            localStorage.removeItem("admin");
            router.replace("/login");
        }
    }, [router]);

    if (!authorized) {
        return <p style={{ padding: 25 }}>Checking login...</p>;
    }

    return <>{children}</>;
}
