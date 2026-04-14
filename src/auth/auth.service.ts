import {
    Injectable,
    BadRequestException,
    UnauthorizedException,
    Inject,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ConfigService } from "@nestjs/config";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { JwtService } from "@nestjs/jwt";
import { Repository } from "typeorm";
import type { Cache } from "cache-manager";
import * as bcrypt from "bcrypt";
import { plainToInstance } from "class-transformer";

import { User } from "../users/entities/user.entity";
import { CreateUserDto } from "../users/dto/user-create.dto";
import { UserResponseDto } from "../users/dto/user-response.dto";

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly usersRepo: Repository<User>,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        @Inject(CACHE_MANAGER)
        private readonly cacheManager: Cache,
    ) {}

    // POST     http://localhost/auth/register
    async register(createUserDto: CreateUserDto) {
        const userExists = await this.usersRepo.existsBy({
            email: createUserDto.email,
        });
        if (userExists) {
            throw new BadRequestException("Email already exists");
        }
        const saltRounds = this.configService.get<number>(
            "BCRYPT_SALT_ROUNDS",
            10,
        );
        const hashedPassword = await bcrypt.hash(
            createUserDto.password,
            saltRounds,
        );
        const user = this.usersRepo.create({
            ...createUserDto,
            password: hashedPassword,
        });
        const registeredUser = await this.usersRepo.save(user);
        return plainToInstance(UserResponseDto, registeredUser, {
            excludeExtraneousValues: true,
        });
    }

    // POST     http://localhost/auth/login
    async login(email: string, password: string) {
        const user = await this.usersRepo.findOneBy({ email });

        if (!user) {
            throw new UnauthorizedException("Invalid credentials");
        }
        if (user.deleted_at !== null) {
            throw new UnauthorizedException("Invalid credentials");
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            throw new UnauthorizedException("Invalid credentials");
        }

        const payload = { sub: user.id, email: user.email, role: user.role };

        const token = this.jwtService.sign(payload);

        return {
            access_token: token,
        };
    }
    // POST     http://localhost/auth/logout
    async logout(token: string) {
        try {
            const decoded = this.jwtService.decode<{ exp: number } | null>(
                token,
            );

            if (!decoded || !decoded.exp) {
                throw new BadRequestException("Invalid token format");
            }
            const expiresInMs = decoded.exp * 1000 - Date.now();
            if (expiresInMs > 0) {
                await this.cacheManager.set(
                    `blacklist_${token}`,
                    true,
                    expiresInMs,
                );
            }

            return { message: "Logged out successfully" };
        } catch {
            throw new BadRequestException("Invalid token");
        }
    }
}
