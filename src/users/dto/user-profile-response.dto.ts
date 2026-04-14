import { Expose, Type } from "class-transformer";
import { UserResponseDto } from "./user-response.dto";
import { PostResponseDto } from "../../posts/dto/post-response.dto";
import { ApiProperty } from "@nestjs/swagger";
export class UserProfileResponseDto extends UserResponseDto {
    @ApiProperty({ type: () => [PostResponseDto] })
    @Expose()
    @Type(() => PostResponseDto)
    posts!: PostResponseDto[];
}
