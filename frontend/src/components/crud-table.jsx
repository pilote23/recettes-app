import { Fragment, useState } from "react";
import MyButton from "./button";

const STATUS_MESSAGES = {
    401: "Session expirée, reconnectez-vous",
    403: "Vous n'avez pas les droits pour cette action",
    404: "Élément introuvable"
};

export default function CrudTable({
    columns,
    items,
    defaultItem = {},
    onAdd,
    onSave,
    onDelete,
    canEdit = () => true,
    canDelete = () => true,
    renderActions
}) {
    const [editItem, setEditItem] = useState(null);
    const [addItem, setAddItem] = useState(defaultItem);
    const [errors, setErrors] = useState({});

    function handleError(error) {
        if (error.status === 422 && error.data) return setErrors(error.data);
        setErrors({ erreur: [STATUS_MESSAGES[error.status] || "Une erreur est survenue, réessayez plus tard"] });
    }

    function getValue(event) {
        const { type, checked, value } = event.currentTarget;
        return type === "checkbox" ? checked : value;
    }

    function handleChange(event) {
        const key = event.currentTarget.name;
        const value = getValue(event);
        setEditItem((oldValue) => ({
            ...oldValue,
            [key]: value
        }));
    }

    function handleAddChange(event) {
        const key = event.currentTarget.name;
        const value = getValue(event);
        setAddItem((oldValue) => ({
            ...oldValue,
            [key]: value
        }));
    }

    function handleSave() {
        onSave(editItem)
            .then(() => {
                setEditItem(null);
                setErrors({});
            })
            .catch(handleError);
    }

    function handleAdd() {
        onAdd(addItem)
            .then(() => {
                setAddItem({ ...defaultItem });
                setErrors({});
            })
            .catch(handleError);
    }

    function handleDelete(item) {
        if (!confirm("Confirmer la suppression ?")) return;
        onDelete(item)
            .then(() => setErrors({}))
            .catch(handleError);
    }

    function renderValue(column, item) {
        const value = item[column.key];
        if (column.type === "checkbox") return value ? "Oui" : "Non";
        if (column.type === "select") return column.options.find(option => String(option.value) === String(value))?.label;
        return value;
    }

    function renderInput(column, item, onChange) {
        const value = item[column.key] ?? "";
        if (column.type === "textarea") {
            return <textarea rows={1} name={column.key} value={value} onChange={onChange}></textarea>;
        }
        if (column.type === "checkbox") {
            return <input type="checkbox" name={column.key} checked={!!item[column.key]} onChange={onChange} />;
        }
        if (column.type === "select") {
            return <select name={column.key} value={value} onChange={onChange}>
                <option value="">--</option>
                {column.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>;
        }
        return <input name={column.key} value={value} onChange={onChange} placeholder={column.placeholder} />;
    }

    // La colonne "Actions" n'est affichée que si au moins une ligne a une action
    function rowHasActions(item) {
        return renderActions || (onSave && canEdit(item)) || (onDelete && canDelete(item));
    }
    const hasActions = onAdd || items.some(rowHasActions);

    return <>
        <table>
            <thead>
                <tr>
                    {columns.map(column => <th key={column.key}>{column.label}</th>)}
                    {hasActions && <th>Actions</th>}
                </tr>
            </thead>
            <tbody>
                {items.length === 0 && <tr>
                    <td colSpan={columns.length + (hasActions ? 1 : 0)}>Aucun élément</td>
                </tr>}
                {items.map(item => <Fragment key={item.id}>
                    <tr>
                        {columns.map(column => <td key={column.key}>{renderValue(column, item)}</td>)}
                        {hasActions && <td className="actions">
                            {renderActions && renderActions(item)}
                            {onSave && canEdit(item) && editItem?.id !== item.id && <MyButton content="Modifier" handleClick={() => setEditItem({ ...item })} />}
                            {onSave && canEdit(item) && editItem?.id === item.id && <MyButton content="Annuler" handleClick={() => setEditItem(null)} />}
                            {onDelete && canDelete(item) && <MyButton content="Supprimer" color="red" handleClick={() => handleDelete(item)} />}
                        </td>}
                    </tr>
                    {editItem?.id === item.id && <tr>
                        {columns.map(column => <td key={column.key}>
                            {column.editable === false ? renderValue(column, item) : renderInput(column, editItem, handleChange)}
                        </td>)}
                        <td className="actions">
                            <MyButton content="Enregistrer" handleClick={handleSave} />
                        </td>
                    </tr>}
                </Fragment>)}
            </tbody>
            {onAdd && <tfoot>
                <tr>
                    {columns.map(column => <td key={column.key}>
                        {column.editable !== false && renderInput(column, addItem, handleAddChange)}
                    </td>)}
                    <td className="actions">
                        <MyButton content="Ajouter" handleClick={handleAdd} />
                    </td>
                </tr>
            </tfoot>}
        </table>
        {Object.entries(errors).map(([key, messages]) => <p key={key} className="error">
            {messages.join(", ")}
        </p>)}
    </>
}