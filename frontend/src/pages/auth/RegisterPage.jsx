import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function RegisterPage() {
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            await register(form.name, form.email, form.password);
            navigate("/dashboard");
        } catch {
            setError("Erro ao criar conta. Verifica os dados.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-10">
            <div className="w-full max-w-md">
                <div className="card p-8">
                    <div className="text-center mb-6">
                        <h1 className="text-2xl font-semibold text-gray-900">Criar conta</h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Cria a tua conta e começa a reservar em minutos.
                        </p>
                    </div>

                    {error ? (
                        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    ) : null}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Nome
                            </label>
                            <input
                                className="input"
                                type="text"
                                required
                                value={form.name}
                                onChange={(e) =>
                                    setForm({ ...form, name: e.target.value })
                                }
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Email
                            </label>
                            <input
                                className="input"
                                type="email"
                                required
                                value={form.email}
                                onChange={(e) =>
                                    setForm({ ...form, email: e.target.value })
                                }
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Password
                            </label>
                            <input
                                className="input"
                                type="password"
                                required
                                minLength={6}
                                value={form.password}
                                onChange={(e) =>
                                    setForm({ ...form, password: e.target.value })
                                }
                            />
                            <p className="mt-1 text-xs text-gray-400">
                                Pelo menos 6 caracteres.
                            </p>
                        </div>

                        <button className="btn-primary w-full" type="submit" disabled={loading}>
                            {loading ? "A criar conta..." : "Criar conta"}
                        </button>
                    </form>

                    <p className="text-center text-sm text-gray-500 mt-5">
                        Já tens conta?{" "}
                        <Link to="/login" className="text-blue-600 font-medium hover:text-blue-700">
                            Entrar
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}