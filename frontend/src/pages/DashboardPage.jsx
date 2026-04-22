import { useEffect, useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { getMyVehicles, deleteVehicle, createVehicle, updateVehicle, uploadVehicleImage, getPickupCities } from "../api/vehicles";
import { getMyBookings, getHostBookings, cancelBooking, closeBooking } from "../api/bookings";
import { createReview } from "../api/reviews";
import { BRANDS_LIST, CAR_BRANDS } from "../data/carData";
import Spinner from "../components/ui/Spinner";

const CATEGORIES   = ["SEDAN","SUV","HATCHBACK","COUPE","TRUCK","VAN","ELECTRIC","LUXURY"];
const FUEL_TYPES   = ["GASOLINE","DIESEL","ELECTRIC","HYBRID","PLUGIN_HYBRID"];
const CURRENT_YEAR = new Date().getFullYear();
const MAX_PHOTOS   = 20;
const MIN_PHOTOS   = 3;

const EMPTY_FORM = {
    make:"", model:"", year:"", pricePerDay:"", location:"",
    description:"", category:"", seats:"", fuel:"",
    minRentalDays:"",
    childSeatAvailable: false, childSeatPrice:"",
    deliveryAvailable: false, deliveryFee:"", deliveryRadiusKm:"",
    baseAddress: "", pickupSpots: []
};

const STATUS_STYLES = {
    PENDING:   "bg-yellow-100 text-yellow-700",
    CONFIRMED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
    COMPLETED: "bg-blue-100 text-blue-700"
};
const STATUS_LABEL = {
    PENDING:"Pendente", CONFIRMED:"Confirmado", CANCELLED:"Cancelado", COMPLETED:"Concluído"
};

const blockInvalidNum     = e => ["-","e","E","+"].includes(e.key) && e.preventDefault();
const sanitizePositiveInt = e => { e.target.value = e.target.value.replace(/^0+(\d)/, "$1").replace(/^0+$/, ""); };
const sanitizePrice       = val => val.replace(",", ".").replace(/[^0-9.]/g, "");

// ── Componente reutilizável para a grelha de fotos ──────────────────────────
function PhotoGrid({ existingUrls, onRemoveExisting, newPreviews, onRemoveNew, onAdd, fileInputRef, totalCount }) {
    const remaining = MAX_PHOTOS - totalCount;
    return (
        <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">
                Fotos * <span className="text-gray-400">(mín. {MIN_PHOTOS} — máx. {MAX_PHOTOS})</span>
            </label>

            {/* Zona de upload */}
            {remaining > 0 && (
                <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-colors">
                    <span className="text-xl mb-0.5">📷</span>
                    <span className="text-sm text-gray-500">Clica para adicionar fotos</span>
                    <span className="text-xs text-gray-400">JPG, PNG, WEBP · máx. {remaining} foto{remaining !== 1 ? "s" : ""} restante{remaining !== 1 ? "s" : ""}</span>
                    <input type="file" accept="image/*" multiple className="hidden" ref={fileInputRef} onChange={onAdd} />
                </label>
            )}

            {/* Pré-visualização */}
            {totalCount > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                    {existingUrls.map((src, i) => (
                        <div key={`ex-${i}`} className="relative">
                            <img src={src} alt={`foto ${i + 1}`} className="w-20 h-16 object-cover rounded-lg border border-gray-200" />
                            <button type="button" onClick={() => onRemoveExisting(i)}
                                    className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600">✕</button>
                            {i === 0 && existingUrls.length + newPreviews.length > 0 && (
                                <span className="absolute bottom-0.5 left-0.5 text-[9px] bg-black/60 text-white px-1 rounded">Principal</span>
                            )}
                        </div>
                    ))}
                    {newPreviews.map((src, i) => (
                        <div key={`new-${i}`} className="relative">
                            <img src={src} alt={`nova foto ${i + 1}`} className="w-20 h-16 object-cover rounded-lg border-2 border-primary-300" />
                            <button type="button" onClick={() => onRemoveNew(i)}
                                    className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600">✕</button>
                            {existingUrls.length === 0 && i === 0 && (
                                <span className="absolute bottom-0.5 left-0.5 text-[9px] bg-black/60 text-white px-1 rounded">Principal</span>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <p className={`text-xs mt-1 ${
                totalCount === 0 ? "text-gray-400"
                    : totalCount < MIN_PHOTOS ? "text-orange-500"
                        : "text-green-600"
            }`}>
                {totalCount === 0
                    ? "Nenhuma foto selecionada"
                    : `${totalCount} foto${totalCount !== 1 ? "s" : ""}${totalCount < MIN_PHOTOS ? ` — falta${MIN_PHOTOS - totalCount > 1 ? "m" : ""} ${MIN_PHOTOS - totalCount}` : " ✓"}`
                }
            </p>
        </div>
    );
}


function PickupSpotsSection({ formData, onChange }) {
    const spots = formData.pickupSpots || [];
    const city  = formData.location || "";

    const [presets, setPresets]               = useState([]);
    const [adding, setAdding]                 = useState(false);
    const [usePreset, setUsePreset]           = useState(true);
    const [selectedPresetId, setSelectedPresetId] = useState("");
    const [customName, setCustomName]         = useState("");
    const [customAddress, setCustomAddress]   = useState("");
    const [spotFee, setSpotFee]               = useState("");

    useEffect(() => {
        getPickupCities().then(res => setLocationCities(res.data)).catch(() => {});
    }, []);

    useEffect(() => {
        if (!city) { setPresets([]); return; }
        import("../api/vehicles").then(({ getPickupLocations }) => {
            getPickupLocations(city)
                .then(res => setPresets(res.data))
                .catch(() => setPresets([]));
        });
    }, [city]);

    const reset = () => {
        setAdding(false);
        setSelectedPreset("");
        setCustomName("");
        setCustomAddress("");
        setSpotFee("");
    };

    const handleAdd = () => {
        let spot;
        if (usePreset) {
            const preset = presets.find(p => String(p.id) === selectedPresetId);
            if (!preset) return;
            spot = { name: preset.name, address: preset.address, fee: spotFee || "0" };
        } else {
            if (!customName.trim() || !customAddress.trim()) return;
            spot = { name: customName.trim(), address: customAddress.trim(), fee: spotFee || "0" };
        }
        onChange("pickupSpots", [...spots, spot]);
        reset();
    };

    const handleRemove = (i) => {
        onChange("pickupSpots", spots.filter((_, idx) => idx !== i));
    };

    return (
        <div className="col-span-2 border border-gray-200 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    Locais de recolha alternativos
                </p>
                {!adding && (
                    <button type="button" onClick={() => setAdding(true)}
                            className="text-xs text-primary-600 hover:underline font-medium">
                        + Adicionar local
                    </button>
                )}
            </div>

            {/* Lista de spots existentes */}
            {spots.length === 0 && !adding && (
                <p className="text-xs text-gray-400 text-center py-2">
                    Nenhum local definido. Os clientes só poderão recolher na localização base.
                </p>
            )}
            {spots.map((s, i) => (
                <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                    <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{s.name}</p>
                        <p className="text-xs text-gray-500 truncate">{s.address}</p>
                    </div>
                    <div className="flex items-center gap-3 ml-3 flex-shrink-0">
                        <span className="text-xs font-medium text-primary-600">
                            {Number(s.fee) > 0 ? `+€${Number(s.fee).toFixed(2)}` : "Grátis"}
                        </span>
                        <button type="button" onClick={() => handleRemove(i)}
                                className="text-red-400 hover:text-red-600 text-sm">✕</button>
                    </div>
                </div>
            ))}

            {/* Formulário inline para adicionar */}
            {adding && (
                <div className="border border-primary-200 bg-primary-50 rounded-lg p-3 space-y-3">
                    {/* Toggle predefinido / personalizado */}
                    <div className="flex gap-3 text-xs">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                            <input type="radio" checked={usePreset}
                                   onChange={() => { setUsePreset(true); setSelectedPreset(""); }} />
                            <span>Local predefinido</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                            <input type="radio" checked={!usePreset}
                                   onChange={() => setUsePreset(false)} />
                            <span>Personalizado</span>
                        </label>
                    </div>

                    {usePreset ? (
                        presets.length === 0 ? (
                            <p className="text-xs text-amber-600 bg-amber-50 px-2 py-1.5 rounded">
                                ⚠️ Seleciona primeiro a cidade do veículo para ver os locais disponíveis.
                            </p>
                        ) : (
                            <select className="input text-sm" value={selectedPresetId}
                                    onChange={e => setSelectedPresetId(e.target.value)}>
                                <option value="">Escolhe um local...</option>
                                {presets.map(p => (
                                    <option key={p.id} value={String(p.id)}>
                                        {p.icon} {p.name}
                                    </option>
                                ))}
                            </select>
                        )
                    ) : (
                        <div className="space-y-2">
                            <input className="input text-sm" type="text"
                                   placeholder="Nome do local (ex: Aeroporto de Beja)"
                                   value={customName}
                                   onChange={e => setCustomName(e.target.value)} />
                            <input className="input text-sm" type="text"
                                   placeholder="Morada completa"
                                   value={customAddress}
                                   onChange={e => setCustomAddress(e.target.value)} />
                        </div>
                    )}

                    {/* Taxa */}
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">Taxa:</span>
                        <span className="text-xs text-gray-500">€</span>
                        <input className="input w-24 text-sm py-1" type="text" inputMode="decimal"
                               placeholder="0.00 (grátis)"
                               value={spotFee}
                               onChange={e => setSpotFee(sanitizePrice(e.target.value))} />
                    </div>

                    <div className="flex gap-2">
                        <button type="button" onClick={handleAdd}
                                className="btn-primary text-xs py-1.5 px-3">
                            Adicionar
                        </button>
                        <button type="button" onClick={reset}
                                className="btn-secondary text-xs py-1.5 px-3">
                            Cancelar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Componente reutilizável para Extras ─────────────────────────────────────
function ExtrasSection({ formData, onChange }) {
    return (
        <div className="col-span-2 border border-gray-200 rounded-lg p-4 space-y-4">
            <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Extras e serviços</p>

            {/* Cadeira de segurança */}
            <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2 flex-1">
                    <input type="checkbox" id="childSeat" className="w-4 h-4 accent-primary-600"
                           checked={formData.childSeatAvailable}
                           onChange={e => onChange("childSeatAvailable", e.target.checked)} />
                    <label htmlFor="childSeat" className="text-sm font-medium text-gray-700 cursor-pointer select-none">
                        🪑 Cadeira de segurança para criança
                    </label>
                </div>
                {formData.childSeatAvailable && (
                    <div className="flex items-center gap-1.5">
                        <span className="text-xs text-gray-500">€</span>
                        <input className="input w-24 text-sm py-1" type="text" inputMode="decimal" placeholder="ex: 5.00"
                               value={formData.childSeatPrice}
                               onChange={e => onChange("childSeatPrice", sanitizePrice(e.target.value))} />
                        <span className="text-xs text-gray-500 whitespace-nowrap">/dia</span>
                    </div>
                )}
            </div>

            {/* Delivery */}
            <div className="flex items-start gap-3 flex-wrap border-t border-gray-100 pt-3">
                <div className="flex items-center gap-2 flex-1">
                    <input type="checkbox" id="delivery" className="w-4 h-4 accent-primary-600"
                           checked={formData.deliveryAvailable}
                           onChange={e => onChange("deliveryAvailable", e.target.checked)} />
                    <label htmlFor="delivery" className="text-sm font-medium text-gray-700 cursor-pointer select-none">
                        Serviço de entrega / recolha
                    </label>
                </div>
                {formData.deliveryAvailable && (
                    <div className="w-full space-y-3">
                        {/* Morada base */}
                        <div>
                            <label className="block text-xs text-gray-500 mb-1">Morada base do veículo</label>
                            <input className="input text-sm" type="text"
                                   placeholder="ex: Rua Humberto Carlos Pereira Paixão, Évora"
                                   value={formData.baseAddress || ""}
                                   onChange={e => onChange("baseAddress", e.target.value)} />
                            <p className="text-xs text-gray-400 mt-0.5">Ponto de partida para cálculo de distância</p>
                        </div>
                        {/* Taxa + Raio */}
                        <div className="flex items-center gap-3 flex-wrap">
                            <div className="flex items-center gap-1.5">
                                <span className="text-xs text-gray-500">€</span>
                                <input className="input w-24 text-sm py-1" type="text" inputMode="decimal"
                                       placeholder="ex: 15.00"
                                       value={formData.deliveryFee}
                                       onChange={e => onChange("deliveryFee", sanitizePrice(e.target.value))} />
                                <span className="text-xs text-gray-500 whitespace-nowrap">taxa fixa</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <input className="input w-20 text-sm py-1" type="number" min={1}
                                       placeholder="km"
                                       value={formData.deliveryRadiusKm}
                                       onKeyDown={blockInvalidNum}
                                       onChange={e => onChange("deliveryRadiusKm", e.target.value)} />
                                <span className="text-xs text-gray-500 whitespace-nowrap">km raio</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// ── Componente principal ─────────────────────────────────────────────────────
export default function DashboardPage() {
    const { user } = useAuth();
    const [tab, setTab]                   = useState("bookings");
    const [myBookings, setMyBookings]     = useState([]);
    const [myVehicles, setMyVehicles]     = useState([]);
    const [hostBookings, setHostBookings] = useState([]);
    const [loading, setLoading]           = useState(true);

    // ── Novo veículo ──
    const [showForm, setShowForm]               = useState(false);
    const [form, setForm]                       = useState(EMPTY_FORM);
    const [availableModels, setAvailableModels] = useState([]);
    const [imageFiles, setImageFiles]           = useState([]);
    const [imagePreviews, setImagePreviews]     = useState([]);
    const [formLoading, setFormLoading]         = useState(false);
    const [formError, setFormError]             = useState("");
    const fileInputRef                          = useRef(null);

    // ── Editar veículo ──
    const [editVehicle, setEditVehicle]         = useState(null);
    const [editForm, setEditForm]               = useState({});
    const [editExistingUrls, setEditExistingUrls] = useState([]);
    const [editNewFiles, setEditNewFiles]         = useState([]);
    const [editNewPreviews, setEditNewPreviews]   = useState([]);
    const [editLoading, setEditLoading]           = useState(false);
    const [editError, setEditError]               = useState("");
    const editFileInputRef                        = useRef(null);

    // ── Reviews ──
    const [reviewModal, setReviewModal]     = useState(null);
    const [reviewForm, setReviewForm]       = useState({ rating: 5, comment: "" });
    const [reviewLoading, setReviewLoading] = useState(false);
    const [reviewError, setReviewError]     = useState("");
    const [reviewedIds, setReviewedIds]     = useState(new Set());
    const [locationCities, setLocationCities] = useState([]);

    useEffect(() => {
        getPickupCities().then(res => setLocationCities(res.data)).catch(() => {});
    }, []);

    useEffect(() => {
        Promise.all([getMyBookings(), getMyVehicles(), getHostBookings()])
            .then(([bRes, vRes, hRes]) => {
                setMyBookings(bRes.data);
                setMyVehicles(vRes.data);
                setHostBookings(hRes.data);
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    // ── Handlers: criar veículo ──────────────────────────────────────────────
    const handleBrandChange = (brand) => {
        setAvailableModels(CAR_BRANDS[brand] || []);
        setForm(prev => ({ ...prev, make: brand, model: "" }));
    };

    const setF = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

    const handleImageChange = (e) => {
        const newFiles = Array.from(e.target.files);
        if (newFiles.length === 0) return;
        const available = MAX_PHOTOS - imageFiles.length;
        const toAdd     = newFiles.slice(0, available);
        setImageFiles(prev => [...prev, ...toAdd]);
        setImagePreviews(prev => [...prev, ...toAdd.map(f => URL.createObjectURL(f))]);
        e.target.value = "";
    };

    const handleCloseBooking = async (id) => {
        if (!confirm("Marcar esta viagem como concluída e calcular extras de devolução tardia?")) return;
        try {
            const res = await closeBooking(id);
            setHostBookings(prev => prev.map(b => b.id === id ? res.data : b));
        } catch (err) {
            alert(err.response?.data?.message || "Erro ao fechar viagem.");
        }
    };


    const removeImage = (i) => {
        setImageFiles(prev => prev.filter((_, idx) => idx !== i));
        setImagePreviews(prev => prev.filter((_, idx) => idx !== i));
    };

    const resetForm = () => {
        setShowForm(false);
        setForm(EMPTY_FORM);
        setAvailableModels([]);
        setImageFiles([]);
        setImagePreviews([]);
        setFormError("");
    };

    const handleAddVehicle = async (e) => {
        e.preventDefault();
        setFormError("");
        const year  = parseInt(form.year);
        const price = parseFloat(form.pricePerDay);
        const seats = parseInt(form.seats);
        const minD  = form.minRentalDays ? parseInt(form.minRentalDays) : null;

        if (!form.make)                               { setFormError("Seleciona a marca."); return; }
        if (!form.model)                              { setFormError("Seleciona o modelo."); return; }
        if (!form.location)                           { setFormError("Seleciona a localização."); return; }
        if (!form.category)                           { setFormError("Seleciona a categoria."); return; }
        if (!form.fuel)                               { setFormError("Seleciona o combustível."); return; }
        if (year < 1990 || year > CURRENT_YEAR)       { setFormError(`Ano inválido (1990–${CURRENT_YEAR}).`); return; }
        if (isNaN(price) || price <= 0)               { setFormError("O preço tem de ser maior que zero."); return; }
        if (isNaN(seats) || seats < 1 || seats > 20) { setFormError("Lugares inválidos (1–20)."); return; }
        if (minD !== null && (isNaN(minD) || minD < 1)) { setFormError("Mínimo de dias inválido."); return; }
        if (imageFiles.length < MIN_PHOTOS)           { setFormError(`Adiciona pelo menos ${MIN_PHOTOS} fotos.`); return; }
        if (form.childSeatAvailable && (!form.childSeatPrice || parseFloat(form.childSeatPrice) <= 0)) {
            setFormError("Define o preço da cadeira de criança."); return;
        }
        if (form.deliveryAvailable && (!form.deliveryFee || parseFloat(form.deliveryFee) <= 0)) {
            setFormError("Define a taxa de entrega."); return;
        }
        if (form.deliveryAvailable && (!form.deliveryRadiusKm || parseInt(form.deliveryRadiusKm) < 1)) {
            setFormError("Define o raio de entrega em km."); return;
        }

        setFormLoading(true);
        try {
            const imageUrls = [];
            for (const file of imageFiles) {
                const fd = new FormData();
                fd.append("file", file);
                const res = await uploadVehicleImage(fd);
                imageUrls.push(res.data.url);
            }
            const payload = {
                ...form, year, seats, pricePerDay: price,
                minRentalDays: minD,
                childSeatAvailable: form.childSeatAvailable,
                childSeatPrice: form.childSeatAvailable ? parseFloat(form.childSeatPrice) : null,
                deliveryAvailable: form.deliveryAvailable,
                deliveryFee: form.deliveryAvailable ? parseFloat(form.deliveryFee) : null,
                deliveryRadiusKm: form.deliveryAvailable ? parseInt(form.deliveryRadiusKm) : null,
                imageUrls
            };
            const res = await createVehicle(payload);
            setMyVehicles(prev => [...prev, res.data]);
            resetForm();
        } catch (err) {
            setFormError(err?.response?.data?.error || err?.response?.data?.message || "Erro ao criar veículo. Tenta novamente.");
        }
        finally  { setFormLoading(false); }
    };

    // ── Handlers: editar veículo ─────────────────────────────────────────────
    const openEditModal = (v) => {
        setEditVehicle(v);
        setEditForm({
            location:           v.location,
            pricePerDay:        v.pricePerDay ? String(v.pricePerDay) : "",
            seats:              v.seats,
            description:        v.description,
            category:           v.category,
            fuel:               v.fuel,
            year:               v.year,
            pickupSpots: v.pickupSpots || [],
            baseAddress: v.baseAddress || "",
            minRentalDays:      v.minRentalDays ? String(v.minRentalDays) : "",
            childSeatAvailable: v.childSeatAvailable || false,
            childSeatPrice:     v.childSeatPrice ? String(v.childSeatPrice) : "",
            deliveryAvailable:  v.deliveryAvailable || false,
            deliveryFee:        v.deliveryFee ? String(v.deliveryFee) : "",
            deliveryRadiusKm:   v.deliveryRadiusKm ? String(v.deliveryRadiusKm) : "",
        });
        setEditExistingUrls(v.imageUrls || []);
        setEditNewFiles([]);
        setEditNewPreviews([]);
        setEditError("");
    };

    const setEF = (key, val) => setEditForm(prev => ({ ...prev, [key]: val }));

    const handleEditImageChange = (e) => {
        const newFiles  = Array.from(e.target.files);
        if (newFiles.length === 0) return;
        const totalNow  = editExistingUrls.length + editNewFiles.length;
        const available = MAX_PHOTOS - totalNow;
        const toAdd     = newFiles.slice(0, available);
        setEditNewFiles(prev => [...prev, ...toAdd]);
        setEditNewPreviews(prev => [...prev, ...toAdd.map(f => URL.createObjectURL(f))]);
        e.target.value = "";
    };

    const handleEditVehicle = async (e) => {
        e.preventDefault();
        setEditError("");
        const year  = parseInt(editForm.year);
        const price = parseFloat(editForm.pricePerDay);
        const seats = parseInt(editForm.seats);
        const minD  = editForm.minRentalDays ? parseInt(editForm.minRentalDays) : null;
        const total = editExistingUrls.length + editNewFiles.length;

        if (year < 1990 || year > CURRENT_YEAR)       { setEditError(`Ano inválido (1990–${CURRENT_YEAR}).`); return; }
        if (isNaN(price) || price <= 0)               { setEditError("O preço tem de ser maior que zero."); return; }
        if (isNaN(seats) || seats < 1 || seats > 20) { setEditError("Lugares inválidos (1–20)."); return; }
        if (!editForm.category)                       { setEditError("Seleciona a categoria."); return; }
        if (!editForm.fuel)                           { setEditError("Seleciona o combustível."); return; }
        if (minD !== null && (isNaN(minD) || minD < 1)) { setEditError("Mínimo de dias inválido."); return; }
        if (total < MIN_PHOTOS)                       { setEditError(`O veículo precisa de pelo menos ${MIN_PHOTOS} fotos.`); return; }
        if (editForm.childSeatAvailable && (!editForm.childSeatPrice || parseFloat(editForm.childSeatPrice) <= 0)) {
            setEditError("Define o preço da cadeira de criança."); return;
        }
        if (editForm.deliveryAvailable && (!editForm.deliveryFee || parseFloat(editForm.deliveryFee) <= 0)) {
            setEditError("Define a taxa de entrega."); return;
        }
        if (editForm.deliveryAvailable && (!editForm.deliveryRadiusKm || parseInt(editForm.deliveryRadiusKm) < 1)) {
            setEditError("Define o raio de entrega em km."); return;
        }

        setEditLoading(true);
        try {
            // Upload apenas das fotos novas
            const newUrls = [];
            for (const file of editNewFiles) {
                const fd = new FormData();
                fd.append("file", file);
                const res = await uploadVehicleImage(fd);
                newUrls.push(res.data.url);
            }
            const allImageUrls = [...editExistingUrls, ...newUrls];

            const res = await updateVehicle(editVehicle.id, {
                make:               editVehicle.make,
                model:              editVehicle.model,
                year,
                pricePerDay:        price,
                seats,
                location:           editForm.location,
                description:        editForm.description,
                category:           editForm.category,
                fuel:               editForm.fuel,
                minRentalDays:      minD,
                pickupSpots: editForm.pickupSpots || [],
                baseAddress: editForm.baseAddress || "",
                childSeatAvailable: editForm.childSeatAvailable,
                childSeatPrice:     editForm.childSeatAvailable ? parseFloat(editForm.childSeatPrice) : null,
                deliveryAvailable:  editForm.deliveryAvailable,
                deliveryFee:        editForm.deliveryAvailable ? parseFloat(editForm.deliveryFee) : null,
                deliveryRadiusKm:   editForm.deliveryAvailable ? parseInt(editForm.deliveryRadiusKm) : null,
                imageUrls:          allImageUrls,
            });
            setMyVehicles(prev => prev.map(v => v.id === editVehicle.id ? res.data : v));
            setEditVehicle(null);
        } catch (err) {
            console.error("EDIT ERROR:", err);
            setEditError(err?.response?.data?.error || err?.message || "Erro ao atualizar. Tenta novamente.");
        }        finally  { setEditLoading(false); }
    };

    // ── Handlers: reservas ───────────────────────────────────────────────────
    const handleCancelBooking = async (id) => {
        if (!confirm("Cancelar esta reserva?")) return;
        await cancelBooking(id);
        setMyBookings(prev => prev.map(b => b.id === id ? { ...b, status: "CANCELLED" } : b));
    };

    const handleConfirmBooking = async (id) => {
        try {
            const res = await confirmBooking(id);
            setHostBookings(prev => prev.map(b => b.id === id ? res.data : b));
        } catch (err) { alert(err.response?.data?.message || "Erro ao confirmar."); }
    };

    const handleRejectBooking = async (id) => {
        if (!confirm("Rejeitar esta reserva?")) return;
        await cancelBooking(id);
        setHostBookings(prev => prev.map(b => b.id === id ? { ...b, status: "CANCELLED" } : b));
    };

    const handleDeleteVehicle = async (id) => {
        if (!confirm("Eliminar este veículo?")) return;
        await deleteVehicle(id);
        setMyVehicles(prev => prev.filter(v => v.id !== id));
    };

    // ── Handlers: reviews ────────────────────────────────────────────────────
    const openReviewModal = (booking) => {
        setReviewModal({ bookingId: booking.id, vehicleName: `${booking.vehicleMake} ${booking.vehicleModel}` });
        setReviewForm({ rating: 5, comment: "" });
        setReviewError("");
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        setReviewLoading(true);
        try {
            await createReview({ bookingId: reviewModal.bookingId, ...reviewForm });
            setReviewedIds(prev => new Set([...prev, reviewModal.bookingId]));
            setReviewModal(null);
        } catch (err) { setReviewError(err.response?.data?.message || "Erro ao submeter."); }
        finally { setReviewLoading(false); }
    };

    if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-bold">Dashboard</h1>
                {user && <p className="text-gray-500 text-sm mt-1">Bem-vindo, {user.name}</p>}
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-6 gap-1 flex-wrap">
                {[
                    { key:"bookings", label:`As minhas reservas (${myBookings.length})` },
                    { key:"vehicles", label:`Os meus carros (${myVehicles.length})` },
                    { key:"incoming", label:`Reservas recebidas (${hostBookings.length})` }
                ].map(t => (
                    <button key={t.key} onClick={() => setTab(t.key)}
                            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                                tab === t.key ? "border-primary-600 text-primary-600" : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}>{t.label}</button>
                ))}
            </div>

            {/* ── As minhas reservas ── */}
            {tab === "bookings" && (
                <div className="space-y-4">
                    {myBookings.length === 0
                        ? <p className="text-gray-500 text-center py-12">Ainda não fizeste nenhuma reserva.</p>
                        : myBookings.map(b => (
                            <div key={b.id} className="card p-4 flex justify-between items-center">
                                <div>
                                    <p className="font-semibold">{b.vehicleMake} {b.vehicleModel}</p>
                                    <p className="text-sm text-gray-500">
                                        {b.startDate} {b.startTime ? b.startTime.slice(0,5) : ""} → {b.endDate} {b.endTime ? b.endTime.slice(0,5) : ""} · <strong>€{b.totalPrice}</strong>
                                    </p>
                                </div>
                                <div className="flex items-center gap-3 flex-wrap justify-end">
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_STYLES[b.status] || "bg-gray-100 text-gray-600"}`}>
                                        {STATUS_LABEL[b.status] || b.status}
                                    </span>
                                    {(b.status === "PENDING" || b.status === "CONFIRMED") && (
                                        <button onClick={() => handleCancelBooking(b.id)} className="text-xs text-red-600 hover:underline">Cancelar</button>
                                    )}
                                    {b.status === "COMPLETED" && !reviewedIds.has(b.id) && (
                                        <button onClick={() => openReviewModal(b)} className="text-xs text-primary-600 hover:underline font-medium">⭐ Avaliar</button>
                                    )}
                                    {b.status === "COMPLETED" && reviewedIds.has(b.id) && (
                                        <span className="text-xs text-gray-400">Avaliado ✓</span>
                                    )}
                                </div>
                            </div>
                        ))
                    }
                </div>
            )}

            {/* ── Os meus carros ── */}
            {tab === "vehicles" && (
                <div>
                    <button onClick={() => { setShowForm(!showForm); if (showForm) resetForm(); }} className="btn-primary mb-6">
                        {showForm ? "✕ Cancelar" : "+ Adicionar carro"}
                    </button>

                    {showForm && (
                        <form onSubmit={handleAddVehicle} className="card p-6 mb-6">
                            <h2 className="font-semibold text-lg mb-4">Novo veículo</h2>
                            <div className="grid grid-cols-2 gap-4">

                                {/* Marca */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Marca *</label>
                                    <select className="input" required value={form.make} onChange={e => handleBrandChange(e.target.value)}>
                                        <option value="">Seleciona a marca</option>
                                        {BRANDS_LIST.map(b => <option key={b} value={b}>{b}</option>)}
                                    </select>
                                </div>

                                {/* Modelo */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Modelo *</label>
                                    <select className="input" required value={form.model} disabled={!form.make}
                                            onChange={e => setF("model", e.target.value)}>
                                        <option value="">Seleciona o modelo</option>
                                        {availableModels.map(m => <option key={m} value={m}>{m}</option>)}
                                    </select>
                                </div>

                                {/* Ano */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Ano *</label>
                                    <input className="input" type="number" required min={1990} max={CURRENT_YEAR}
                                           placeholder={String(CURRENT_YEAR)} value={form.year}
                                           onKeyDown={blockInvalidNum} onInput={sanitizePositiveInt}
                                           onChange={e => setF("year", e.target.value)} />
                                </div>

                                {/* Preço/dia */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Preço/dia (€) *</label>
                                    <input className="input" type="text" inputMode="decimal" placeholder="ex: 49.99"
                                           value={form.pricePerDay}
                                           onChange={e => setF("pricePerDay", sanitizePrice(e.target.value))} />
                                </div>

                                {/* Lugares */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Lugares *</label>
                                    <input className="input" type="number" required min={1} max={20} placeholder="ex: 5"
                                           value={form.seats} onKeyDown={blockInvalidNum} onInput={sanitizePositiveInt}
                                           onChange={e => setF("seats", e.target.value)} />
                                </div>

                                {/* Mínimo de dias */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">
                                        Mín. dias de aluguer <span className="text-gray-400">(opcional)</span>
                                    </label>
                                    <input className="input" type="number" min={1} placeholder="ex: 2"
                                           value={form.minRentalDays} onKeyDown={blockInvalidNum} onInput={sanitizePositiveInt}
                                           onChange={e => setF("minRentalDays", e.target.value)} />
                                </div>

                                {/* Localização */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Localização *</label>
                                    <select className="input" required value={form.location} onChange={e => setF("location", e.target.value)}>
                                        <option value="">Seleciona a cidade</option>
                                        {locationCities.map(l => <option key={l} value={l}>{l}</option>)}
                                    </select>
                                </div>

                                {/* Categoria */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Categoria *</label>
                                    <select className="input" required value={form.category} onChange={e => setF("category", e.target.value)}>
                                        <option value="">Seleciona a categoria</option>
                                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>

                                {/* Combustível */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Combustível *</label>
                                    <select className="input" required value={form.fuel} onChange={e => setF("fuel", e.target.value)}>
                                        <option value="">Seleciona o combustível</option>
                                        {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
                                    </select>
                                </div>

                                {/* Descrição */}
                                <div className="col-span-2">
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Descrição</label>
                                    <textarea className="input" rows={3} placeholder="Descreve o veículo, características, regras..."
                                              value={form.description} onChange={e => setF("description", e.target.value)} />
                                </div>

                                {/* Extras */}
                                <ExtrasSection
                                    formData={form}
                                    onChange={(key, val) => setF(key, val)}
                                />
                                <PickupSpotsSection
                                    formData={form}
                                    onChange={(key, val) => setF(key, val)}
                                />

                                {/* Fotos */}
                                <PhotoGrid
                                    existingUrls={[]}
                                    onRemoveExisting={() => {}}
                                    newPreviews={imagePreviews}
                                    onRemoveNew={removeImage}
                                    onAdd={handleImageChange}
                                    fileInputRef={fileInputRef}
                                    totalCount={imageFiles.length}
                                />

                                {formError && <p className="col-span-2 text-red-600 text-sm bg-red-50 px-3 py-2 rounded">{formError}</p>}

                                <div className="col-span-2 flex justify-end gap-2">
                                    <button type="button" onClick={resetForm} className="btn-secondary">Cancelar</button>
                                    <button type="submit" className="btn-primary" disabled={formLoading}>
                                        {formLoading ? "A guardar..." : "Guardar veículo"}
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}

                    {/* Lista de veículos */}
                    <div className="space-y-4">
                        {myVehicles.length === 0
                            ? <p className="text-gray-500 text-center py-12">Ainda não listaste nenhum carro.</p>
                            : myVehicles.map(v => (
                                <div key={v.id} className="card p-4 flex justify-between items-center">
                                    <div className="flex items-center gap-4 flex-1 min-w-0 cursor-pointer" onClick={() => openEditModal(v)}>
                                        {v.imageUrls?.[0]
                                            ? <img src={v.imageUrls[0]} alt={`${v.make} ${v.model}`} className="w-16 h-12 object-cover rounded flex-shrink-0" />
                                            : <div className="w-16 h-12 bg-gray-100 rounded flex items-center justify-center text-2xl flex-shrink-0">🚗</div>
                                        }
                                        <div className="min-w-0">
                                            <p className="font-semibold">{v.make} {v.model} ({v.year})</p>
                                            <p className="text-sm text-gray-500 truncate">
                                                📍 {v.location} · €{v.pricePerDay}/dia
                                                {v.minRentalDays ? ` · mín. ${v.minRentalDays} dia${v.minRentalDays > 1 ? "s" : ""}` : ""}
                                                {v.childSeatAvailable ? " · 🪑 Cadeira" : ""}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3 flex-shrink-0 ml-4">
                                        <button onClick={() => openEditModal(v)} className="text-xs text-primary-600 hover:underline">Editar</button>
                                        <button onClick={() => handleDeleteVehicle(v.id)} className="text-xs text-red-600 hover:underline">Eliminar</button>
                                    </div>
                                </div>
                            ))
                        }
                    </div>
                </div>
            )}

            {/* ── Reservas recebidas ── */}
            {tab === "incoming" && (
                <div className="space-y-4">
                    {hostBookings.length === 0
                        ? <p className="text-gray-500 text-center py-12">Ainda não tens reservas nos teus carros.</p>
                        : hostBookings.map(b => (
                            <div key={b.id} className="card p-4 flex justify-between items-center">
                                <div>
                                    <p className="font-semibold">{b.vehicleMake} {b.vehicleModel}</p>
                                    <p className="text-sm text-gray-500">
                                        🧑 {b.renterName} · {b.startDate} {b.startTime ? b.startTime.slice(0,5) : ""} → {b.endDate} {b.endTime ? b.endTime.slice(0,5) : ""} · <strong>€{b.totalPrice}</strong>
                                        {b.extraCharge && Number(b.extraCharge) > 0 && (
                                            <span className="text-xs text-red-600 ml-2">(+ €{b.extraCharge} extra uso)</span>
                                        )}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3 flex-wrap justify-end">
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_STYLES[b.status] || "bg-gray-100 text-gray-600"}`}>
                                        {STATUS_LABEL[b.status] || b.status}
                                    </span>
                                    {b.status === "PENDING" && (
                                        <button onClick={() => handleRejectBooking(b.id)} className="text-xs text-red-600 hover:underline">✕ Cancelar</button>
                                    )}
                                    {b.status === "CONFIRMED" && (
                                        <button onClick={() => handleCloseBooking(b.id)} className="text-xs text-primary-600 hover:underline font-medium">
                                            Fechar viagem
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    }
                </div>
            )}

            {/* ── Modal de Edição ── */}
            {editVehicle && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl my-4">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-bold">Editar veículo</h2>
                            <button onClick={() => setEditVehicle(null)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">{editVehicle.make} {editVehicle.model} ({editVehicle.year})</p>

                        <form onSubmit={handleEditVehicle} className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">

                                {/* Ano */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Ano *</label>
                                    <input className="input" type="number" required min={1990} max={CURRENT_YEAR}
                                           value={editForm.year} onKeyDown={blockInvalidNum} onInput={sanitizePositiveInt}
                                           onChange={e => setEF("year", e.target.value)} />
                                </div>

                                {/* Preço/dia */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Preço/dia (€) *</label>
                                    <input className="input" type="text" inputMode="decimal" placeholder="ex: 49.99"
                                           value={editForm.pricePerDay}
                                           onChange={e => setEF("pricePerDay", sanitizePrice(e.target.value))} />
                                </div>

                                {/* Lugares */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Lugares *</label>
                                    <input className="input" type="number" required min={1} max={20}
                                           value={editForm.seats} onKeyDown={blockInvalidNum} onInput={sanitizePositiveInt}
                                           onChange={e => setEF("seats", e.target.value)} />
                                </div>

                                {/* Mínimo de dias */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">
                                        Mín. dias <span className="text-gray-400">(opcional)</span>
                                    </label>
                                    <input className="input" type="number" min={1} placeholder="ex: 2"
                                           value={editForm.minRentalDays} onKeyDown={blockInvalidNum} onInput={sanitizePositiveInt}
                                           onChange={e => setEF("minRentalDays", e.target.value)} />
                                </div>

                                {/* Localização */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Localização *</label>
                                    <select className="input" required value={editForm.location} onChange={e => setEF("location", e.target.value)}>
                                        <option value="">Seleciona a cidade</option>
                                        {locationCities.map(l => <option key={l} value={l}>{l}</option>)}
                                    </select>
                                </div>

                                {/* Categoria */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Categoria *</label>
                                    <select className="input" required value={editForm.category} onChange={e => setEF("category", e.target.value)}>
                                        <option value="">Seleciona</option>
                                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>

                                {/* Combustível */}
                                <div className="col-span-2">
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Combustível *</label>
                                    <select className="input" required value={editForm.fuel} onChange={e => setEF("fuel", e.target.value)}>
                                        <option value="">Seleciona</option>
                                        {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Descrição */}
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Descrição</label>
                                <textarea className="input" rows={3}
                                          value={editForm.description}
                                          onChange={e => setEF("description", e.target.value)} />
                            </div>

                            {/* Extras */}
                            <div className="grid grid-cols-2">
                                <ExtrasSection formData={editForm} onChange={(key, val) => setEF(key, val)} />
                            </div>
                            <PickupSpotsSection formData={editForm} onChange={(key, val) => setEF(key, val)} />

                            {/* Fotos */}
                            <div className="grid grid-cols-2">
                                <PhotoGrid
                                    existingUrls={editExistingUrls}
                                    onRemoveExisting={i => setEditExistingUrls(prev => prev.filter((_, idx) => idx !== i))}
                                    newPreviews={editNewPreviews}
                                    onRemoveNew={i => {
                                        setEditNewFiles(prev => prev.filter((_, idx) => idx !== i));
                                        setEditNewPreviews(prev => prev.filter((_, idx) => idx !== i));
                                    }}
                                    onAdd={handleEditImageChange}
                                    fileInputRef={editFileInputRef}
                                    totalCount={editExistingUrls.length + editNewFiles.length}
                                />
                            </div>

                            {editError && <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded">{editError}</p>}

                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setEditVehicle(null)} className="btn-secondary">Cancelar</button>
                                <button type="submit" className="btn-primary" disabled={editLoading}>
                                    {editLoading ? "A guardar..." : "Guardar alterações"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── Modal de Review ── */}
            {reviewModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
                        <h2 className="text-lg font-bold mb-1">Avaliar viagem</h2>
                        <p className="text-sm text-gray-500 mb-4">{reviewModal.vehicleName}</p>
                        <form onSubmit={handleSubmitReview} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Classificação</label>
                                <div className="flex gap-2">
                                    {[1,2,3,4,5].map(n => (
                                        <button key={n} type="button"
                                                onClick={() => setReviewForm(prev => ({ ...prev, rating: n }))}
                                                className={`text-2xl transition-transform hover:scale-110 ${n <= reviewForm.rating ? "opacity-100" : "opacity-30"}`}>⭐</button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Comentário</label>
                                <textarea className="input" rows={3} placeholder="Descreve a tua experiência..."
                                          value={reviewForm.comment}
                                          onChange={e => setReviewForm(prev => ({ ...prev, comment: e.target.value }))} />
                            </div>
                            {reviewError && <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded">{reviewError}</p>}
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setReviewModal(null)} className="btn-secondary">Cancelar</button>
                                <button type="submit" className="btn-primary" disabled={reviewLoading}>
                                    {reviewLoading ? "A enviar..." : "Submeter avaliação"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
