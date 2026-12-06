import { useEffect, useState } from "react";
import api from "../api";
import CrudTable from "../components/crud-table";

const COLUMNS = [
    { key: "id", label: "ID" },
    { key: "email", label: "Email" },
    { key: "firstname", label: "Prénom" },
    { key: "lastname", label: "Nom" },
    { key: "role", label: "Rôle" }
];

export default function UsersView({ user }) {
    const [users, setUsers] = useState();

    useEffect(() => {
        api("/users").then(data => setUsers(data));
    }, []);

    function handleDelete(item) {
        return api("/users/" + item.id, "DELETE")
            .then(() => setUsers((oldUsers) => oldUsers.filter(old => old.id !== item.id)));
    }

    if (users === undefined) return <p>Chargement...</p>;

    return <>
        <h2>Utilisateurs</h2>
        <CrudTable
            columns={COLUMNS}
            items={users}
            onDelete={handleDelete}
            canDelete={(item) => item.id !== user.id}
        />
    </>
}
