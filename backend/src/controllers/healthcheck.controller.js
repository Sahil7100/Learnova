import { ApiResponse } from "../utils/api-response.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const healthCheck = asyncHandler(async(req, res) => {
    res.status(200).json(
        new ApiResponse(200,
            {message:"Server is still up and running"}
        )
    )
})

export { healthCheck }