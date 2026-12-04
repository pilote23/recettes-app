import express from 'express';
import cors from "cors";

const app = express();

const uptime = Date.now();

app.use(express.json());
app.use(cors());

app.get('/healthz', (req, res) => {
    res.json({
        uptime,
        status: 'OK'
    });
});

app.listen(3000,
    () => console.log("Server listening on port 3000")
);
