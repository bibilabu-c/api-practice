import express from "express";
import { guestRouter, roomRouter, bookingRouter } from "./routes/routes.js";

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    }

    if (req.method === "OPTIONS") {
        res.sendStatus(204);
        return;
    }

    next();
});

app.use((req, res, next) => {
    const writeMethods = ["POST", "PUT", "PATCH", "DELETE"];
    const isRoomAvailabilityCheck =
        req.method === "POST" && req.path.replace(/\/+$/, "") === "/room/availability";

    if (
        process.env.READ_ONLY?.toLowerCase() === "true" &&
        writeMethods.includes(req.method) &&
        !isRoomAvailabilityCheck
    ) {
        res.status(403).json({ error: "This demo is currently read-only" });
        return;
    }

    next();
});

app.use(express.json());


guestRouter(app);
roomRouter(app);
bookingRouter(app);

export default app;
