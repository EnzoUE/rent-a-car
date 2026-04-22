import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getVehicle, checkDelivery } from "../../api/vehicles";
import { createBooking } from "../../api/bookings";
import { createCheckoutSession } from "../../api/payments";
import { getVehicleReviews, getAverageRating } from "../../api/reviews";
import { useAuth } from "../../context/AuthContext";
import Spinner from "../../components/ui/Spinner";

const TIME_SLOTS = Array.from({ length: 48 }, (_, i) => {
    const h = Math.floor(i / 2).toString().padStart(2, "0");
    const m = i % 2 === 0 ? "00" : "30";
    return `${h}:${m}`;
});

const FUEL_LABEL = {
    GASOLINE: "Gasolina",
    DIESEL: "Diesel",
    ELECTRIC: "Elétrico",
    HYBRID: "Híbrido",
};

const CAT_LABEL = {
    SEDAN: "Sedan",
    SUV: "SUV",
    HATCHBACK: "Hatchback",
    COUPE: "Coupé",
    TRUCK: "Pick-up",
    VAN: "Van",
    ELECTRIC: "Elétrico",
    LUXURY: "Luxo",
};

export default function VehicleDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [vehicle, setVehicle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [reviews, setReviews] = useState([]);
    const [avgRating, setAvgRating] = useState(null);
    const [activeImg, setActiveImg] = useState(0);
    const [lightbox, setLightbox] = useState(false);

    const [booking, setBooking] = useState({
        startDate: "",
        endDate: "",
        startTime: "10:00",
        endTime: "10:00",
        deliveryAddress: "",
    });

    const [pickupType, setPickupType] = useState("BASE");
    const [selectedSpot, setSelectedSpot] = useState(null);
    const [deliveryCheck, setDeliveryCheck] = useState(null);
    const [deliveryChecking, setDeliveryChecking] = useState(false);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        Promise.all([getVehicle(id), getVehicleReviews(id), getAverageRating(id)])
            .then(([vRes, rRes, aRes]) => {
                setVehicle(vRes.data);
                setReviews(rRes.data);
                setAvgRating(aRes.data);
            })
            .catch(() => setError("Carro não encontrado"))
            .finally(() => setLoading(false));
    }, [id]);

    useEffect(() => {
        const handler = (e) => {
            if (e.key === "Escape") setLightbox(false);
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, []);

    const handleDeliveryBlur = useCallback(async () => {
        const addr = booking.deliveryAddress.trim();
        if (!addr || !vehicle) return;
        setDeliveryChecking(true);
        setDeliveryCheck(null);
        try {
            const res = await checkDelivery(vehicle.id, addr);
            setDeliveryCheck(res.data);
        } catch {
            setDeliveryCheck({ available: false, message: "Erro ao verificar morada." });
        } finally {
            setDeliveryChecking(false);
        }
    }, [booking.deliveryAddress, vehicle]);

    const calcTrip = () => {
        if (!booking.startDate || !booking.endDate) return null;

        const start = new Date(`${booking.startDate}T${booking.startTime}`);
        const end = new Date(`${booking.endDate}T${booking.endTime}`);
        const totalMinutes = (end - start) / (1000 * 60);

        if (totalMinutes <= 0) return null;

        const fullDays = Math.floor(totalMinutes / (24 * 60));
        const remainingMinutes = totalMinutes % (24 * 60);

        let extraFraction = 0;
        if (remainingMinutes > 120) extraFraction = 1.0;
        else if (remainingMinutes > 30) extraFraction = 0.5;

        const effectiveDays = fullDays + extraFraction;

        let extraFee = 0;
        if (pickupType === "SPOT" && selectedSpot?.fee) extraFee = Number(selectedSpot.fee);
        if (pickupType === "DELIVERY" && deliveryCheck?.available && deliveryCheck?.fee) extraFee = Number(deliveryCheck.fee);

        const cost = vehicle.pricePerDay * effectiveDays + extraFee;
        return { effectiveDays, extraFee, cost };
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate("/login");
            return;
        }

        setError("");

        const trip = calcTrip();
        const days = trip?.effectiveDays ?? 0;

        if (vehicle.minRentalDays && days < vehicle.minRentalDays) {
            setError(`Este veículo requer um mínimo de ${vehicle.minRentalDays} dia${vehicle.minRentalDays !== 1 ? "s" : ""}.`);
            return;
        }

        if (pickupType === "SPOT" && !selectedSpot) {
            setError("Seleciona um local de recolha.");
            return;
        }

        if (pickupType === "DELIVERY") {
            if (!booking.deliveryAddress.trim()) {
                setError("Indica a morada de entrega.");
                return;
            }
            if (!deliveryCheck?.available) {
                setError(deliveryCheck?.message || "Verifica a morada de entrega antes de reservar.");
                return;
            }
        }

        setBookingLoading(true);

        try {
            const bookingRes = await createBooking({
                vehicleId: vehicle.id,
                startDate: booking.startDate,
                endDate: booking.endDate,
                startTime: booking.startTime,
                endTime: booking.endTime,
                pickupType,
                pickupSpotId: pickupType === "SPOT" ? selectedSpot?.id : null,
                deliveryAddress: pickupType === "DELIVERY" ? booking.deliveryAddress : null,
            });

            const checkoutRes = await createCheckoutSession(bookingRes.data.id);
            window.location.href = checkoutRes.data.checkoutUrl;
        } catch (err) {
            setError(err.response?.data?.message || "Erro ao criar reserva. Verifica as datas.");
        } finally {
            setBookingLoading(false);
        }
    };

    const prevImg = (e) => {
        e?.stopPropagation();
        setActiveImg((i) => (i - 1 + (vehicle.imageUrls?.length || 1)) % (vehicle.imageUrls?.length || 1));
    };

    const nextImg = (e) => {
        e?.stopPropagation();
        setActiveImg((i) => (i + 1) % (vehicle.imageUrls?.length || 1));
    };

    const selectPickupType = (type) => {
        setPickupType(type);
        setSelectedSpot(null);
        setDeliveryCheck(null);
        setBooking((b) => ({ ...b, deliveryAddress: "" }));
    };

    if (loading) {
        return (
            <div className="flex justify-center py-24">
                <Spinner size="lg" />
            </div>
        );
    }

    if (!vehicle) {
        return <div className="text-center py-24 text-gray-500">Carro não encontrado</div>;
    }

    const trip = calcTrip();
    const days = trip?.effectiveDays ?? 0;
    const cost = trip?.cost ?? null;
    const images = vehicle.imageUrls || [];
    const spots = vehicle.pickupSpots || [];
    const hasSpots = spots.length > 0;
    const hasDelivery = vehicle.deliveryAvailable;
    const hasOptions = hasSpots || hasDelivery;

    const bookingBlocked =
        bookingLoading ||
        days <= 0 ||
        (pickupType === "DELIVERY" && !deliveryCheck?.available) ||
        (pickupType === "SPOT" && !selectedSpot);

    return (
        <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.8fr] gap-8">
                {/* Coluna principal */}
                <div>
                    {/* Galeria */}
                    <div
                        className="bg-white rounded-3xl overflow-hidden mb-6"
                        style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 8px 30px rgba(0,0,0,0.05)" }}
                    >
                        <div className="relative group bg-gray-100">
                            {images.length > 0 ? (
                                <img
                                    src={images[activeImg]}
                                    alt={`${vehicle.make} ${vehicle.model}`}
                                    className="w-full h-[340px] sm:h-[420px] object-cover cursor-zoom-in"
                                    onClick={() => setLightbox(true)}
                                />
                            ) : (
                                <div className="w-full h-[340px] sm:h-[420px] flex items-center justify-center text-gray-300">
                                    <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                                        <path d="M5 17H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1l2-3h10l2 3h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2" />
                                        <circle cx="7" cy="17" r="2" />
                                        <circle cx="17" cy="17" r="2" />
                                        <path d="M9 17h6" />
                                    </svg>
                                </div>
                            )}

                            {images.length > 1 && (
                                <>
                                    <button
                                        onClick={prevImg}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all"
                                        style={{ background: "rgba(17,24,39,0.48)", backdropFilter: "blur(8px)" }}
                                    >
                                        ‹
                                    </button>
                                    <button
                                        onClick={nextImg}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all"
                                        style={{ background: "rgba(17,24,39,0.48)", backdropFilter: "blur(8px)" }}
                                    >
                                        ›
                                    </button>
                                    <div
                                        className="absolute bottom-4 right-4 text-white text-xs px-3 py-1 rounded-full"
                                        style={{ background: "rgba(17,24,39,0.55)", backdropFilter: "blur(8px)" }}
                                    >
                                        {activeImg + 1} / {images.length}
                                    </div>
                                </>
                            )}
                        </div>

                        {images.length > 1 && (
                            <div className="flex gap-2 p-4 overflow-x-auto bg-gray-50">
                                {images.map((src, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setActiveImg(i)}
                                        className={`flex-shrink-0 w-20 h-14 rounded-xl overflow-hidden transition-all ${
                                            i === activeImg ? "ring-2 ring-blue-600" : "opacity-80 hover:opacity-100"
                                        }`}
                                    >
                                        <img src={src} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Info */}
                    <div
                        className="bg-white rounded-3xl p-6 sm:p-8 mb-6"
                        style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 8px 30px rgba(0,0,0,0.05)" }}
                    >
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                            <div>
                                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-600">
                    {CAT_LABEL[vehicle.category] || vehicle.category}
                  </span>
                                    {avgRating !== null && reviews.length > 0 && (
                                        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-700">
                      ★ {Number(avgRating).toFixed(1)} · {reviews.length} avaliaç{reviews.length !== 1 ? "ões" : "ão"}
                    </span>
                                    )}
                                </div>

                                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">
                                    {vehicle.make} {vehicle.model}
                                </h1>

                                <p className="text-gray-500 mt-2">
                                    {vehicle.location} · {vehicle.year}
                                </p>
                            </div>

                            <div className="sm:text-right">
                                <div className="text-3xl font-bold tracking-tight text-gray-900">
                                    €{vehicle.pricePerDay}
                                </div>
                                <div className="text-sm text-gray-400">por dia</div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                            <div className="rounded-2xl bg-gray-50 p-4">
                                <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">Lugares</p>
                                <p className="text-sm font-semibold text-gray-900">{vehicle.seats} lugares</p>
                            </div>
                            <div className="rounded-2xl bg-gray-50 p-4">
                                <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">Combustível</p>
                                <p className="text-sm font-semibold text-gray-900">{FUEL_LABEL[vehicle.fuel] || vehicle.fuel}</p>
                            </div>
                            <div className="rounded-2xl bg-gray-50 p-4">
                                <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">Preço base</p>
                                <p className="text-sm font-semibold text-gray-900">€{vehicle.pricePerDay}/dia</p>
                            </div>
                        </div>

                        {vehicle.description && (
                            <div>
                                <h2 className="text-sm font-semibold text-gray-900 mb-2">Descrição</h2>
                                <p className="text-gray-600 leading-relaxed">{vehicle.description}</p>
                            </div>
                        )}
                    </div>

                    {/* Avaliações */}
                    <div
                        className="bg-white rounded-3xl p-6 sm:p-8"
                        style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 8px 30px rgba(0,0,0,0.05)" }}
                    >
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-xl font-bold text-gray-900">Avaliações</h2>
                            {reviews.length > 0 && (
                                <span className="text-sm text-gray-400">{reviews.length} total</span>
                            )}
                        </div>

                        {reviews.length === 0 ? (
                            <div className="text-center py-10">
                                <div className="w-14 h-14 rounded-2xl bg-gray-100 text-gray-300 mx-auto mb-3 flex items-center justify-center text-xl">
                                    ★
                                </div>
                                <p className="text-sm font-medium text-gray-700">Ainda não há avaliações</p>
                                <p className="text-sm text-gray-400 mt-1">Este veículo ainda não recebeu feedback.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {reviews.map((r) => (
                                    <div key={r.id} className="rounded-2xl border border-gray-100 p-4">
                                        <div className="flex items-start justify-between gap-3 mb-2">
                                            <div>
                                                <p className="font-medium text-sm text-gray-900">{r.reviewerName}</p>
                                                <p className="text-amber-500 text-sm leading-none mt-1">{"★".repeat(r.rating)}</p>
                                            </div>
                                            <p className="text-xs text-gray-400">{r.createdAt?.split("T")[0]}</p>
                                        </div>
                                        {r.comment && <p className="text-sm text-gray-600 leading-relaxed">{r.comment}</p>}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar */}
                <div>
                    <div
                        className="bg-white rounded-3xl p-6 sticky top-24"
                        style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 8px 30px rgba(0,0,0,0.05)" }}
                    >
                        <div className="mb-5">
                            <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">Reserva</p>
                            <h2 className="text-2xl font-bold tracking-tight text-gray-900">Reservar este carro</h2>
                        </div>

                        {error && (
                            <div className="mb-4 rounded-2xl bg-red-50 text-red-700 text-sm px-4 py-3">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleBooking} className="space-y-5">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">
                                        Data início
                                    </label>
                                    <input
                                        type="date"
                                        className="input"
                                        required
                                        min={new Date().toISOString().split("T")[0]}
                                        value={booking.startDate}
                                        onChange={(e) => setBooking({ ...booking, startDate: e.target.value, endDate: "" })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">
                                        Hora
                                    </label>
                                    <select
                                        className="input"
                                        value={booking.startTime}
                                        onChange={(e) => setBooking({ ...booking, startTime: e.target.value })}
                                    >
                                        {TIME_SLOTS.map((t) => (
                                            <option key={t} value={t}>{t}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">
                                        Data fim
                                    </label>
                                    <input
                                        type="date"
                                        className="input"
                                        required
                                        min={booking.startDate || new Date().toISOString().split("T")[0]}
                                        value={booking.endDate}
                                        onChange={(e) => setBooking({ ...booking, endDate: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">
                                        Hora
                                    </label>
                                    <select
                                        className="input"
                                        value={booking.endTime}
                                        onChange={(e) => setBooking({ ...booking, endTime: e.target.value })}
                                    >
                                        {TIME_SLOTS.map((t) => (
                                            <option key={t} value={t}>{t}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {vehicle.minRentalDays && (
                                <div className="rounded-2xl bg-amber-50 text-amber-700 text-sm px-4 py-3">
                                    Mínimo de {vehicle.minRentalDays} dia{vehicle.minRentalDays !== 1 ? "s" : ""}
                                </div>
                            )}

                            {hasOptions && (
                                <div className="space-y-3">
                                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                        Recolha e entrega
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => selectPickupType("BASE")}
                                        className={`w-full rounded-2xl border p-4 text-left transition-all ${
                                            pickupType === "BASE"
                                                ? "border-blue-600 bg-blue-50"
                                                : "border-gray-200 hover:border-gray-300"
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-sm font-semibold text-gray-900">Recolha na localização</p>
                                                <p className="text-xs text-gray-500 mt-1">{vehicle.location}</p>
                                                <p className="text-xs text-gray-400 mt-1">Morada exata partilhada após reserva</p>
                                            </div>
                                            {pickupType === "BASE" && <span className="text-blue-600 text-sm font-semibold">Selecionado</span>}
                                        </div>
                                    </button>

                                    {hasSpots && (
                                        <div className="space-y-2">
                                            {spots.map((spot) => (
                                                <button
                                                    key={spot.id}
                                                    type="button"
                                                    onClick={() => {
                                                        selectPickupType("SPOT");
                                                        setSelectedSpot(spot);
                                                    }}
                                                    className={`w-full rounded-2xl border p-4 text-left transition-all ${
                                                        pickupType === "SPOT" && selectedSpot?.id === spot.id
                                                            ? "border-blue-600 bg-blue-50"
                                                            : "border-gray-200 hover:border-gray-300"
                                                    }`}
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div>
                                                            <p className="text-sm font-semibold text-gray-900">{spot.name}</p>
                                                            <p className="text-xs text-gray-500 mt-1">{spot.address}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-xs font-medium text-gray-700">
                                                                {Number(spot.fee) > 0 ? `+€${Number(spot.fee).toFixed(2)}` : "Grátis"}
                                                            </p>
                                                            {pickupType === "SPOT" && selectedSpot?.id === spot.id && (
                                                                <p className="text-xs text-blue-600 mt-1">Selecionado</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {hasDelivery && (
                                        <div className="space-y-2">
                                            <button
                                                type="button"
                                                onClick={() => selectPickupType("DELIVERY")}
                                                className={`w-full rounded-2xl border p-4 text-left transition-all ${
                                                    pickupType === "DELIVERY"
                                                        ? "border-blue-600 bg-blue-50"
                                                        : "border-gray-200 hover:border-gray-300"
                                                }`}
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <p className="text-sm font-semibold text-gray-900">Entrega na tua morada</p>
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            Raio: {vehicle.deliveryRadiusKm} km · +€{Number(vehicle.deliveryFee).toFixed(2)}
                                                        </p>
                                                    </div>
                                                    {pickupType === "DELIVERY" && (
                                                        <span className="text-blue-600 text-sm font-semibold">Selecionado</span>
                                                    )}
                                                </div>
                                            </button>

                                            {pickupType === "DELIVERY" && (
                                                <div className="space-y-2">
                                                    <input
                                                        className="input"
                                                        type="text"
                                                        placeholder="Rua, número, cidade"
                                                        value={booking.deliveryAddress}
                                                        onChange={(e) => {
                                                            setBooking((b) => ({ ...b, deliveryAddress: e.target.value }));
                                                            setDeliveryCheck(null);
                                                        }}
                                                        onBlur={handleDeliveryBlur}
                                                    />

                                                    {deliveryChecking && (
                                                        <p className="text-xs text-gray-400">A verificar morada...</p>
                                                    )}

                                                    {deliveryCheck && (
                                                        <div
                                                            className={`text-xs px-3 py-2 rounded-xl ${
                                                                deliveryCheck.available ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                                                            }`}
                                                        >
                                                            {deliveryCheck.message}
                                                        </div>
                                                    )}

                                                    {!deliveryCheck && !deliveryChecking && booking.deliveryAddress && (
                                                        <p className="text-xs text-gray-400">Sai do campo para validar a morada</p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {cost !== null && (
                                <div className={`rounded-2xl p-4 space-y-2 ${vehicle.minRentalDays && days < vehicle.minRentalDays ? "bg-red-50" : "bg-gray-50"}`}>
                                    <div className="flex justify-between text-sm text-gray-500">
                                        <span>€{vehicle.pricePerDay} × {trip.effectiveDays} dia{trip.effectiveDays !== 1 ? "s" : ""}</span>
                                        <span>€{(vehicle.pricePerDay * trip.effectiveDays).toFixed(2)}</span>
                                    </div>

                                    {trip.extraFee > 0 && (
                                        <div className="flex justify-between text-sm text-gray-500">
                                            <span>{pickupType === "DELIVERY" ? "Entrega" : "Taxa de recolha"}</span>
                                            <span>€{trip.extraFee.toFixed(2)}</span>
                                        </div>
                                    )}

                                    <div className="flex justify-between pt-2 mt-2 border-t border-gray-200">
                                        <span className="font-medium text-gray-700">Total</span>
                                        <span className="font-bold text-gray-900">€{cost.toFixed(2)}</span>
                                    </div>

                                    {vehicle.minRentalDays && days < vehicle.minRentalDays && (
                                        <p className="text-xs text-red-600">
                                            Mínimo de {vehicle.minRentalDays} dias não atingido
                                        </p>
                                    )}
                                </div>
                            )}

                            <button type="submit" className="btn-primary w-full" disabled={bookingBlocked}>
                                {bookingLoading ? "A processar..." : user ? "Reservar e pagar" : "Entrar para reservar"}
                            </button>
                        </form>

                        <p className="text-xs text-gray-400 text-center mt-4">Pagamento seguro via Stripe</p>
                    </div>
                </div>
            </div>

            {lightbox && images.length > 0 && (
                <div
                    className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
                    onClick={() => setLightbox(false)}
                >
                    <button
                        onClick={() => setLightbox(false)}
                        className="absolute top-4 right-4 text-white text-3xl hover:text-gray-300"
                    >
                        ✕
                    </button>
                    <button
                        onClick={prevImg}
                        className="absolute left-4 text-white text-5xl hover:text-gray-300 select-none"
                    >
                        ‹
                    </button>
                    <img
                        src={images[activeImg]}
                        alt=""
                        className="max-h-[85vh] max-w-[90vw] object-contain rounded-xl"
                        onClick={(e) => e.stopPropagation()}
                    />
                    <button
                        onClick={nextImg}
                        className="absolute right-4 text-white text-5xl hover:text-gray-300 select-none"
                    >
                        ›
                    </button>
                    <div className="absolute bottom-4 text-white text-sm opacity-70">
                        {activeImg + 1} / {images.length}
                    </div>
                </div>
            )}
        </div>
    );
}