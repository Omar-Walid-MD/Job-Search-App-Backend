import { Type } from "class-transformer";
import { ArrayMinSize, IsArray, IsDateString, IsEmail, IsEnum, IsInt, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, IsStrongPassword, Length, Max, Min } from "class-validator";
import { Types } from "mongoose";
import { ContainField, GenderEnum, IsMatch } from "src/common";

export class AddCompanyBodyDTO
{
    @Length(2,50,{message:"Company name min length is 2 and max length is 50"})
    @IsNotEmpty()
    @IsString()
    companyName: string;

    @IsEmail()
    @IsNotEmpty()
    @IsString()
    companyEmail: string;

    @IsNotEmpty()
    @IsString()
    address: string;

    @IsNotEmpty()
    @IsString()
    description: string;

    @IsNotEmpty()
    @IsString()
    industry: string;

    @Max(1000)
    @Min(2)
    @IsPositive()
    @IsInt()
    @IsNumber()
    @Type(()=>Number)
    numberOfEmployees: number;

    @ArrayMinSize(1)
    @Type(() => String)
    @IsArray()
    HR?: String[] | Types.ObjectId[];
}

@ContainField()
export class UpdateCompanyBodyDTO
{
    @Length(2,50,{message:"Company name min length is 2 and max length is 50"})
    @IsNotEmpty()
    @IsString()
    @IsOptional()
    companyName: string;

    @IsEmail()
    @IsNotEmpty()
    @IsString()
    @IsOptional()
    companyEmail: string;

    @IsNotEmpty()
    @IsString()
    @IsOptional()
    address: string;

    @IsNotEmpty()
    @IsString()
    @IsOptional()
    description: string;

    @IsNotEmpty()
    @IsString()
    @IsOptional()
    industry: string;

    @Max(1000)
    @Min(2)
    @IsPositive()
    @IsInt()
    @IsNumber()
    @IsOptional()
    @Type(()=>Number)
    numberOfEmployees: number;

    @ArrayMinSize(1)
    @Type(() => String)
    @IsArray()
    HR?: String[] | Types.ObjectId[];

}

export class CompanyParamDTO
{
    @IsMongoId()
    companyId: string;
}