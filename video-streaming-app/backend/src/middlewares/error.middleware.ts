import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import multer from "multer";
import type { Request, Response, NextFunction } from "express";

export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {

    // Multer errors
    if (err instanceof multer.MulterError) {

        if (err.code === "LIMIT_FILE_SIZE") {
            err = new ApiError(
                413,
                "Image size must not exceed 200 MB"
            );
        } else {
            err = new ApiError(400, err.message);
        }
    }

    // ApiError handling
    if (err instanceof ApiError) {

        return res.status(err.statusCode) .json(
                new ApiResponse( err.statusCode, err.message,err.errors,
                    
                )
            );
    }

    // Unknown errors
    return res
        .status(500)
        .json(
            new ApiResponse(
                500,
                err.message || "Internal Server Error"
            )
        );
};