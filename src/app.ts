import express from "express";

import authRouter from "@/modules/auth/auth.route.js";
import eventRouter from "@/modules/event/event.route.js";
import bookingRouter from "@/modules/booking/booking.route.js";
import globalErrorHandler from "@/middleware/error.middleware.js";



const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("EventHive API is running!");
});


app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);


app.use(globalErrorHandler);

export default app;
