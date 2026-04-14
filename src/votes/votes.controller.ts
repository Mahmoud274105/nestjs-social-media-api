import {
    Controller,
    Post,
    Param,
    Body,
    UseGuards,
    Req,
    ParseIntPipe,
} from "@nestjs/common";
import { ApiTags, ApiOperation } from "@nestjs/swagger";

import { VotesService } from "./votes.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CreateVoteDto } from "./dto/create-vote.dto";
import type { AuthRequest } from "../common/types/auth-request.interface";

@ApiTags("Votes")
@Controller("posts/:postId/vote")
export class VotesController {
    constructor(private readonly votesService: VotesService) {}

    // POST http://localhost/posts/:postId/vote
    @ApiOperation({ summary: "Add or update vote on a post by ID" })
    @UseGuards(JwtAuthGuard)
    @Post()
    castVote(
        @Param("postId", ParseIntPipe) postId: number,
        @Body() body: CreateVoteDto,
        @Req() req: AuthRequest,
    ) {
        return this.votesService.vote(postId, req.user.userId, body.value);
    }
}
