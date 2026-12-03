
import express from "express";

import {
    createListing,
    deleteListing,
    updateListing,
    getListing,
    getListings,
} from "../controllers/listing.controller.js";

import { verifyToken } from "../utilis/verifyUser.js";

const router = express.Router();

// Create a property listing
router.post("/create", verifyToken, createListing);

// Update a property listing
router.put("/update/:id", verifyToken, updateListing);

// Delete a property listing
router.delete("/delete/:id", verifyToken, deleteListing);

// Get one property
router.get("/get/:id", getListing);

// Search and get all properties
router.get("/get", getListings);

export default router;
