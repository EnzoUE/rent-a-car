import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { getVehicles, searchVehicles } from "../../api/vehicles";
import VehicleCard from "../../components/ui/VehicleCard";
import Spinner from "../../components/ui/Spinner";

const CATEGORIES = ["", "SEDAN", "SUV", "HATCHBACK", "COUPE", "TRUCK", "VAN", "ELECTRIC", "LUXURY"];
const CAT_LABEL = {
    "": "Categoria", SEDAN: "Sedan", SUV: "SUV", HATCHBACK: "Hatchback",
    COUPE: "Coupé", TRUCK: "Pick-up", VAN: "Van", ELECTRIC: "Elétrico", LUXURY: "Luxo",
};

const LOCATIONS_PT = [
    "Lisboa", "Porto", "Braga", "Coimbra", "Aveiro", "Leiria", "Setúbal", "Faro",
    "Évora", "Viseu", "Guimarães", "Cascais", "Sintra", "Portimão", "Lagos",
    "Tavira", "Funchal", "Ponta Delgada", "Viana do Castelo", "Almada"
];

const TODAY = new Date().toISOString().split("T")[0];

export default function VehiclesPage() {
    const [searchParams] = useSearchParams();
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        location: searchParams.get("location") || "",
        category: "",
        minPrice: "",
        maxPrice: "",
        startDate: "",
        endDate: "",
    });

    const fetchVehicles = async (params = {}) => {
        setLoading(true);
        try {
            const hasFilters = Object.values(params).some(v => v !== "" && v != null);
            const res = hasFilters ? await searchVehicles(params) : await getVehicles();
            setVehicles(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const loc = searchParams.get("location") || "";
        fetchVehicles(loc ? { location: loc } : {});
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        const params = {};
        if (filters.location)  params.location  = filters.location;
        if (filters.category)  params.category  = filters.category;
        if (filters.minPrice)  params.minPrice  = filters.minPrice;
        if (filters.maxPrice)  params.maxPrice  = filters.maxPrice;
        if (filters.startDate) params.startDate = filters.startDate;
        if (filters.endDate)   params.endDate   = filters.endDate;
        fetchVehicles(params);
    };

    const handleReset = () => {
        setFilters({ location: "", category: "", minPrice: "", maxPrice: "", startDate: "", endDate: "" });
        fetchVehicles();
    };

    const setF = (key, val) => setFilters(prev => ({ ...prev, [key]: val }));

    const hasActiveFilters = Object.values(filters).some(v => v !== "");

    return (
        <div>
            {/* Painel de filtros */}
            <div className="bg-white rounded-2xl mb-8 overflow-hidden"
                 style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)" }}>

                {/* Cabeçalho do painel */}
                <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" aria-hidden="true">
                                <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/>
                            </svg>
                            <span className="text-sm font-semibold text-gray-700">Filtros</span>
                            {hasActiveFilters && (
                                <span className="text-xs px-2 py-0.5 rounded-full font-medium text-white" style={{ background: "#2563eb" }}>
                  Ativo
                </span>
                            )}
                        </div>
                        {hasActiveFilters && (
                            <button onClick={handleReset} className="text-xs text-gray-400 hover:text-gray-600 transition-colors">
                                Limpar tudo
                            </button>
                        )}
                    </div>
                </div>

                {/* Campos */}
                <form onSubmit={handleSearch} className="p-6">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-5">

                        {/* Data início */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Início</label>
                            <input type="date" className="input" min={TODAY}
                                   value={filters.startDate}
                                   onChange={e => {
                                       setF("startDate", e.target.value);
                                       if (filters.endDate && e.target.value > filters.endDate) setF("endDate", "");
                                   }}
                            />
                        </div>

                        {/* Data fim */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Fim</label>
                            <input type="date" className="input"
                                   min={filters.startDate || TODAY}
                                   value={filters.endDate}
                                   onChange={e => setF("endDate", e.target.value)}
                            />
                        </div>

                        {/* Localização */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Localização</label>
                            <select className="input" value={filters.location} onChange={e => setF("location", e.target.value)}>
                                <option value="">Todas</option>
                                {LOCATIONS_PT.map(l => <option key={l} value={l}>{l}</option>)}
                            </select>
                        </div>

                        {/* Categoria */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Categoria</label>
                            <select className="input" value={filters.category} onChange={e => setF("category", e.target.value)}>
                                {CATEGORIES.map(c => <option key={c} value={c}>{CAT_LABEL[c]}</option>)}
                            </select>
                        </div>

                        {/* Preço mín */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Mín. €/dia</label>
                            <input className="input" type="number" placeholder="0" min={0}
                                   value={filters.minPrice}
                                   onKeyDown={e => ["-","e","E","+"].includes(e.key) && e.preventDefault()}
                                   onChange={e => setF("minPrice", e.target.value)}
                            />
                        </div>

                        {/* Preço máx */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Máx. €/dia</label>
                            <input className="input" type="number" placeholder="∞" min={0}
                                   value={filters.maxPrice}
                                   onKeyDown={e => ["-","e","E","+"].includes(e.key) && e.preventDefault()}
                                   onChange={e => setF("maxPrice", e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button type="submit" className="btn-primary flex items-center gap-2">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                            </svg>
                            Pesquisar
                        </button>
                    </div>
                </form>
            </div>

            {/* Resultados */}
            {loading ? (
                <div className="flex justify-center py-24">
                    <Spinner size="lg" />
                </div>
            ) : vehicles.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                         style={{ background: "#f3f4f6" }}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.5" aria-hidden="true">
                            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/><path d="M8 11h6M11 8v6"/>
                        </svg>
                    </div>
                    <h3 className="text-base font-semibold text-gray-800 mb-1">Nenhum carro encontrado</h3>
                    <p className="text-sm text-gray-500 mb-5 max-w-xs">Tenta ajustar os filtros ou escolhe outras datas de disponibilidade.</p>
                    <button onClick={handleReset}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all active:scale-95"
                            style={{ background: "#2563eb" }}
                            onMouseEnter={e => e.currentTarget.style.background = "#1d4ed8"}
                            onMouseLeave={e => e.currentTarget.style.background = "#2563eb"}>
                        Limpar filtros
                    </button>
                </div>
            ) : (
                <>
                    <p className="text-sm text-gray-400 mb-5 font-medium">
                        {vehicles.length} carro{vehicles.length !== 1 ? "s" : ""} disponíve{vehicles.length !== 1 ? "is" : "l"}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {vehicles.map(v => <VehicleCard key={v.id} vehicle={v} />)}
                    </div>
                </>
            )}
        </div>
    );
}