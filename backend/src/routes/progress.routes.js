import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    getMyProgress,
    updateMaterialProgress,
} from "../controllers/progress.controller.js";

const router = Router();

router.get("/me", verifyJWT, getMyProgress);
router.patch("/:materialId", verifyJWT, updateMaterialProgress);

export default router;
