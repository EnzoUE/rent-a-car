import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    const isActive = (path) => location.pathname === path;

    const navLinkClass = (path) =>
        `relative px-3 py-2 rounded-xl text-sm font-medium transition ${
            isActive(path)
                ? "text-gray-900 bg-gray-100"
                : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
        }`;

    return (
        <header className="sticky top-0 z-50 border-b border-black/5 bg-white/80 backdrop-blur-xl">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="h-16 flex items-center justify-between gap-4">
                    {/* Marca */}
                    <Link to="/" className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 bg-gradient-to-b from-blue-500 to-blue-600 shadow-[0_8px_20px_rgba(37,99,235,0.25)]">
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="white"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M5 17H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1l2-3h10l2 3h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2" />
                                <circle cx="7" cy="17" r="2" />
                                <circle cx="17" cy="17" r="2" />
                                <path d="M9 17h6" />
                            </svg>
                        </div>

                        <div className="min-w-0">
                            <p className="text-[15px] font-semibold tracking-tight text-gray-900 leading-tight truncate">
                                RentACar
                            </p>
                            <p className="text-[11px] text-gray-400 leading-tight">
                                aluguer simples e moderno
                            </p>
                        </div>
                    </Link>

                    {/* Navegação desktop */}
                    <nav className="hidden md:flex items-center gap-1">
                        <Link to="/vehicles" className={navLinkClass("/vehicles")}>
                            Carros
                        </Link>

                        {user && (
                            <Link to="/dashboard" className={navLinkClass("/dashboard")}>
                                Dashboard
                            </Link>
                        )}

                        {isAdmin && (
                            <Link to="/admin" className={navLinkClass("/admin")}>
                                Admin
                            </Link>
                        )}
                    </nav>

                    {/* Ações */}
                    <div className="flex items-center gap-2">
                        {user ? (
                            <>
                                <div className="hidden sm:flex items-center gap-3 px-2 py-1.5 rounded-2xl bg-gray-50 border border-black/5">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">
                                        {user.name?.charAt(0).toUpperCase() || "U"}
                                    </div>
                                    <div className="leading-tight">
                                        <p className="text-sm font-medium text-gray-700 max-w-[140px] truncate">
                                            {user.name || "Utilizador"}
                                        </p>
                                        <p className="text-xs text-gray-400 max-w-[160px] truncate">
                                            {user.email}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    onClick={handleLogout}
                                    className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition active:scale-[0.97]"
                                >
                                    Sair
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition"
                                >
                                    Entrar
                                </Link>

                                <Link
                                    to="/register"
                                    className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gray-900 hover:bg-gray-800 transition active:scale-[0.97]"
                                >
                                    Criar conta
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}