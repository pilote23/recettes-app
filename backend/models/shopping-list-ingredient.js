import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class ShoppingListIngredient extends Model { };

ShoppingListIngredient.init({
    shoppingListId: {
        type: DataTypes.INTEGER,
        primaryKey: true
    },
    ingredientId: {
        type: DataTypes.INTEGER,
        primaryKey: true
    },
    quantity: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notNull: { msg: "La quantité est obligatoire" },
            notEmpty: { msg: "La quantité est obligatoire" },
            isPositive(value) {
                if (value === "") return;
                if (!(parseFloat(String(value).replace(",", ".")) > 0)) {
                    throw new Error("La quantité doit commencer par un nombre positif (ex : 3, 1.5 kg)");
                }
            }
        }
    }
}, {
    sequelize: connection,
});

export default ShoppingListIngredient;
