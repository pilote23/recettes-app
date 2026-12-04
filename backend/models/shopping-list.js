import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class ShoppingList extends Model { };

ShoppingList.init({
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notNull: { msg: "Le nom est obligatoire" },
            notEmpty: { msg: "Le nom est obligatoire" }
        }
    },
    isPublic: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    }
}, {
    sequelize: connection,
});

export default ShoppingList;
