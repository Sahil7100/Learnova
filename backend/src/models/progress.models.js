import mongoose from "mongoose";

const progressSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        material: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Material",
            required: true,
        },
        completed: {
            type: Boolean,
            default: false,
        },
        completedAt: {
            type: Date,
            default: null,
        },
        bookmarked: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

progressSchema.index({ user: 1, material: 1 }, { unique: true });

export const Progress = mongoose.model("Progress", progressSchema);
