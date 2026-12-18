import mongoose from "mongoose";
import { User } from "./user.models.js";

const materialSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
        },
        type: {
            type: String,
            enum: ["PDF", "VIDEO"],
            required: true,
        },
        url: {
            type: String,
            required: true,
        },
        subject: {
            type: String,
            required: true,
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: User,
        }
    },
    {timestamps: true}
);

export const Material = mongoose.model("Material", materialSchema)