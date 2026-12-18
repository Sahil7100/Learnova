import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
    createMaterialValidator,
    updateMaterialValidator,
} from "../validators/index.js";
import { UserRoleEnum } from "../utils/constants.js";
import {
    getAllMaterials,
    createNewMaterial,
    getMaterialById,
    updateMaterial,
    deleteMaterial,
} from "../controllers/material.controller.js";

const router = Router();

// Student & Admin Routes
router.get("/", verifyJWT, getAllMaterials);
router.get("/:id", verifyJWT, getMaterialById);

// Admin Routes
router.post(
    "/",
    verifyJWT,
    authorizeRoles(UserRoleEnum.ADMIN),
    createMaterialValidator(),
    validate,
    createNewMaterial
);

router.patch(
    "/:id",
    verifyJWT,
    authorizeRoles(UserRoleEnum.ADMIN),
    updateMaterialValidator(),
    validate,
    updateMaterial
);

router.delete(
    "/:id",
    verifyJWT,
    authorizeRoles(UserRoleEnum.ADMIN),
    deleteMaterial
);

export default router;