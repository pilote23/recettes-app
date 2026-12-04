import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class Recipe extends Model { };

Recipe.init({
    title: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notNull: { msg: "Le titre est obligatoire" },
            notEmpty: { msg: "Le titre est obligatoire" }
        }
    },
    description: DataTypes.TEXT,
    isPublic: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    }
}, {
    sequelize: connection,
});

export default Recipe;
