import { v2 as cloudinary } from "cloudinary";
import { Config } from "../config/config.js";
import type { UploadOptionsTOCLOUDINARY } from "../types/types.js";
import fs from "node:fs/promises";

cloudinary.config({
    cloud_name: Config.CLOUDINARY_NAME,
    api_key: Config.CLOUDINARY_API_KEY,
    api_secret: Config.CLOUDINARY_API_SECRET
});

async function uploadFilesToCloudinary(
    filePath: string,
    options: UploadOptionsTOCLOUDINARY
) {
    if (!filePath) return null;

    try {
        const result = await cloudinary.uploader.upload(filePath, {
            resource_type: options.resourceType,
            folder: options.folder
        });

        return result;

    } finally {
        if (options.isDeleting) {
            await fs.unlink(filePath);
        }
    }
}

export default uploadFilesToCloudinary;