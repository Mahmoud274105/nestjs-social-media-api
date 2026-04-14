import { IsOptional, IsInt, Min, Max } from "class-validator";
import { Type } from "class-transformer";
import { ApiPropertyOptional } from "@nestjs/swagger";
export class CursorQueryDto {
    @ApiPropertyOptional({
        description:
            "The ID of the last fetched item. Leave empty for the first page.",
        minimum: 1,
    })
    @Type(() => Number)
    @IsOptional()
    @IsInt()
    lastId?: number;

    @ApiPropertyOptional({
        description: "Number of items to return per page (Max: 50)",
        default: 10,
        minimum: 1,
        maximum: 50,
    })
    @Type(() => Number)
    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(50)
    limit: number = 10;
}
