import { ApiError } from "../utils/api-error.js"
import { UserRoleEnum } from "../utils/constants.js"

export const authorizeRoles = (...allowedRoles) => {
    return  (req, res, next) => {
    if(!allowedRoles.includes(req.user?.role)){
        throw new ApiError(403, "Access denied")
    }
    next();
    }
}