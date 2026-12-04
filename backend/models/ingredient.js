import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class Ingredient extends Model { };

Ingredient.init({
    name: {
        type: DataTypes.STRING,
        unique: { msg: "Cet ingrédient existe déjà" },
        allowNull: false,
        validate: {
            notNull: { msg: "Le nom est obligatoire" },
            notEmpty: { msg: "Le nom est obligatoire" }
        }
    }
}, {
    sequelize: connection,
});

export default Ingredient;
