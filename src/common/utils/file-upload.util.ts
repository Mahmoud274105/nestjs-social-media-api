import { diskStorage } from "multer";
import { extname } from "path";
import { v4 as uuidv4 } from "uuid";
import { BadRequestException } from "@nestjs/common";
import { Request } from "express";
export const multerProfileConfig = {
    limits: {
        fileSize: 2 * 1024 * 1024,
    },

    fileFilter: (
        req: Request,
        file: Express.Multer.File,
        cb: (error: Error | null, acceptFile: boolean) => void,
    ) => {
        if (file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
            cb(null, true);
        } else {
            cb(
                new BadRequestException(
                    "Unsupported file type! Only JPG, PNG, WEBP are allowed.",
                ),
                false,
            );
        }
    },

    storage: diskStorage({
        destination: "./uploads/profile-pictures",
        filename: (
            req: Request,
            file: Express.Multer.File,
            cb: (error: Error | null, filename: string) => void,
        ) => {
            const extension = extname(file.originalname);
            const uniqueFilename = `${Date.now()}-${uuidv4()}${extension}`;

            cb(null, uniqueFilename);
        },
    }),
};
