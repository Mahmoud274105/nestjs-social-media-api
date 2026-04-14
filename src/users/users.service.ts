import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    BadRequestException,
    Inject,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Repository } from "typeorm";
import type { Cache } from "cache-manager";
import { plainToInstance } from "class-transformer";
import * as fs from "fs/promises";
import * as path from "path";

import { User } from "./entities/user.entity";
import { Post } from "../posts/entities/post.entity";
import { UpdateUserDto } from "./dto/user-update.dto";
import { UserResponseDto } from "./dto/user-response.dto";
import { UserProfileResponseDto } from "./dto/user-profile-response.dto";
import { PaginationQueryDto } from "../common/dto/pagination-query.dto";
import { CursorQueryDto } from "../common/dto/cursor-query.dto";
@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly usersRepo: Repository<User>,
        @InjectRepository(Post)
        private readonly postsRepo: Repository<Post>,
        @Inject(CACHE_MANAGER)
        private readonly cacheManager: Cache,
    ) {}

    // GET http://localhost/users
    async findAll(queryDto: PaginationQueryDto) {
        const { page = 1, limit = 10 } = queryDto;
        const offset = (page - 1) * limit;

        let totalCount =
            await this.cacheManager.get<number>("users_total_count");

        if (totalCount === undefined || totalCount === null) {
            totalCount = await this.usersRepo.count();

            await this.cacheManager.set("users_total_count", totalCount, 60000);
        }

        const users = await this.usersRepo.find({
            skip: offset,
            take: limit,
            order: { created_at: "DESC" },
        });

        if (users.length === 0) return { data: [], meta: { total_items: 0 } };

        const cleanData = plainToInstance(UserResponseDto, users, {
            excludeExtraneousValues: true,
        });

        return {
            data: cleanData,
            meta: {
                total_items: totalCount,
                current_page: page,
                items_per_page: limit,
                total_pages: Math.ceil(totalCount / limit),
            },
        };
    }

    // GET http://localhost/users/:id
    async findOne(
        id: number,
        currentUserId?: number,
        cursorQueryDto?: CursorQueryDto,
    ) {
        const { lastId, limit = 10 } = cursorQueryDto || {};

        const user = await this.usersRepo.findOneBy({ id });
        if (!user) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }
        if (user.deleted_at !== null) {
            throw new NotFoundException("User is deleted");
        }

        const postsQuery = this.postsRepo
            .createQueryBuilder("post")
            .leftJoin("post.owner", "owner")
            .where("owner.id = :id", { id });

        if (currentUserId !== id) {
            postsQuery.andWhere("post.published = :isPublished", {
                isPublished: true,
            });
        }

        if (lastId) {
            postsQuery.andWhere("post.id < :lastId", { lastId });
        }

        const posts = await postsQuery
            .orderBy("post.id", "DESC")
            .take(limit)
            .getMany();

        user.posts = posts;

        const cleanUser = plainToInstance(UserProfileResponseDto, user, {
            excludeExtraneousValues: true,
        });

        const nextCursor = posts.length > 0 ? posts[posts.length - 1].id : null;

        return {
            data: cleanUser,
            meta: {
                next_cursor: nextCursor,
                has_more: posts.length === limit,
            },
        };
    }

    // PATCH http://localhost/users/:id
    async update(
        targetUserId: number,
        currentUserId: number,
        updateUserDto: UpdateUserDto,
    ) {
        if (targetUserId !== currentUserId) {
            throw new ForbiddenException(
                "You can only update your own profile",
            );
        }

        const user = await this.usersRepo.findOneBy({ id: targetUserId });
        if (!user) throw new NotFoundException("User not found");
        Object.assign(user, updateUserDto);
        const updatedUser = await this.usersRepo.save(user);

        return plainToInstance(UserResponseDto, updatedUser, {
            excludeExtraneousValues: true,
        });
    }

    // DELETE http://localhost/users/:id
    async remove(targetUserId: number, currentUserId: number) {
        if (targetUserId !== currentUserId) {
            throw new ForbiddenException(
                "You can only delete your own profile",
            );
        }

        const user = await this.usersRepo.findOneBy({ id: targetUserId });
        if (!user) throw new NotFoundException("User not found");

        await this.usersRepo.softDelete(targetUserId);
        return { message: "User deleted successfully" };
    }

    // POST http://localhost/users/restore/:id
    async restoreUser(id: number) {
        const result = await this.usersRepo
            .createQueryBuilder()
            .update(User)
            .set({ deleted_at: () => "NULL" })
            .where("id = :id", { id })
            .andWhere("deleted_at IS NOT NULL")
            .execute();

        if (result.affected === 1) {
            return { message: "User restored successfully" };
        }

        const user = await this.usersRepo.findOne({
            where: { id },
            withDeleted: true,
        });

        if (!user) {
            throw new NotFoundException(`User with id: ${id} was not found`);
        } else {
            throw new BadRequestException(
                "User is already active and not deleted",
            );
        }
    }

    // PATCH http://localhost/users/profile-image
    async updateProfileImage(userId: number, newFilename: string) {
        const user = await this.usersRepo.findOne({ where: { id: userId } });
        if (!user) {
            throw new NotFoundException("User not found");
        }
        if (user.deleted_at !== null) {
            throw new NotFoundException("User is deleted");
        }
        if (user.profileImage) {
            const oldImagePath = path.join(
                process.cwd(),
                "uploads/profile-pictures",
                user.profileImage,
            );

            try {
                await fs.unlink(oldImagePath);
            } catch {
                console.warn(
                    `Could not find old image to delete: ${oldImagePath}`,
                );
            }
        }

        user.profileImage = newFilename;
        await this.usersRepo.save(user);

        return {
            message: "Profile image updated successfully",
            image: newFilename,
        };
    }
}
