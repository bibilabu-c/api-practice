import express from "express";
import { guestRouter, roomRouter, bookingRouter } from "./routes/routes.js";

const app = express();

app.use(express.json());


guestRouter(app);
roomRouter(app);
bookingRouter(app);

export default app;
