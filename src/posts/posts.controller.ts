import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    Req,
    ParseIntPipe,
    Query,
    UseInterceptors,
} from "@nestjs/common";
import { CacheInterceptor, CacheTTL } from "@nestjs/cache-manager";
import { ApiTags, ApiOperation } from "@nestjs/swagger";

import { PostsService } from "./posts.service";
import { CreatePostDto } from "./dto/create-post.dto";
import { UpdatePostDto } from "./dto/update-post.dto";
import { CursorQueryDto } from "../common/dto/cursor-query.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { OptionalJwtAuthGuard } from "../auth/optional-jwt-auth.guard";
import type { AuthRequest } from "../common/types/auth-request.interface";
@ApiTags("posts")
@Controller("posts")
export class PostsController {
    constructor(private readonly postsService: PostsService) {}

    // POST http://localhost/posts
    @ApiOperation({ summary: "Create new post" })
    @UseGuards(JwtAuthGuard)
    @Post()
    create(
        @Body()
        body: CreatePostDto,
        @Req() req: AuthRequest,
    ) {
        const userId = req.user.userId;
        return this.postsService.create(body, userId);
    }

    // GET http://localhost/posts
    @ApiOperation({ summary: "Get all posts with pagination" })
    @UseInterceptors(CacheInterceptor)
    @CacheTTL(600000)
    @Get()
    findAll(@Query() cursorQueryDto: CursorQueryDto) {
        return this.postsService.findAll(cursorQueryDto);
    }

    // GET http://localhost/posts/:id
    @ApiOperation({ summary: "Get a single post by ID" })
    @UseGuards(OptionalJwtAuthGuard)
    @Get(":id")
    findOne(@Param("id", ParseIntPipe) id: number, @Req() req: AuthRequest) {
        const currentUserId = req.user?.userId;
        return this.postsService.findOne(id, currentUserId);
    }

    // PATCH http://localhost/posts/:id
    @ApiOperation({ summary: "Update an existing post by ID" })
    @UseGuards(JwtAuthGuard)
    @Patch(":id")
    update(
        @Param("id", ParseIntPipe) id: number,
        @Body() body: UpdatePostDto,
        @Req() req: AuthRequest,
    ) {
        return this.postsService.update(id, req.user.userId, body);
    }

    // DELETE http://localhost/posts/:id
    @ApiOperation({ summary: "Delete existing post by ID" })
    @UseGuards(JwtAuthGuard)
    @Delete(":id")
    remove(@Param("id", ParseIntPipe) id: number, @Req() req: AuthRequest) {
        return this.postsService.remove(id, req.user.userId);
    }
}
