import {
    IsString,
    IsNotEmpty,
    MaxLength,
    IsBoolean,
    IsOptional,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreatePostDto {
    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    @MaxLength(255)
    title!: string;

    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    content!: string;

    @ApiPropertyOptional({ description: "Default true" })
    @IsOptional()
    @IsBoolean()
    published!: boolean;
}
