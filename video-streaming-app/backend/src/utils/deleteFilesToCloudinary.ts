import cloudinaryService from "../services/cloudinary.service.js";

export async function deleteFilesToCloudinaryUtil(publicId: string) {
    try {
        const result = await cloudinaryService.deleteFileFromCloudinary(publicId);
        return result;
    } catch (error) {
        throw new Error(`Failed to delete file from Cloudinary: ${error}`);
    }

}
    
