import { useState } from "react";
import api from "../api";

export default function Login({ onLogin }) {
    const [error, setError] = useState("");

    function handleLogin(formEvent) {
        formEvent.preventDefault();
        const formdata = new FormData(formEvent.currentTarget);
        api("/security/login", "POST", {
            email: formdata.get('email'),
            password: formdata.get('password')
        })
            .then(data => onLogin(data.token))
            .catch(() => setError("Email ou mot de passe incorrect"));
    }

    return <form onSubmit={handleLogin}>
        <h2>Connexion</h2>
        <input name="email" placeholder="Email" />
        <input name="password" type="password" placeholder="Mot de passe" />
        <input type="submit" value="Se connecter" />
        {error && <p className="error">{error}</p>}
    </form>
}
