import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    Query,
    Req,
    UseGuards,
    UseInterceptors,
    UploadedFile,
    ParseIntPipe,
    BadRequestException,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
    ApiOkResponse,
    ApiUnauthorizedResponse,
    ApiForbiddenResponse,
} from "@nestjs/swagger";

import { UsersService } from "./users.service";
import { UpdateUserDto } from "./dto/user-update.dto";
import { UserProfileResponseDto } from "./dto/user-profile-response.dto";
import { PaginationQueryDto } from "../common/dto/pagination-query.dto";
import { CursorQueryDto } from "../common/dto/cursor-query.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { OptionalJwtAuthGuard } from "../auth/optional-jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { Role } from "../common/enums/role.enum";
import { multerProfileConfig } from "../common/utils/file-upload.util";
import type { AuthRequest } from "../common/types/auth-request.interface";

@ApiTags("Users")
@Controller("users")
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    // GET http://localhost/users
    @ApiOperation({ summary: "Get all users with pagination" })
    @Get()
    findAll(@Query() paginationQueryDto: PaginationQueryDto) {
        return this.usersService.findAll(paginationQueryDto);
    }

    // GET http://localhost/users/:id
    @ApiOperation({
        summary: "Get a single user profile (with posts)",
        description:
            "🛡️ **Authentication is OPTIONAL:** \n- If no token is provided: Returns the user profile with only **PUBLIC** posts.\n- If token is provided: Returns the user profile and includes **PRIVATE** posts (only if the requester is the owner).",
    })
    @ApiBearerAuth()
    @ApiOkResponse({
        description: "Profile retrieved successfully",
        type: UserProfileResponseDto,
    })
    @ApiUnauthorizedResponse({
        description:
            "Returned if a guest tries to access a purely private resource without a token.",
    })
    @ApiForbiddenResponse({
        description:
            "Returned if a logged-in user tries to view someone else's private posts.",
    })
    @UseGuards(OptionalJwtAuthGuard)
    @Get(":id")
    findOne(
        @Param("id", ParseIntPipe) id: number,
        @Req() req: AuthRequest,
        @Query() cursorQueryDto: CursorQueryDto,
    ) {
        const currentUserId = req.user?.userId;
        return this.usersService.findOne(id, currentUserId, cursorQueryDto);
    }

    // PATCH http://localhost/users/profile-image
    @ApiOperation({ summary: "Upload profile picture" })
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor("profileImage", multerProfileConfig))
    @Patch("profile-image")
    uploadProfileImage(
        @Req() req: Request,
        @UploadedFile() file: Express.Multer.File,
    ) {
        if (!file) {
            throw new BadRequestException(
                "No file uploaded or invalid file type",
            );
        }

        const requestWithUser = req as Request & { user: { userId: number } };
        const user = requestWithUser.user;

        return this.usersService.updateProfileImage(user.userId, file.filename);
    }

    // PATCH http://localhost/users/:id
    @ApiOperation({ summary: "Update an existing user" })
    @UseGuards(JwtAuthGuard)
    @Patch(":id")
    update(
        @Param("id", ParseIntPipe) id: number,
        @Body() updateUserDto: UpdateUserDto,
        @Req() req: AuthRequest,
    ) {
        return this.usersService.update(id, req.user.userId, updateUserDto);
    }

    // DELETE http://localhost/users/:id
    @ApiOperation({ summary: "Delete user by ID" })
    @UseGuards(JwtAuthGuard)
    @Delete(":id")
    remove(@Param("id", ParseIntPipe) id: number, @Req() req: AuthRequest) {
        return this.usersService.remove(id, req.user.userId);
    }

    // POST http://localhost/users/restore/:id
    @ApiOperation({ summary: "Restore deleted user" })
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @Post("/restore/:id")
    restoreUser(@Param("id", ParseIntPipe) id: number) {
        return this.usersService.restoreUser(id);
    }
}
