
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import AdminGuard from "@/components/AdminGuard";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AdminGuard>
            <div className="admin-layout">
                <Sidebar />

                <div className="main-section">
                    <Header />

                    <main className="content">
                        {children}
                    </main>
                </div>
            </div>
        </AdminGuard>
    );
}
