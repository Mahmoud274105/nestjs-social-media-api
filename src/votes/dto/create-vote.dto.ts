import { IsIn, IsInt } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
export class CreateVoteDto {
    @ApiProperty({
        description: "Add vote on post 1 for upvote and -1 for downvote",
        example: 1,
    })
    @IsInt()
    @IsIn([1, -1])
    value!: number;
}
