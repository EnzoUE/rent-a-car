import { Link } from "react-router-dom";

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

export default function VehicleCard({ vehicle }) {
    const category = CAT_LABEL[vehicle.category] || vehicle.category;
    const fuel = FUEL_LABEL[vehicle.fuel] || vehicle.fuel;

    return (
        <article className="group card p-0 overflow-hidden flex flex-col">
            {/* Imagem */}
            <div className="relative bg-gray-100 overflow-hidden aspect-[4/3]">
                {vehicle.imageUrls?.length ? (
                    <img
                        src={vehicle.imageUrls[0]}
                        alt={`${vehicle.make} ${vehicle.model}`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-gray-300">
                        <svg
                            width="40"
                            height="40"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            aria-hidden="true"
                        >
                            <path d="M5 17H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1l2-3h10l2 3h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2" />
                            <circle cx="7" cy="17" r="2" />
                            <circle cx="17" cy="17" r="2" />
                            <path d="M9 17h6" />
                        </svg>
                        <span className="text-xs text-gray-400">Sem imagem</span>
                    </div>
                )}

                {/* Badge categoria */}
                {category && (
                    <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-gray-700 shadow-sm backdrop-blur">
            {category}
          </span>
                )}
            </div>

            {/* Conteúdo */}
            <div className="p-5 flex flex-col flex-1">
                {/* Nome + ano */}
                <div className="mb-3">
                    <h3 className="text-base font-semibold text-gray-900 leading-snug">
                        {vehicle.make} {vehicle.model}
                    </h3>
                    {vehicle.year && (
                        <p className="mt-0.5 text-sm text-gray-400">{vehicle.year}</p>
                    )}
                </div>

                {/* Meta */}
                <dl className="flex flex-wrap gap-x-4 gap-y-2 mb-4 text-sm text-gray-500">
                    {vehicle.location && (
                        <div className="flex items-center gap-1.5">
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                aria-hidden="true"
                            >
                                <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" />
                                <circle cx="12" cy="10" r="3" />
                            </svg>
                            <dd>{vehicle.location}</dd>
                        </div>
                    )}

                    {vehicle.seats && (
                        <div className="flex items-center gap-1.5">
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                aria-hidden="true"
                            >
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                <circle cx="9" cy="7" r="4" />
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                            <dd>{vehicle.seats} lugares</dd>
                        </div>
                    )}

                    {fuel && (
                        <div className="flex items-center gap-1.5">
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                aria-hidden="true"
                            >
                                <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
                            </svg>
                            <dd>{fuel}</dd>
                        </div>
                    )}
                </dl>

                {/* Preço + CTA */}
                <div className="mt-auto flex items-center justify-between pt-4 border-t border-black/5">
                    <div>
            <span className="text-2xl font-semibold text-gray-900 tracking-tight">
              €{vehicle.pricePerDay}
            </span>
                        <span className="text-sm text-gray-400 ml-1">/dia</span>
                    </div>

                    <Link
                        to={`/vehicles/${vehicle.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-800 active:scale-[0.97]"
                    >
                        Ver detalhes
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            aria-hidden="true"
                        >
                            <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>
            </div>
        </article>
    );
}