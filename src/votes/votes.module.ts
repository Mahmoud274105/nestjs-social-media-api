import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Vote } from "./entities/vote.entity";
import { Post } from "../posts/entities/post.entity";
import { VotesController } from "./votes.controller";
import { VotesService } from "./votes.service";

@Module({
    imports: [TypeOrmModule.forFeature([Vote, Post])],
    controllers: [VotesController],
    providers: [VotesService],
})
export class VotesModule {}
