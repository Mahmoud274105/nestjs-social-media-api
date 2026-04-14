import { IsString, IsOptional, IsInt, Min } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class UpdateUserDto {
    @ApiProperty()
    @IsOptional()
    @IsString()
    name!: string;

    @ApiProperty()
    @IsOptional()
    @IsInt({ message: "Age must be a valid number" })
    @Min(10)
    age!: number;
}
