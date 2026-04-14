import { IsOptional, IsInt, Min, Max } from "class-validator";
import { Type } from "class-transformer";
import { ApiPropertyOptional } from "@nestjs/swagger";
export class PaginationQueryDto {
    @ApiPropertyOptional({
        description: "Number of items to return per page",
        default: 10,
        minimum: 1,
    })
    @Type(() => Number)
    @IsOptional()
    @IsInt()
    @Min(1)
    page: number = 1;

    @ApiPropertyOptional({
        description: "Number of items to return",
        default: 10,
        minimum: 1,
        maximum: 100,
    })
    @Type(() => Number)
    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(100)
    limit: number = 10;
}
