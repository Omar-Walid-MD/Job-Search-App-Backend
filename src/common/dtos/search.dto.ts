import { Type } from "class-transformer";
import { IsInt, IsOptional, IsPositive, IsString } from "class-validator";

export class GetAllQueryDTO
{
    @Type(()=>Number)
    @IsInt()
    @IsPositive()
    @IsOptional()
    page: number;

    @Type(()=>Number)
    @IsInt()
    @IsPositive()
    @IsOptional()
    size: number;

    @IsString()
    @IsOptional()
    search: string;
}
