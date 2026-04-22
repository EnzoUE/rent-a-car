import { useState, useEffect } from "react";
import { getStats, getAdminUsers, getAdminVehicles, getAdminBookings, deleteUser, deleteVehicle } from "../../api/admin";
import Spinner from "../../components/ui/Spinner";

const STATUS_STYLES = {
    PENDING:   "bg-yellow-100 text-yellow-700",
    CONFIRMED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-600",
    COMPLETED: "bg-blue-100 text-blue-700",
};

export default function AdminPage() {
    const [tab, setTab] = useState("stats");
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            getStats(),
            getAdminUsers(),
            getAdminVehicles(),
            getAdminBookings()
        ]).then(([sRes, uRes, vRes, bRes]) => {
            setStats(sRes.data);
            setUsers(uRes.data);
            setVehicles(vRes.data);
            setBookings(bRes.data);
        }).catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const handleDeleteUser = async (id) => {
        if (!confirm("Eliminar este utilizador?")) return;
        await deleteUser(id);
        setUsers(prev => prev.filter(u => u.id !== id));
    };

    const handleDeleteVehicle = async (id) => {
        if (!confirm("Eliminar este veículo?")) return;
        await deleteVehicle(id);
        setVehicles(prev => prev.filter(v => v.id !== id));
    };

    if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

    const TABS = [
        { key: "stats",    label: "Estatísticas" },
        { key: "users",    label: `Utilizadores (${users.length})` },
        { key: "vehicles", label: `Veículos (${vehicles.length})` },
        { key: "bookings", label: `Reservas (${bookings.length})` },
    ];

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Painel Admin</h1>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-6 gap-1">
                {TABS.map(t => (
                    <button
                        key={t.key}
                        onClick={() => setTab(t.key)}
                        className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                            tab === t.key
                                ? "border-primary-600 text-primary-600"
                                : "border-transparent text-gray-500 hover:text-gray-700"
                        }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Estatísticas */}
            {tab === "stats" && stats && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                        { label: "Utilizadores", value: stats.totalUsers, icon: "👥" },
                        { label: "Veículos", value: stats.totalVehicles, icon: "🚗" },
                        { label: "Reservas", value: stats.totalBookings, icon: "📋" },
                        { label: "Receita total", value: `€${stats.totalRevenue ?? 0}`, icon: "💶" },
                    ].map(s => (
                        <div key={s.label} className="card p-6 text-center">
                            <div className="text-3xl mb-2">{s.icon}</div>
                            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Utilizadores */}
            {tab === "users" && (
                <div className="space-y-3">
                    {users.map(u => (
                        <div key={u.id} className="card p-4 flex justify-between items-center">
                            <div>
                                <p className="font-semibold text-gray-900">{u.name}</p>
                                <p className="text-sm text-gray-500">{u.email} · <span className="font-medium">{u.role}</span></p>
                            </div>
                            <button
                                onClick={() => handleDeleteUser(u.id)}
                                className="text-xs text-red-600 hover:underline"
                            >
                                Eliminar
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Veículos */}
            {tab === "vehicles" && (
                <div className="space-y-3">
                    {vehicles.map(v => (
                        <div key={v.id} className="card p-4 flex justify-between items-center">
                            <div>
                                <p className="font-semibold text-gray-900">{v.make} {v.model} ({v.year})</p>
                                <p className="text-sm text-gray-500">
                                    📍 {v.location} · €{v.pricePerDay}/dia · {v.hostName}
                                </p>
                            </div>
                            <button
                                onClick={() => handleDeleteVehicle(v.id)}
                                className="text-xs text-red-600 hover:underline"
                            >
                                Eliminar
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Reservas */}
            {tab === "bookings" && (
                <div className="space-y-3">
                    {bookings.map(b => (
                        <div key={b.id} className="card p-4 flex justify-between items-center">
                            <div>
                                <p className="font-semibold text-gray-900">
                                    {b.vehicleMake} {b.vehicleModel}
                                </p>
                                <p className="text-sm text-gray-500">
                                    🧑 {b.renterName} · {b.startDate} → {b.endDate} · <strong>€{b.totalPrice}</strong>
                                </p>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_STYLES[b.status] || "bg-gray-100 text-gray-600"}`}>
                                {b.status}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
