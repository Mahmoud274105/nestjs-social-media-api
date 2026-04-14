import {
    Controller,
    Post,
    Body,
    UseGuards,
    Req,
    BadRequestException,
} from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { ApiTags, ApiOperation } from "@nestjs/swagger";
import type { Request } from "express";

import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "./jwt-auth.guard";
import { CreateUserDto } from "../users/dto/user-create.dto";
import { LoginDto } from "./dto/login.dto";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    // POST     http://localhost/auth/register
    @ApiOperation({ summary: "Create new user" })
    @Post("register")
    register(@Body() createUserDto: CreateUserDto) {
        return this.authService.register(createUserDto);
    }

    // POST     http://localhost/auth/login
    @ApiOperation({ summary: "Login user and get access token" })
    @Throttle({ default: { limit: 3, ttl: 60000 } })
    @Post("login")
    login(
        @Body()
        body: LoginDto,
    ) {
        return this.authService.login(body.email, body.password);
    }

    // POST     http://localhost/auth/logout
    @ApiOperation({ summary: "Login user and revoke access token" })
    @UseGuards(JwtAuthGuard)
    @Post("logout")
    async logout(@Req() req: Request) {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            throw new BadRequestException("Token is missing");
        }
        return this.authService.logout(token);
    }
}
