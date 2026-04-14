import { Expose, Type } from "class-transformer";
import { UserResponseDto } from "../../users/dto/user-response.dto";
import { ApiProperty } from "@nestjs/swagger";
export class PostResponseDto {
    @ApiProperty({ example: 101 })
    @Expose()
    id!: number;

    @ApiProperty()
    @Expose()
    title!: string;

    @ApiProperty()
    @Expose()
    content!: string;

    @ApiProperty({ example: true, default: true })
    @Expose()
    published!: boolean;

    @ApiProperty({ example: "2026-04-14T05:47:01.000Z" })
    @Expose()
    created_at!: Date;

    @ApiProperty({ type: () => UserResponseDto })
    @Type(() => UserResponseDto)
    @Expose()
    owner!: UserResponseDto;

    @ApiProperty({
        example: 45,
        description: "Total score (UpVotes - DownVotes)",
    })
    @Expose()
    score!: number;

    @ApiProperty({ example: 50 })
    @Expose()
    upVotes!: number;

    @ApiProperty({ example: 5 })
    @Expose()
    downVotes!: number;
}
