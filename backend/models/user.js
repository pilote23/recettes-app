import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import bcrypt from "bcryptjs";

class User extends Model { };

User.init({
    email: {
        type: DataTypes.STRING,
        unique: { msg: "Cet email est déjà utilisé" },
        allowNull: false,
        validate: {
            notNull: { msg: "L'email est obligatoire" },
            isEmail: { msg: "Email invalide" }
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notNull: { msg: "Le mot de passe est obligatoire" },
            notEmpty: { msg: "Le mot de passe est obligatoire" }
        }
    },
    lastname: DataTypes.STRING,
    firstname: DataTypes.STRING
}, {
    sequelize: connection,
});

async function hashPassword(user) {
    user.password = await bcrypt.hash(user.password, await bcrypt.genSalt());
}

User.addHook("beforeCreate", hashPassword)
User.addHook("beforeUpdate", (user, { fields }) => {
    if (fields.includes("password")) {
        return hashPassword(user);
    }
})

export default User;
