const API_URL = "http://localhost:3000/api";

export default async function api(path, method = "GET", body) {
    const token = localStorage.getItem("token");
    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = "Bearer " + token;

    const response = await fetch(API_URL + path, {
        method,
        headers,
        body: body && JSON.stringify(body)
    });

    if (response.status === 204) return null;
    const data = await response.json().catch(() => null);
    if (!response.ok) {
        const error = new Error("HTTP " + response.status);
        error.status = response.status;
        error.data = data;
        throw error;
    }
    return data;
}
