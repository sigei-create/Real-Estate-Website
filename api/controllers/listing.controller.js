
import { errorHandler } from "../utils/error.js";
import {Listing} from "../models/listing.model.js";
import mongoose from "mongoose";

// CREATE LISTING
export const createListing = async (req, res, next) => {
    try {
        const listing = await Listing.create({
            ...req.body,
            userRef: req.user.id,
        });

        return res.status(201).json(listing);
    } catch (error) {
        next(error);
    }
};

// DELETE LISTING
export const deleteListing = async (req, res, next) => {
    try {
        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            return next(errorHandler(404, "Listing not found!"));
        }

        if (req.user.id !== listing.userRef.toString()) {
            return next(errorHandler(401, "You can only delete your own listings!"));
        }

        await Listing.findByIdAndDelete(req.params.id);

        return res.status(200).json("Listing has been deleted!");
    } catch (error) {
        next(error);
    }
};

// UPDATE LISTING
export const updateListing = async (req, res, next) => {
    try {
        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            return next(errorHandler(404, "Listing not found!"));
        }

        if (req.user.id !== listing.userRef.toString()) {
            return next(errorHandler(401, "You can only update your own listings!"));
        }

        const updatedListing = await Listing.findByIdAndUpdate(
            req.params.id,
            {
                $set: req.body,
            },
            { new: true }
        );

        return res.status(200).json(updatedListing);
    } catch (error) {
        next(error);
    }
};


// GET SINGLE LISTING WITH OWNER CONTACT DETAILS
export const getListing = async (req, res, next) => {
    try {
        const listing = await Listing.findById(req.params.id)
            .populate("userRef", "name phone");

        if (!listing) {
            return next(errorHandler(404, "Listing not found!"));
        }

        return res.status(200).json(listing);
    } catch (error) {
        next(error);
    }
};


// GET ALL LISTINGS WITH SEARCH AND FILTERS
export const getListings = async (req, res, next) => {
    try {
        const {
            searchTerm = "",
            offer,
            furnished,
            parking,
            type,
            minPrice,
            maxPrice,
            bedrooms,
            bathrooms,
            sort = "createdAt",
            order = "desc",
            limit = 9,
            startIndex = 0,
        } = req.query;

        const filters = {};

        // Search by name, description, or address
        if (searchTerm.trim()) {
            filters.$or = [
                { name: { $regex: searchTerm, $options: "i" } },
                { description: { $regex: searchTerm, $options: "i" } },
                { address: { $regex: searchTerm, $options: "i" } },
            ];
        }

        // Offer filter
        if (offer === "true") {
            filters.offer = true;
        }

        // Furnished filter
        if (furnished === "true") {
            filters.furnished = true;
        }

        // Parking filter
        if (parking === "true") {
            filters.parking = true;
        }

        // Property type filter
        if (type && type !== "all") {
            filters.type = type;
        }

        // Minimum bedrooms
        if (bedrooms !== undefined && bedrooms !== "") {
            const bedroomCount = Number(bedrooms);

            if (!Number.isFinite(bedroomCount) || bedroomCount < 0) {
                return next(errorHandler(400, "Invalid bedroom filter"));
            }

            filters.bedrooms = { $gte: bedroomCount };
        }

        // Minimum bathrooms
        if (bathrooms !== undefined && bathrooms !== "") {
            const bathroomCount = Number(bathrooms);

            if (!Number.isFinite(bathroomCount) || bathroomCount < 0) {
                return next(errorHandler(400, "Invalid bathroom filter"));
            }

            filters.bathrooms = { $gte: bathroomCount };
        }

        // Price filters use the advertised price:
        // discountPrice when offer is true, otherwise regularPrice.
        const priceConditions = [];

        if (minPrice !== undefined && minPrice !== "") {
            const minimum = Number(minPrice);

            if (!Number.isFinite(minimum) || minimum < 0) {
                return next(errorHandler(400, "Invalid minimum price"));
            }

            priceConditions.push({
                $gte: [
                    {
                        $cond: [
                            { $eq: ["$offer", true] },
                            "$discountPrice",
                            "$regularPrice",
                        ],
                    },
                    minimum,
                ],
            });
        }

        if (maxPrice !== undefined && maxPrice !== "") {
            const maximum = Number(maxPrice);

            if (!Number.isFinite(maximum) || maximum < 0) {
                return next(errorHandler(400, "Invalid maximum price"));
            }

            priceConditions.push({
                $lte: [
                    {
                        $cond: [
                            { $eq: ["$offer", true] },
                            "$discountPrice",
                            "$regularPrice",
                        ],
                    },
                    maximum,
                ],
            });
        }

        if (
            minPrice !== undefined &&
            minPrice !== "" &&
            maxPrice !== undefined &&
            maxPrice !== "" &&
            Number(minPrice) > Number(maxPrice)
        ) {
            return next(errorHandler(400, "Minimum price cannot exceed maximum price"));
        }

        if (priceConditions.length > 0) {
            filters.$expr = { $and: priceConditions };
        }

        // Allow only approved sorting fields
        const allowedSortFields = [
            "createdAt",
            "regularPrice",
            "discountPrice",
            "name",
        ];

        const sortField = allowedSortFields.includes(sort)
            ? sort
            : "createdAt";

        const sortOrder = order === "asc" ? 1 : -1;

        // Pagination
        const parsedLimit = Math.min(Math.max(Number(limit) || 9, 1), 100);
        const parsedStartIndex = Math.max(Number(startIndex) || 0, 0);

        // Fetch matching listings
        const listings = await Listing.find(filters)
            .sort({ [sortField]: sortOrder })
            .limit(parsedLimit)
            .skip(parsedStartIndex);

        // Count matching listings
        const totalListings = await Listing.countDocuments(filters);

        return res.status(200).json({
            listings,
            totalListings,
        });
    } catch (error) {
        next(error);
    }
};
