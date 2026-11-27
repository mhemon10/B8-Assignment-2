import express from "express";

import authRouter from "@/modules/auth/auth.route.js";


const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("EventHive API is running!");
});

app.use("/api/v1/auth", authRouter);

export default app;
