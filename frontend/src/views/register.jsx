import { useState } from "react";
import api from "../api";

export default function Register() {
    const [errors, setErrors] = useState({});
    const [success, setSuccess] = useState(false);

    function handleRegister(formEvent) {
        formEvent.preventDefault();
        const form = formEvent.currentTarget;
        const formdata = new FormData(form);
        api("/users", "POST", {
            email: formdata.get('email'),
            password: formdata.get('password'),
            firstname: formdata.get('firstname'),
            lastname: formdata.get('lastname')
        })
            .then(() => {
                setErrors({});
                setSuccess(true);
                form.reset();
            })
            .catch(error => {
                setSuccess(false);
                setErrors(error.data || { erreur: ["Inscription impossible, réessayez plus tard"] });
            });
    }

    return <form onSubmit={handleRegister}>
        <h2>Inscription</h2>
        <input name="email" placeholder="Email" />
        <input name="password" type="password" placeholder="Mot de passe" />
        <input name="firstname" placeholder="Prénom" />
        <input name="lastname" placeholder="Nom" />
        <input type="submit" value="S'inscrire" />
        {success && <p className="success">Compte créé, vous pouvez vous connecter.</p>}
        {Object.entries(errors).map(([key, messages]) => <p key={key} className="error">
            {messages.join(", ")}
        </p>)}
    </form>
}
