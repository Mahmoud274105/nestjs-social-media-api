import { Injectable, UnauthorizedException, Inject } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ConfigService } from "@nestjs/config";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { ExtractJwt, Strategy } from "passport-jwt";
import type { Cache } from "cache-manager";
import type { Request } from "express";

import type { JwtPayload } from "../common/types/jwt-payload.interface";
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        private readonly config: ConfigService,
        @Inject(CACHE_MANAGER)
        private readonly cacheManager: Cache,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: config.get<string>("JWT_SECRET") || "fallbackSecret",
            passReqToCallback: true,
        });
    }

    async validate(req: Request, payload: JwtPayload) {
        const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req);

        if (!token) {
            throw new UnauthorizedException("Token not found");
        }

        const isBlacklisted = await this.cacheManager.get(`blacklist_${token}`);
        if (isBlacklisted) {
            throw new UnauthorizedException(
                "This token has been revoked (Logged out)",
            );
        }

        return {
            userId: payload.sub,
            email: payload.email,
            role: payload.role,
        };
    }
}
