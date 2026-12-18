import mongoose from "mongoose";
import { ApiResponse } from "../utils/api-response.js";
import { Material } from "../models/material.models.js";
import { Progress } from "../models/progress.models.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/api-error.js";
import { UserRoleEnum } from "../utils/constants.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const attachProgressToMaterial = (materialDoc, progressDoc) => ({
    ...materialDoc,
    isCompleted: Boolean(progressDoc?.completed),
    isBookmarked: Boolean(progressDoc?.bookmarked),
    completedAt: progressDoc?.completedAt || null,
});

const getAllMaterials = asyncHandler(async (req, res) => {
    const {
        search = "",
        subject = "",
        type = "",
        bookmarked = "",
        completed = "",
        page = "1",
        limit = "20",
    } = req.query;

    const filter = {};
    const trimmedSearch = String(search).trim();
    const trimmedSubject = String(subject).trim();
    const normalizedType = String(type).trim().toUpperCase();

    if (trimmedSearch) {
        const regex = new RegExp(escapeRegex(trimmedSearch), "i");
        filter.$or = [
            { title: regex },
            { description: regex },
            { subject: regex },
        ];
    }

    if (trimmedSubject && trimmedSubject.toUpperCase() !== "ALL") {
        filter.subject = new RegExp(`^${escapeRegex(trimmedSubject)}$`, "i");
    }

    if (normalizedType === "PDF" || normalizedType === "VIDEO") {
        filter.type = normalizedType;
    }

    const userProgress = await Progress.find({ user: req.user._id }).lean();
    const progressMap = new Map(
        userProgress.map((doc) => [doc.material.toString(), doc])
    );

    if (String(bookmarked).toLowerCase() === "true") {
        const bookmarkedIds = userProgress
            .filter((doc) => doc.bookmarked)
            .map((doc) => doc.material);
        filter._id = { $in: bookmarkedIds };
    }

    if (String(completed).toLowerCase() === "true") {
        const completedIds = userProgress
            .filter((doc) => doc.completed)
            .map((doc) => doc.material);
        filter._id = filter._id
            ? {
                  $in: completedIds.filter((id) =>
                      filter._id.$in.some((bId) => bId.equals(id))
                  ),
              }
            : { $in: completedIds };
    } else if (String(completed).toLowerCase() === "false") {
        const completedIds = userProgress
            .filter((doc) => doc.completed)
            .map((doc) => doc.material);
        if (filter._id) {
            filter._id.$nin = completedIds;
        } else {
            filter._id = { $nin: completedIds };
        }
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 20));
    const skip = (parsedPage - 1) * parsedLimit;

    const [total, rawMaterials, subjects] = await Promise.all([
        Material.countDocuments(filter),
        Material.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parsedLimit)
            .populate("uploadedBy", "fullName email")
            .lean(),
        Material.distinct("subject"),
    ]);

    const materials = rawMaterials.map((mat) =>
        attachProgressToMaterial(mat, progressMap.get(mat._id.toString()))
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                materials,
                subjects: subjects.sort((a, b) => a.localeCompare(b)),
                pagination: {
                    total,
                    page: parsedPage,
                    limit: parsedLimit,
                    totalPages: Math.max(1, Math.ceil(total / parsedLimit)),
                },
            },
            "Materials fetched successfully."
        )
    );
});

const getMaterialById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid material ID.");
    }

    const [material, progress] = await Promise.all([
        Material.findById(id).populate("uploadedBy", "fullName email").lean(),
        Progress.findOne({ user: req.user._id, material: id }).lean(),
    ]);

    if (!material) {
        throw new ApiError(404, "Material not found.");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                attachProgressToMaterial(material, progress),
                "Material fetched successfully."
            )
        );
});

const createNewMaterial = asyncHandler(async (req, res) => {
    const { title, description, type, url, subject } = req.body;

    if (!req.user?._id) {
        throw new ApiError(401, "Unauthorized access.");
    }

    const material = await Material.create({
        title,
        description,
        type,
        url,
        subject,
        uploadedBy: req.user._id,
    });

    return res
        .status(201)
        .json(
            new ApiResponse(201, material, "Material created successfully.")
        );
});

const updateMaterial = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid material ID.");
    }

    const material = await Material.findById(id);

    if (!material) {
        throw new ApiError(404, "Material not found.");
    }

    if (
        req.user.role !== UserRoleEnum.ADMIN &&
        material.uploadedBy?.toString() !== req.user._id.toString()
    ) {
        throw new ApiError(403, "Not allowed to update this material.");
    }

    const allowedFields = ["title", "description", "type", "url", "subject"];
    const updates = {};
    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    }

    const updatedMaterial = await Material.findByIdAndUpdate(id, updates, {
        returnDocument: "after",
        runValidators: true,
    }).populate("uploadedBy", "fullName email");

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedMaterial,
                "Material updated successfully."
            )
        );
});

const deleteMaterial = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid material ID.");
    }

    const material = await Material.findById(id);

    if (!material) {
        throw new ApiError(404, "Material not found.");
    }

    if (
        req.user.role !== UserRoleEnum.ADMIN &&
        material.uploadedBy?.toString() !== req.user._id.toString()
    ) {
        throw new ApiError(403, "Not allowed to delete this material.");
    }

    await Promise.all([
        Material.findByIdAndDelete(id),
        Progress.deleteMany({ material: id }),
    ]);

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Material deleted successfully."));
});

export {
    getAllMaterials,
    getMaterialById,
    createNewMaterial,
    updateMaterial,
    deleteMaterial,
};