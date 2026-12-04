import db from "./models/db.js";
import "./models/index.js";

db
    .sync({ alter: true })
    .then(() => console.log('Database synced'))
    .then(() => db.close());
