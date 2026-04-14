import {
    IsString,
    IsEmail,
    IsNotEmpty,
    MaxLength,
    MinLength,
    IsInt,
    Min,
    Max,
    IsOptional,
    IsEnum,
    IsPhoneNumber,
} from "class-validator";
import { Role } from "../../common/enums/role.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateUserDto {
    @ApiProperty({
        description: "User's name",
        example: "Mahmoud",
    })
    @IsNotEmpty({ message: "Name cannot be empty" })
    @IsString()
    @MaxLength(20, { message: "Name must be less than 20 characters" })
    name!: string;

    @ApiProperty({
        example: "mahmoud@example.com",
    })
    @IsNotEmpty()
    @IsEmail({}, { message: "Email must be email" })
    @MaxLength(255)
    email!: string;

    @ApiProperty({
        example: "Password123",
    })
    @IsNotEmpty()
    @IsString()
    @MinLength(6, { message: "Password length must be at least 6" })
    @MaxLength(100)
    password!: string;

    @ApiProperty({
        example: 24,
    })
    @IsInt()
    @Min(10, { message: "Age must be more than 10" })
    @Max(120, { message: "age must be less than 120" })
    age!: number;

    @ApiPropertyOptional({
        example: "+201020304050",
    })
    @IsOptional()
    @IsPhoneNumber()
    @MaxLength(20)
    phone_number?: string;

    @ApiPropertyOptional({
        example: "user",
    })
    @IsOptional()
    @IsEnum(Role, { message: "Invalid Role" })
    role?: Role;
}
