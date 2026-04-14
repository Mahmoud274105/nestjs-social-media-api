import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsEmail } from "class-validator";

export class LoginDto {
    @ApiProperty({ example: "mahmoud@example.com" })
    @IsNotEmpty()
    @IsEmail({}, { message: "Invalid email format" })
    email!: string;

    @ApiProperty({ example: "Password123" })
    @IsNotEmpty()
    password!: string;
}
