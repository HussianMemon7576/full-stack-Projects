
import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { ApiError } from "../utils/ApiError.js";

const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "video/mp4",
    "video/webm",
    "video/quicktime"
];

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, "./public/temp/images");
        } else if (file.mimetype.startsWith("video/")) {
            cb(null, "./public/temp/videos");
        } else {
            cb(new ApiError(400,"Invalid file type"), "");
        }
    },

    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${randomUUID()}${ext}`);
    }
});

export const upload = multer({
    storage,

    limits: {
        fileSize: 500 * 1024 * 1024,
        files: 2
    },

    fileFilter: (req, file, cb) => {
        if (!allowedTypes.includes(file.mimetype)) {
            return cb(new ApiError(400,"Invalid image or video format"));
        }

        cb(null, true);
    }
});
