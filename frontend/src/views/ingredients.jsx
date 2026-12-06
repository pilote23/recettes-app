import { useEffect, useState } from "react";
import api from "../api";
import CrudTable from "../components/crud-table";

const DEFAULT_ITEM = {
    name: ""
};

const COLUMNS = [
    { key: "id", label: "ID", editable: false },
    { key: "name", label: "Nom" }
];

export default function IngredientsView({ user }) {
    const [ingredients, setIngredients] = useState();
    const isAdmin = user.role === "ADMIN";

    useEffect(() => {
        api("/ingredients?sort=name").then(data => setIngredients(data));
    }, []);

    function handleAdd(item) {
        return api("/ingredients", "POST", item)
            .then(data => setIngredients((oldIngredients) => [...oldIngredients, data]));
    }

    function handleSave(item) {
        return api("/ingredients/" + item.id, "PATCH", item)
            .then(data => setIngredients((oldIngredients) =>
                oldIngredients.map(old => old.id === data.id ? data : old)
            ));
    }

    function handleDelete(item) {
        return api("/ingredients/" + item.id, "DELETE")
            .then(() => setIngredients((oldIngredients) => oldIngredients.filter(old => old.id !== item.id)));
    }

    if (ingredients === undefined) return <p>Chargement...</p>;

    if (!isAdmin) return <>
        <h2>Ingrédients</h2>
        {ingredients.length === 0 && <p>Aucun ingrédient</p>}
        <ul className="plain-list columns">
            {ingredients.map(ingredient => <li key={ingredient.id}>{ingredient.name}</li>)}
        </ul>
    </>

    return <>
        <h2>Ingrédients</h2>
        <CrudTable
            columns={COLUMNS}
            items={ingredients}
            defaultItem={DEFAULT_ITEM}
            onAdd={isAdmin ? handleAdd : undefined}
            onSave={isAdmin ? handleSave : undefined}
            onDelete={isAdmin ? handleDelete : undefined}
        />
    </>
}
