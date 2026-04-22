import Navbar from "./Navbar";

export default function Layout({ children }) {
    return (
        <div className="min-h-screen flex flex-col bg-[#f6f8fb] text-slate-900">
            <Navbar />

            <main className="flex-1 w-full">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
                    {children}
                </div>
            </main>

            <footer
                className="mt-12"
                style={{
                    borderTop: "1px solid rgba(15,23,42,0.06)",
                    background: "rgba(255,255,255,0.72)",
                    backdropFilter: "blur(10px)",
                }}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="text-sm text-gray-500">
                        © 2026 RentACar. Todos os direitos reservados.
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-400">
                        <span>Portugal</span>
                        <span className="w-1 h-1 rounded-full bg-gray-300" />
                        <span>Pagamento seguro</span>
                        <span className="w-1 h-1 rounded-full bg-gray-300" />
                        <span>Suporte dedicado</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}