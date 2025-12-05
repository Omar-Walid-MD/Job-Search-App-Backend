import { IsDateString, IsEnum, IsMongoId, IsNotEmpty, IsOptional, IsString, IsStrongPassword, Length } from "class-validator";
import { ContainField, GenderEnum, IsMatch } from "src/common";

@ContainField()
export class UpdateUserDTO
{
    @Length(2,50,{message:"Username min length is 2 and max length is 50"})
    @IsNotEmpty()
    @IsString()
    @IsOptional()
    firstName: string;

    @Length(2,50,{message:"Username min length is 2 and max length is 50"})
    @IsNotEmpty()
    @IsString()
    @IsOptional()
    lastName: string;

    @IsNotEmpty()
    @IsString()
    @IsOptional()
    mobileNumber: string;

    @IsDateString()
    @IsOptional()
    DOB: Date;

    @IsEnum(GenderEnum)
    @IsNotEmpty()
    @IsOptional()
    @IsString()
    @IsOptional()
    gender: GenderEnum;
}

export class GetUserParamDTO
{
    @IsMongoId()
    @IsString()
    userId: string;
}

export class UpdatePasswordDTO
{
    @IsNotEmpty()
    @IsString()
    password: string;

    @IsMatch(["password"],{message:"Password mismatch"})
    confirmPassword: string;

    @IsStrongPassword()
    @IsNotEmpty()
    @IsString()
    newPassword: string;
}