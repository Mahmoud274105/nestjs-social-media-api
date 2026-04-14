import { Expose } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
export class UserResponseDto {
    @ApiProperty({ example: 1 })
    @Expose()
    id!: number;

    @ApiProperty({ example: "Mahmoud El-Shaieb" })
    @Expose()
    name!: string;

    email!: string;

    age!: number;

    @ApiProperty({
        example: "profile_123.jpg",
        nullable: true,
        description: "The filename of the user's profile picture",
    })
    @Expose()
    profileImage!: string | null;
}
