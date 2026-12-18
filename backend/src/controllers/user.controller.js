import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.models.js";
import { Material } from "../models/material.models.js";
import { Progress } from "../models/progress.models.js";
import { UserRoleEnum } from "../utils/constants.js";

const SAFE_USER_SELECT =
    "-password -refreshToken -emailVerificationToken -emailVerificationTokenExpiry -forgotPasswordToken -forgotPasswordExpiry";

const getUserProfile = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                req.user,
                "User profile fetched successfully."
            )
        );
});

const updateUserProfile = asyncHandler(async (req, res) => {
    const { fullName, class: userClass, schoolName, phone } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
        throw new ApiError(404, "User not found.");
    }

    if (fullName !== undefined && String(fullName).trim()) {
        user.fullName = String(fullName).trim();
    }
    if (userClass !== undefined) {
        user.class = String(userClass).trim() || null;
    }
    if (schoolName !== undefined) {
        user.schoolName = String(schoolName).trim() || null;
    }
    if (phone !== undefined) {
        user.phone = String(phone).trim() || null;
    }

    await user.save({ validateModifiedOnly: true });

    const updatedUser = await User.findById(user._id).select(SAFE_USER_SELECT);

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedUser,
                "Profile updated successfully."
            )
        );
});

const getAdminStats = asyncHandler(async (req, res) => {
    const [totalStudents, totalAdmins, totalMaterials, totalCompletions, byType, bySubject] =
        await Promise.all([
            User.countDocuments({ role: UserRoleEnum.STUDENT }),
            User.countDocuments({ role: UserRoleEnum.ADMIN }),
            Material.countDocuments(),
            Progress.countDocuments({ completed: true }),
            Material.aggregate([
                { $group: { _id: "$type", count: { $sum: 1 } } },
            ]),
            Material.aggregate([
                { $group: { _id: "$subject", count: { $sum: 1 } } },
                { $sort: { count: -1, _id: 1 } },
            ]),
        ]);

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                totalStudents,
                totalAdmins,
                totalMaterials,
                totalCompletions,
                materialsByType: byType.map((item) => ({
                    type: item._id,
                    count: item.count,
                })),
                materialsBySubject: bySubject.map((item) => ({
                    subject: item._id,
                    count: item.count,
                })),
            },
            "Admin statistics fetched successfully."
        )
    );
});

export { getUserProfile, updateUserProfile, getAdminStats };