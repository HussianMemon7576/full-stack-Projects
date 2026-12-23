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
 if (!filePath) {
        throw new Error("File path is required");
    }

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

async function deleteFileFromCloudinary(publicId: string, resourceType: "image" | "video" = "image") {
    try {
        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: resourceType
        });
        return result;
    } catch (error) {
        throw new Error(`Failed to delete file from Cloudinary: ${error}`);
    }
}

export default { uploadFilesToCloudinary, deleteFileFromCloudinary };