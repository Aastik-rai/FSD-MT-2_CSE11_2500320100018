import express from "express";
import mongoose from "mongoose";
import Room from "../Schema/Room.js";

const router = express.Router();

// add a new room
router.post("/", async (req, res) => {
    try {
        const { roomNumber, roomType, pricePerNight, capacity, amenities, status } = req.body;

        if (!roomNumber || !roomType || pricePerNight === undefined || capacity === undefined) {
            return res.status(400).json({ message: "roomNumber, roomType, pricePerNight, and capacity are required" });
        }

        const validTypes = ["Single", "Double", "Deluxe"];
        if (!validTypes.includes(roomType)) {
            return res.status(400).json({ message: "roomType must be Single, Double, or Deluxe" });
        }

        if (Number(pricePerNight) < 0) {
            return res.status(400).json({ message: "pricePerNight cannot be negative" });
        }

        if (Number(capacity) < 1) {
            return res.status(400).json({ message: "capacity must be at least 1" });
        }

        if (status && !["Available", "Maintenance"].includes(status)) {
            return res.status(400).json({ message: "status must be Available or Maintenance" });
        }

        const existingRoom = await Room.findOne({ roomNumber: String(roomNumber).trim() });
        if (existingRoom) {
            return res.status(400).json({ message: "Room number already exists" });
        }

        const room = await Room.create({
            roomNumber: String(roomNumber).trim(),
            roomType,
            pricePerNight: Number(pricePerNight),
            capacity: Number(capacity),
            amenities: Array.isArray(amenities) ? amenities : [],
            status: status || "Available"
        });

        return res.status(201).json({
            message: "Room added successfully",
            room
        });
    } catch (err) {
        console.log("error:", err.message);
        return res.status(500).json({ message: "Internal server error" });
    }
});

// get all rooms
router.get("/", async (req, res) => {
    try {
        const rooms = await Room.find().sort({ createdAt: -1 });
        return res.status(200).json({
            message: "Rooms fetched successfully",
            rooms
        });
    } catch (err) {
        console.log("error:", err.message);
        return res.status(500).json({ message: "Internal server error" });
    }
});

// get room by id
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid room id" });
        }

        const room = await Room.findById(id);
        if (!room) {
            return res.status(404).json({ message: "Room not found" });
        }

        return res.status(200).json({
            message: "Room fetched successfully",
            room
        });
    } catch (err) {
        console.log("error:", err.message);
        return res.status(500).json({ message: "Internal server error" });
    }
});

// update room details
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid room id" });
        }

        const room = await Room.findById(id);
        if (!room) {
            return res.status(404).json({ message: "Room not found" });
        }

        const { roomNumber, roomType, pricePerNight, capacity, amenities, status } = req.body;

        if (roomNumber !== undefined) {
            const trimmedNumber = String(roomNumber).trim();
            const existingRoom = await Room.findOne({ roomNumber: trimmedNumber, _id: { $ne: id } });
            if (existingRoom) {
                return res.status(400).json({ message: "Room number already exists" });
            }
            room.roomNumber = trimmedNumber;
        }

        if (roomType !== undefined) {
            const validTypes = ["Single", "Double", "Deluxe"];
            if (!validTypes.includes(roomType)) {
                return res.status(400).json({ message: "roomType must be Single, Double, or Deluxe" });
            }
            room.roomType = roomType;
        }

        if (pricePerNight !== undefined) {
            if (Number(pricePerNight) < 0) {
                return res.status(400).json({ message: "pricePerNight cannot be negative" });
            }
            room.pricePerNight = Number(pricePerNight);
        }

        if (capacity !== undefined) {
            if (Number(capacity) < 1) {
                return res.status(400).json({ message: "capacity must be at least 1" });
            }
            room.capacity = Number(capacity);
        }

        if (amenities !== undefined) {
            room.amenities = Array.isArray(amenities) ? amenities : [];
        }

        if (status !== undefined) {
            if (!["Available", "Maintenance"].includes(status)) {
                return res.status(400).json({ message: "status must be Available or Maintenance" });
            }
            room.status = status;
        }

        await room.save();

        return res.status(200).json({
            message: "Room updated successfully",
            room
        });
    } catch (err) {
        console.log("error:", err.message);
        return res.status(500).json({ message: "Internal server error" });
    }
});

// delete a room
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid room id" });
        }

        const room = await Room.findByIdAndDelete(id);
        if (!room) {
            return res.status(404).json({ message: "Room not found" });
        }

        return res.status(200).json({
            message: "Room deleted successfully"
        });
    } catch (err) {
        console.log("error:", err.message);
        return res.status(500).json({ message: "Internal server error" });
    }
});

export default router;
