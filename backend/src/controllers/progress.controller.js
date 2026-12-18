import mongoose from "mongoose";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Material } from "../models/material.models.js";
import { Progress } from "../models/progress.models.js";
import { getUserProgressSummary } from "../services/progress.service.js";

const getMyProgress = asyncHandler(async (req, res) => {
    const { summary } = await getUserProgressSummary(req.user._id);

    return res
        .status(200)
        .json(new ApiResponse(200, summary, "Progress fetched successfully."));
});

const updateMaterialProgress = asyncHandler(async (req, res) => {
    const { materialId } = req.params;
    const { completed, bookmarked } = req.body;

    if (!mongoose.isValidObjectId(materialId)) {
        throw new ApiError(400, "Invalid material ID.");
    }

    if (typeof completed !== "boolean" && typeof bookmarked !== "boolean") {
        throw new ApiError(
            400,
            "Provide at least one boolean field: completed or bookmarked."
        );
    }

    const materialExists = await Material.exists({ _id: materialId });
    if (!materialExists) {
        throw new ApiError(404, "Material not found.");
    }

    const updates = {};
    if (typeof completed === "boolean") {
        updates.completed = completed;
        updates.completedAt = completed ? new Date() : null;
    }
    if (typeof bookmarked === "boolean") {
        updates.bookmarked = bookmarked;
    }

    const progress = await Progress.findOneAndUpdate(
        { user: req.user._id, material: materialId },
        {
            $set: updates,
            $setOnInsert: { user: req.user._id, material: materialId },
        },
        { upsert: true, returnDocument: "after", runValidators: true }
    );

    const { summary } = await getUserProgressSummary(req.user._id);

    return res.status(200).json(
        new ApiResponse(
            200,
            { progress, summary },
            "Material progress updated successfully."
        )
    );
});

export { getMyProgress, updateMaterialProgress };
