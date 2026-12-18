import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { UserRoleEnum } from "../utils/constants.js";
import { getAdminStats, getUserProfile, updateUserProfile } from "../controllers/user.controller.js";

const router = Router();

router.get("/profile", verifyJWT, getUserProfile);
router.put("/profile", verifyJWT, updateUserProfile);
router.get("/admin/stats", verifyJWT, authorizeRoles(UserRoleEnum.ADMIN), getAdminStats);

export default router;