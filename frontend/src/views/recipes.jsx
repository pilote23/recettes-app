import { useEffect, useState } from "react";
import api from "../api";
import CrudTable from "../components/crud-table";
import MyButton from "../components/button";

const DEFAULT_ITEM = {
    title: "",
    description: "",
    isPublic: false
};

const COLUMNS = [
    { key: "id", label: "ID", editable: false },
    { key: "title", label: "Titre" },
    { key: "description", label: "Description", type: "textarea" },
    { key: "isPublic", label: "Partagée", type: "checkbox" },
    { key: "userId", label: "Auteur (id)", editable: false }
];

export default function RecipesView({ user, onOpen }) {
    const [recipes, setRecipes] = useState();
    const columns = user.role === "ADMIN" ? COLUMNS : COLUMNS.filter(column => column.key !== "id" && column.key !== "userId");

    useEffect(() => {
        api("/recipes").then(data => setRecipes(data));
    }, []);

    // Seul l'auteur ou un admin peut modifier / supprimer
    function isOwnerOrAdmin(recipe) {
        return user.role === "ADMIN" || recipe.userId === user.id;
    }

    function handleAdd(item) {
        return api("/recipes", "POST", item)
            .then(data => setRecipes((oldRecipes) => [...oldRecipes, data]));
    }

    function handleSave(item) {
        return api("/recipes/" + item.id, "PATCH", item)
            .then(data => setRecipes((oldRecipes) =>
                oldRecipes.map(oldRecipe => oldRecipe.id === data.id ? data : oldRecipe)
            ));
    }

    function handleDelete(item) {
        return api("/recipes/" + item.id, "DELETE")
            .then(() => setRecipes((oldRecipes) => oldRecipes.filter(oldRecipe => oldRecipe.id !== item.id)));
    }

    if (recipes === undefined) return <p>Chargement...</p>;

    return <>
        <h2>Recettes</h2>
        <CrudTable
            columns={columns}
            items={recipes}
            defaultItem={DEFAULT_ITEM}
            onAdd={handleAdd}
            onSave={handleSave}
            onDelete={handleDelete}
            canEdit={isOwnerOrAdmin}
            canDelete={isOwnerOrAdmin}
            renderActions={(recipe) => <MyButton content="Ingrédients" handleClick={() => onOpen(recipe)} />}
        />
    </>
}
