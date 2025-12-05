import { IsDateString, IsEmail, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsStrongPassword, Length, Matches, ValidateIf } from "class-validator";
import { GenderEnum, IsMatch, RoleEnum } from "src/common";
import { BanQueryEnum } from "src/common/enums/admin.enum";

export class BanQueryDTO
{
    @IsEnum(BanQueryEnum)
    @IsOptional()
    @IsString()
    action: string; 
}