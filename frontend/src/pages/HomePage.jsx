import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getVehicles } from "../api/vehicles";
import VehicleCard from "../components/ui/VehicleCard";
import Spinner from "../components/ui/Spinner";

const categories = [
    {
        title: "Citadinos",
        description: "Ágeis, económicos e perfeitos para cidade.",
    },
    {
        title: "SUV & Família",
        description: "Mais espaço, conforto e versatilidade para viagens.",
    },
    {
        title: "Premium",
        description: "Modelos com mais design, performance e presença.",
    },
];

const steps = [
    {
        number: "01",
        title: "Pesquisa por localização",
        description: "Encontra carros disponíveis na cidade certa, sem complicação.",
    },
    {
        number: "02",
        title: "Reserva em minutos",
        description: "Compara opções, escolhe datas e confirma online rapidamente.",
    },
    {
        number: "03",
        title: "Levanta e conduz",
        description: "Recebe o carro, entra e segue viagem com mais liberdade.",
    },
];

const benefits = [
    "Reserva simples e rápida",
    "Escolha entre vários tipos de veículos",
    "Cobertura em Portugal e ilhas",
    "Experiência mais moderna e direta",
];

export default function HomePage() {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        getVehicles()
            .then((res) => setVehicles(res.data))
            .finally(() => setLoading(false));
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        const value = search.trim();

        if (value) {
            navigate(`/vehicles?location=${encodeURIComponent(value)}`);
            return;
        }

        navigate("/vehicles");
    };

    return (
        <div className="space-y-20">
            <section className="-mx-4 sm:-mx-6 lg:-mx-8 border-b border-black/5 bg-[#f8fafc]">
                <div className="px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
                    <div className="max-w-7xl mx-auto grid lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-14 items-center">
                        <div className="max-w-2xl">
                            <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 shadow-sm">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                Mobilidade moderna em Portugal
                            </div>

                            <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-gray-950 leading-[1.05]">
                                Encontra o carro certo
                                <span className="block text-gray-400">para cada viagem.</span>
                            </h1>

                            <p className="mt-5 max-w-xl text-base sm:text-lg text-gray-600 leading-7">
                                Uma experiência de reserva mais simples, moderna e flexível —
                                para escapadelas, trabalho, férias ou mobilidade do dia a dia.
                            </p>

                            <form
                                onSubmit={handleSearch}
                                className="mt-8 rounded-[24px] border border-black/10 bg-white p-2 shadow-[0_12px_40px_rgba(15,23,42,0.08)]"
                            >
                                <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Pesquisar por cidade, ex: Lisboa"
                                        className="h-14 rounded-[18px] border border-transparent bg-gray-50 px-4 text-sm text-gray-900 outline-none transition focus:border-blue-200 focus:bg-white focus:ring-4 focus:ring-blue-50"
                                    />
                                    <button type="submit" className="btn-primary h-14 px-6">
                                        Explorar carros
                                    </button>
                                </div>
                            </form>

                            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-gray-500">
                <span className="rounded-full bg-white px-3 py-1.5 border border-black/5">
                  Lisboa
                </span>
                                <span className="rounded-full bg-white px-3 py-1.5 border border-black/5">
                  Porto
                </span>
                                <span className="rounded-full bg-white px-3 py-1.5 border border-black/5">
                  Faro
                </span>
                                <span className="rounded-full bg-white px-3 py-1.5 border border-black/5">
                  Madeira
                </span>
                            </div>
                        </div>

                        <div>
                            <div className="rounded-[32px] border border-black/10 bg-white p-5 sm:p-6 shadow-[0_18px_60px_rgba(15,23,42,0.08)]">
                                <div className="aspect-[4/3] rounded-[24px] bg-gradient-to-br from-slate-950 via-slate-800 to-blue-700 p-6 flex flex-col justify-between">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-xs uppercase tracking-[0.24em] text-white/55">
                                                Featured drive
                                            </p>
                                            <h2 className="mt-2 text-2xl font-semibold text-white">
                                                Mais escolha.
                                                <br />
                                                Menos fricção.
                                            </h2>
                                        </div>
                                        <div className="rounded-full bg-white/10 px-3 py-1 text-xs text-white backdrop-blur-sm">
                                            Portugal
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
                                            <p className="text-xs text-white/60">Carros listados</p>
                                            <p className="mt-1 text-2xl font-semibold text-white">
                                                {vehicles.length}
                                            </p>
                                        </div>

                                        <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
                                            <p className="text-xs text-white/60">Cobertura</p>
                                            <p className="mt-1 text-sm font-semibold text-white">
                                                Portugal continental e ilhas
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-3">
                                    <Link to="/vehicles" className="btn-secondary justify-center">
                                        Ver carros
                                    </Link>
                                    <Link to="/register" className="btn-primary justify-center">
                                        Criar conta
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {benefits.map((item) => (
                        <div key={item} className="card p-5">
                            <p className="text-sm font-medium text-gray-900">{item}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="grid lg:grid-cols-[0.9fr_1.1fr] gap-10 items-start">
                <div>
                    <p className="text-sm font-medium text-blue-600">Como funciona</p>
                    <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-gray-950">
                        Uma experiência simples do início ao fim.
                    </h2>
                    <p className="mt-4 text-gray-600 max-w-md leading-7">
                        Pesquisa, reserva e conduz sem perder tempo com interfaces confusas
                        ou processos longos demais.
                    </p>
                </div>

                <div className="grid gap-4">
                    {steps.map((step) => (
                        <div key={step.number} className="card p-6 sm:p-7">
                            <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6">
                                <div className="text-sm font-semibold text-blue-600 min-w-[56px]">
                                    {step.number}
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-950">
                                        {step.title}
                                    </h3>
                                    <p className="mt-2 text-sm sm:text-base text-gray-600 leading-7">
                                        {step.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section>
                <div className="flex items-end justify-between gap-4 mb-6">
                    <div>
                        <p className="text-sm font-medium text-blue-600">Escolhe o teu estilo</p>
                        <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-gray-950">
                            Carros para diferentes momentos.
                        </h2>
                    </div>

                    <Link
                        to="/vehicles"
                        className="hidden sm:inline-flex text-sm font-medium text-gray-900 hover:text-blue-600 transition"
                    >
                        Explorar catálogo →
                    </Link>
                </div>

                <div className="grid md:grid-cols-3 gap-5">
                    {categories.map((category) => (
                        <div key={category.title} className="card p-6 sm:p-7 min-h-[220px] flex flex-col justify-between">
                            <div>
                                <div className="h-10 w-10 rounded-2xl bg-blue-50 border border-blue-100 mb-5" />
                                <h3 className="text-xl font-semibold text-gray-950">
                                    {category.title}
                                </h3>
                                <p className="mt-3 text-gray-600 leading-7 text-sm sm:text-base">
                                    {category.description}
                                </p>
                            </div>

                            <Link
                                to="/vehicles"
                                className="mt-8 inline-flex items-center text-sm font-medium text-gray-900 hover:text-blue-600"
                            >
                                Ver opções
                            </Link>
                        </div>
                    ))}
                </div>
            </section>

            <section>
                <div className="flex items-end justify-between gap-4 mb-6">
                    <div>
                        <p className="text-sm font-medium text-blue-600">Disponíveis agora</p>
                        <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-gray-950">
                            Alguns carros em destaque.
                        </h2>
                    </div>

                    <Link
                        to="/vehicles"
                        className="hidden sm:inline-flex text-sm font-medium text-gray-900 hover:text-blue-600 transition"
                    >
                        Ver todos →
                    </Link>
                </div>

                {loading ? (
                    <div className="flex justify-center py-12">
                        <Spinner size="lg" />
                    </div>
                ) : vehicles.length === 0 ? (
                    <div className="card p-10 text-center text-gray-500">
                        Ainda não há carros disponíveis.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {vehicles.slice(0, 6).map((vehicle) => (
                            <VehicleCard key={vehicle.id} vehicle={vehicle} />
                        ))}
                    </div>
                )}
            </section>

            <section>
                <div className="rounded-[32px] border border-black/10 bg-gradient-to-br from-gray-950 via-slate-900 to-slate-800 p-8 sm:p-10 lg:p-12 text-white shadow-[0_18px_60px_rgba(15,23,42,0.14)]">
                    <div className="grid lg:grid-cols-[1fr_auto] gap-8 items-end">
                        <div className="max-w-2xl">
                            <p className="text-sm font-medium text-blue-300">Para hosts</p>
                            <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight">
                                Transforma o teu carro
                                <br />
                                numa fonte de rendimento.
                            </h2>
                            <p className="mt-4 text-white/70 leading-7 text-sm sm:text-base max-w-xl">
                                Publica o teu veículo, gere disponibilidade e apresenta a tua
                                oferta de forma mais moderna, clara e profissional.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <Link to="/register" className="btn-primary">
                                Começar agora
                            </Link>
                            <Link
                                to="/dashboard"
                                className="inline-flex items-center justify-center rounded-2xl border border-white/15 px-5 py-3 text-sm font-medium text-white hover:bg-white/5 transition"
                            >
                                Ir para dashboard
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}