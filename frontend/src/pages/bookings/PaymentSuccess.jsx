import { useSearchParams, Link } from "react-router-dom";

export default function PaymentSuccess() {
    const [params] = useSearchParams();
    const bookingId = params.get("bookingId");

    return (
        <div className="text-center py-20">
            <div className="text-6xl mb-4">✅</div>
            <h1 className="text-3xl font-bold text-green-600 mb-2">Pagamento confirmado!</h1>
            <p className="text-gray-500 mb-6">A tua reserva #{bookingId} foi confirmada com sucesso.</p>
            <Link to="/dashboard" className="btn-primary">Ver as minhas reservas</Link>
        </div>
    );
}
