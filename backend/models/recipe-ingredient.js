import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class RecipeIngredient extends Model { };

RecipeIngredient.init({
    recipeId: {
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
            notEmpty: { msg: "La quantité est obligatoire" }
        }
    }
}, {
    sequelize: connection,
});

export default RecipeIngredient;
