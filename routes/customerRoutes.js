import express from "express";
import mongoose from "mongoose";
import Customer from "../Schema/Customer.js";

const router = express.Router();

// register a customer
router.post("/", async (req, res) => {
    try {
        const { customerName, email, phone, address, idProofType } = req.body;

        if (!customerName || !email || !phone || !address || !idProofType) {
            return res.status(400).json({ message: "customerName, email, phone, address, and idProofType are required" });
        }

        const validIdTypes = ["Aadhaar", "Passport", "Driving License"];
        if (!validIdTypes.includes(idProofType)) {
            return res.status(400).json({ message: "idProofType must be Aadhaar, Passport, or Driving License" });
        }

        const existingCustomer = await Customer.findOne({ email: email.toLowerCase().trim() });
        if (existingCustomer) {
            return res.status(400).json({ message: "Customer already exists with this email" });
        }

        const customer = await Customer.create({
            customerName: customerName.trim(),
            email: email.toLowerCase().trim(),
            phone: String(phone).trim(),
            address: address.trim(),
            idProofType
        });

        return res.status(201).json({
            message: "Customer registered successfully",
            customer
        });
    } catch (err) {
        console.log("error:", err.message);
        return res.status(500).json({ message: "Internal server error" });
    }
});

// retrieve all customers
router.get("/", async (req, res) => {
    try {
        const customers = await Customer.find().sort({ createdAt: -1 });
        return res.status(200).json({
            message: "Customers fetched successfully",
            customers
        });
    } catch (err) {
        console.log("error:", err.message);
        return res.status(500).json({ message: "Internal server error" });
    }
});

// retrieve customer by id
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid customer id" });
        }

        const customer = await Customer.findById(id);
        if (!customer) {
            return res.status(404).json({ message: "Customer not found" });
        }

        return res.status(200).json({
            message: "Customer fetched successfully",
            customer
        });
    } catch (err) {
        console.log("error:", err.message);
        return res.status(500).json({ message: "Internal server error" });
    }
});

// update customer details
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid customer id" });
        }

        const customer = await Customer.findById(id);
        if (!customer) {
            return res.status(404).json({ message: "Customer not found" });
        }

        const { customerName, email, phone, address, idProofType } = req.body;

        if (email !== undefined) {
            const cleanEmail = email.toLowerCase().trim();
            const existingCustomer = await Customer.findOne({ email: cleanEmail, _id: { $ne: id } });
            if (existingCustomer) {
                return res.status(400).json({ message: "Customer already exists with this email" });
            }
            customer.email = cleanEmail;
        }

        if (idProofType !== undefined) {
            const validIdTypes = ["Aadhaar", "Passport", "Driving License"];
            if (!validIdTypes.includes(idProofType)) {
                return res.status(400).json({ message: "idProofType must be Aadhaar, Passport, or Driving License" });
            }
            customer.idProofType = idProofType;
        }

        if (customerName !== undefined) customer.customerName = customerName.trim();
        if (phone !== undefined) customer.phone = String(phone).trim();
        if (address !== undefined) customer.address = address.trim();

        await customer.save();

        return res.status(200).json({
            message: "Customer updated successfully",
            customer
        });
    } catch (err) {
        console.log("error:", err.message);
        return res.status(500).json({ message: "Internal server error" });
    }
});

// delete customer
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid customer id" });
        }

        const customer = await Customer.findByIdAndDelete(id);
        if (!customer) {
            return res.status(404).json({ message: "Customer not found" });
        }

        return res.status(200).json({
            message: "Customer deleted successfully"
        });
    } catch (err) {
        console.log("error:", err.message);
        return res.status(500).json({ message: "Internal server error" });
    }
});

export default router;