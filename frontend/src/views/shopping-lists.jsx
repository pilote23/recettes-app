import { useEffect, useState } from "react";
import api from "../api";
import CrudTable from "../components/crud-table";
import MyButton from "../components/button";

const DEFAULT_ITEM = {
    name: "",
    isPublic: false
};

const COLUMNS = [
    { key: "id", label: "ID", editable: false },
    { key: "name", label: "Nom" },
    { key: "isPublic", label: "Partagée", type: "checkbox" },
    { key: "userId", label: "Auteur (id)", editable: false }
];

export default function ShoppingListsView({ user, onOpen }) {
    const [shoppingLists, setShoppingLists] = useState();
    const columns = user.role === "ADMIN" ? COLUMNS : COLUMNS.filter(column => column.key !== "id" && column.key !== "userId");

    useEffect(() => {
        api("/shopping-lists").then(data => setShoppingLists(data));
    }, []);

    function isOwnerOrAdmin(shoppingList) {
        return user.role === "ADMIN" || shoppingList.userId === user.id;
    }

    function handleAdd(item) {
        return api("/shopping-lists", "POST", item)
            .then(data => setShoppingLists((oldLists) => [...oldLists, data]));
    }

    function handleSave(item) {
        return api("/shopping-lists/" + item.id, "PATCH", item)
            .then(data => setShoppingLists((oldLists) =>
                oldLists.map(oldList => oldList.id === data.id ? data : oldList)
            ));
    }

    function handleDelete(item) {
        return api("/shopping-lists/" + item.id, "DELETE")
            .then(() => setShoppingLists((oldLists) => oldLists.filter(oldList => oldList.id !== item.id)));
    }

    if (shoppingLists === undefined) return <p>Chargement...</p>;

    return <>
        <h2>Listes de courses</h2>
        <CrudTable
            columns={columns}
            items={shoppingLists}
            defaultItem={DEFAULT_ITEM}
            onAdd={handleAdd}
            onSave={handleSave}
            onDelete={handleDelete}
            canEdit={isOwnerOrAdmin}
            canDelete={isOwnerOrAdmin}
            renderActions={(shoppingList) => <MyButton content="Ingrédients" handleClick={() => onOpen(shoppingList)} />}
        />
    </>
}
