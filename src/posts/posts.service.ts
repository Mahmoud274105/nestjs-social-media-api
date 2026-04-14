import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { plainToInstance } from "class-transformer";

import { Post } from "./entities/post.entity";
import { CreatePostDto } from "./dto/create-post.dto";
import { UpdatePostDto } from "./dto/update-post.dto";
import { PostResponseDto } from "./dto/post-response.dto";
import { CursorQueryDto } from "../common/dto/cursor-query.dto";
@Injectable()
export class PostsService {
    constructor(
        @InjectRepository(Post)
        private postsRepo: Repository<Post>,
    ) {}

    // POST http://localhost/posts
    async create(createPostDto: CreatePostDto, userId: number) {
        const post = this.postsRepo.create({
            title: createPostDto.title,
            content: createPostDto.content,
            published: createPostDto.published,
            owner: { id: userId },
        });

        const savedPost = await this.postsRepo.save(post);
        const postResponse = await this.postsRepo.findOne({
            where: { id: savedPost.id },
            relations: ["owner"],
        });
        return plainToInstance(PostResponseDto, postResponse, {
            excludeExtraneousValues: true,
        });
    }

    // GET http://localhost/posts
    async findAll(cursorQuery: CursorQueryDto) {
        const { lastId, limit = 10 } = cursorQuery || {};

        const query = this.postsRepo
            .createQueryBuilder("post")
            .innerJoinAndSelect("post.owner", "owner")
            .where("post.published = :isPublished", { isPublished: true });

        if (lastId) {
            query.andWhere("post.id < :lastId", { lastId });
        }

        const posts = await query
            .orderBy("post.id", "DESC")
            .take(limit)
            .getMany();

        const cleanData = plainToInstance(PostResponseDto, posts, {
            excludeExtraneousValues: true,
        });

        const nextCursor =
            cleanData.length > 0 ? cleanData[cleanData.length - 1].id : null;

        return {
            data: cleanData,
            meta: {
                next_cursor: nextCursor,
                has_more: cleanData.length === limit,
            },
        };
    }

    // GET http://localhost/posts/:id
    async findOne(
        id: number,
        currentUserId?: number,
    ): Promise<PostResponseDto> {
        const post = await this.postsRepo
            .createQueryBuilder("post")
            .innerJoinAndSelect("post.owner", "owner")
            .where("post.id = :id", { id })
            .getOne();

        if (!post) {
            throw new NotFoundException("Post not found");
        }

        if (post.published === false) {
            if (!currentUserId) {
                throw new UnauthorizedException(
                    "This post is private. Please log in to view it.",
                );
            }

            if (post.owner.id !== currentUserId) {
                throw new ForbiddenException(
                    "You are not allowed to view this private post.",
                );
            }
        }

        return plainToInstance(PostResponseDto, post, {
            excludeExtraneousValues: true,
        });
    }

    // PATCH http://localhost/posts/:id
    async update(id: number, userId: number, updatePostDto: UpdatePostDto) {
        const post = await this.postsRepo.findOne({
            where: { id },
            relations: ["owner"],
        });

        if (!post)
            throw new NotFoundException(`Post with id:${id} was not found`);
        if (post.owner.id !== userId) {
            throw new ForbiddenException(
                "You are not allowed to update this post",
            );
        }

        Object.assign(post, updatePostDto);

        const updatedPost = await this.postsRepo.save(post);

        return plainToInstance(PostResponseDto, updatedPost, {
            excludeExtraneousValues: true,
        });
    }

    // DELETE http://localhost/posts/:id
    async remove(id: number, userId: number) {
        const post = await this.postsRepo.findOne({
            where: { id },
            relations: ["owner"],
        });

        if (!post)
            throw new NotFoundException(`Post with id:${id} was not found`);

        if (post.owner.id !== userId) {
            throw new ForbiddenException(
                "You are not allowed to delete this post",
            );
        }

        await this.postsRepo.remove(post);
        return { message: "Post deleted successfully" };
    }
}
