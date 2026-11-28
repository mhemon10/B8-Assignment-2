import express from "express";

import authRouter from "@/modules/auth/auth.route.js";
import eventRouter from "@/modules/event/event.route.js";


const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("EventHive API is running!");
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);

export default app;
