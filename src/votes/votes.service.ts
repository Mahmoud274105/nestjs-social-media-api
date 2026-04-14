import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Vote } from "./entities/vote.entity";
import { Post } from "../posts/entities/post.entity";

@Injectable()
export class VotesService {
    constructor(
        @InjectRepository(Vote) private readonly voteRepo: Repository<Vote>,
        @InjectRepository(Post) private readonly postRepo: Repository<Post>,
    ) {}

    // POST http://localhost/posts/:postId/vote
    async vote(postId: number, userId: number, value: number) {
        const post = await this.postRepo.findOne({
            where: { id: postId },
            relations: ["owner"],
        });

        if (!post) {
            throw new NotFoundException(
                `Post with id: ${postId} was not found`,
            );
        }
        if (!post.owner || post.owner.deleted_at !== null) {
            throw new ForbiddenException("Author's account is deactivated");
        }
        if (!post.published && post.owner.id !== userId) {
            throw new ForbiddenException("You cannot vote on a private post");
        }
        const existingVote = await this.voteRepo.findOne({
            where: { user: { id: userId }, post: { id: postId } },
        });
        if (existingVote) {
            if (existingVote.value === value) {
                const isUpvote = value === 1;

                await this.postRepo
                    .createQueryBuilder()
                    .update(Post)
                    .set({
                        score: () => (isUpvote ? "score - 1" : "score + 1"),
                        upVotes: () => (isUpvote ? "upVotes - 1" : "upVotes"),
                        downVotes: () =>
                            !isUpvote ? "downVotes - 1" : "downVotes",
                    })
                    .where("id = :id", { id: postId })
                    .execute();

                await this.voteRepo.remove(existingVote);
                return { message: "Vote removed" };
            } else {
                const isChangingToUpvote = value === 1;

                await this.postRepo
                    .createQueryBuilder()
                    .update(Post)
                    .set({
                        score: () =>
                            isChangingToUpvote ? "score + 2" : "score - 2",
                        upVotes: () =>
                            isChangingToUpvote ? "upVotes + 1" : "upVotes - 1",
                        downVotes: () =>
                            isChangingToUpvote
                                ? "downVotes - 1"
                                : "downVotes + 1",
                    })
                    .where("id = :id", { id: postId })
                    .execute();

                existingVote.value = value;
                await this.voteRepo.save(existingVote);
                return { message: "Vote updated" };
            }
        }
        const isNewUpvote = value === 1;

        await this.postRepo
            .createQueryBuilder()
            .update(Post)
            .set({
                score: () => (isNewUpvote ? "score + 1" : "score - 1"),
                upVotes: () => (isNewUpvote ? "upVotes + 1" : "upVotes"),
                downVotes: () => (!isNewUpvote ? "downVotes + 1" : "downVotes"),
            })
            .where("id = :id", { id: postId })
            .execute();

        const newVote = this.voteRepo.create({
            value,
            user: { id: userId },
            post: { id: postId },
        });
        await this.voteRepo.save(newVote);

        return { message: "Vote added" };
    }
}
