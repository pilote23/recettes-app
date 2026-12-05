import db from "./models/db.js";
import { User } from "./models/index.js";

db
    .sync({ alter: true })
    .then(() => console.log('Database synced'))
    .then(() => User.findOrCreate({
        where: { email: process.env.ADMIN_EMAIL },
        defaults: {
            password: process.env.ADMIN_PASSWORD,
            role: "ADMIN"
        }
    }))
    .then(() => console.log('Admin ready'))
    .then(() => db.close());
