import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({
    roomNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    roomType: {
        type: String,
        enum: ["Single", "Double", "Deluxe"],
        required: true
    },
    pricePerNight: {
        type: Number,
        required: true,
        min: 0
    },
    capacity: {
        type: Number,
        required: true,
        min: 1
    },
    amenities: {
        type: [String],
        default: []
    },
    status: {
        type: String,
        enum: ["Available", "Maintenance"],
        default: "Available"
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Room = mongoose.model("Room", roomSchema);
export default Room;
