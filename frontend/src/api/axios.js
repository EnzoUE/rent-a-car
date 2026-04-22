import axios from "axios";

const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use(config => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(
    response => response,
    error => {
        const status = error.response?.status;
        const url    = error.config?.url || "";
        const isAuthRoute = url.includes("/auth/");

        // só faz logout se for 401 em rotas protegidas (não em rotas de auth)
        if (status === 401 && !isAuthRoute) {
            localStorage.removeItem("token");
            window.location.href = "/login";
        }

        // 403 e 400 deixam o componente tratar o erro — não fazem logout
        return Promise.reject(error);
    }
);

export default api;
