import { useSearchParams, Link } from "react-router-dom";

export default function PaymentCancel() {
    const [params] = useSearchParams();
    const bookingId = params.get("bookingId");

    return (
        <div className="text-center py-20">
            <div className="text-6xl mb-4">❌</div>
            <h1 className="text-3xl font-bold text-red-600 mb-2">Pagamento cancelado</h1>
            <p className="text-gray-500 mb-6">A reserva #{bookingId} não foi processada.</p>
            <Link to="/vehicles" className="btn-primary">Voltar aos carros</Link>
        </div>
    );
}
