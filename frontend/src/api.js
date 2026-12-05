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

    if (!response.ok) throw new Error("HTTP " + response.status);
    if (response.status === 204) return null;
    return response.json();
}
