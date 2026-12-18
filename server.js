import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./database/db.js";
import roomRoutes from "./routes/roomRoutes.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json()); 

const port = process.env.PORT || 5000;

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Hotel Room Booking API is running"
    });
});

app.use("/api/rooms", roomRoutes);

connectDB().then(() => {
    app.listen(port, () => {
        console.log(`Server running on port ${port}`);
    });
});
