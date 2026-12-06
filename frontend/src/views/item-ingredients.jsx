import { useEffect, useState } from "react";
import api from "../api";
import CrudTable from "../components/crud-table";
import MyButton from "../components/button";

const DEFAULT_ITEM = {
    id: "",
    quantity: ""
};

export default function ItemIngredientsView({ user, resource, item, onBack }) {
    const [ingredients, setIngredients] = useState();
    const [catalog, setCatalog] = useState([]);

    const basePath = "/" + resource + "/" + item.id + "/ingredients";
    const isOwnerOrAdmin = user.role === "ADMIN" || item.userId === user.id;

    useEffect(() => {
        api(basePath).then(data => setIngredients(data));
        api("/ingredients").then(data => setCatalog(data));
    }, [basePath]);

    const columns = [
        {
            key: "id",
            label: "Ingrédient",
            type: "select",
            options: catalog.map(ingredient => ({ value: ingredient.id, label: ingredient.name }))
        },
        { key: "quantity", label: "Quantité", placeholder: "ex : 200 g" }
    ];

    function handleAdd(newItem) {
        return api(basePath, "POST", { ingredientId: newItem.id, quantity: newItem.quantity })
            .then(data => setIngredients((oldIngredients) => [...oldIngredients, data]));
    }

    function handleDelete(ingredient) {
        return api(basePath + "/" + ingredient.id, "DELETE")
            .then(() => setIngredients((oldIngredients) => oldIngredients.filter(old => old.id !== ingredient.id)));
    }

    if (ingredients === undefined) return <p>Chargement...</p>;
    if (!isOwnerOrAdmin) return <>
        <MyButton content="← Retour" handleClick={onBack} />
        <h2>Ingrédients de « {item.title || item.name} »</h2>
        {ingredients.length === 0 && <p>Aucun ingrédient</p>}
        <ul className="plain-list">
            {ingredients.map(ingredient => <li key={ingredient.id}>
                {ingredient.quantity && <span className="quantity">{ingredient.quantity}</span>}
                {ingredient.name}
            </li>)}
        </ul>
    </>

    return <>
        <MyButton content="← Retour" handleClick={onBack} />
        <h2>Ingrédients de « {item.title || item.name} »</h2>
        <CrudTable
            columns={columns}
            items={ingredients}
            defaultItem={DEFAULT_ITEM}
            onAdd={isOwnerOrAdmin ? handleAdd : undefined}
            onDelete={isOwnerOrAdmin ? handleDelete : undefined}
        />
    </>
}
