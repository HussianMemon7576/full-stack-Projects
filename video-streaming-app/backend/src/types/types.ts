import type { NextFunction, Request, Response } from "express";

export type AsyncFunction = (
    req: Request,
    res: Response,
    next: NextFunction
) => Promise<any>;


export interface UploadOptionsTOCLOUDINARY {
  resourceType: "image" | "video";
  folder: string;
  isDeleting? : boolean
}

 export interface MulterFiles {
  thumbnail?: Express.Multer.File[];
  video?: Express.Multer.File[];
}