import { Type } from "class-transformer";
import { ArrayMinSize, IsArray, IsBoolean, IsDateString, IsEmail, IsEnum, IsInt, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, IsStrongPassword, Length, Max, Min } from "class-validator";
import { ContainField, GenderEnum, GetAllQueryDTO, IsMatch, JobLocationEnum, JobSeniorityLevelEnum, JobWorkingTimeEnum } from "src/common";

export class AddJobBodyDTO
{
    @IsNotEmpty()
    @IsString()
    jobTitle: string;

    @IsNotEmpty()
    @IsString()
    @IsEnum(JobLocationEnum)
    jobLocation: JobLocationEnum;

    @IsNotEmpty()
    @IsString()
    @IsEnum(JobWorkingTimeEnum)
    workingTime: JobWorkingTimeEnum;

    @IsNotEmpty()
    @IsString()
    @IsEnum(JobSeniorityLevelEnum)
    seniorityLevel: JobSeniorityLevelEnum;

    @IsNotEmpty()
    @IsString()
    jobDescription: string;

    @ArrayMinSize(1)
    @IsArray()
    @Type(() => String)
    technicalSkills: string[];

    @ArrayMinSize(1)
    @IsArray()
    @Type(() => String)
    softSkills: string[];
}

@ContainField()
export class UpdateJobBodyDTO
{
    @IsNotEmpty()
    @IsString()
    @IsOptional()
    jobTitle: string;

    @IsNotEmpty()
    @IsString()
    @IsEnum(JobLocationEnum)
    @IsOptional()
    jobLocation: JobLocationEnum;

    @IsNotEmpty()
    @IsString()
    @IsEnum(JobWorkingTimeEnum)
    @IsOptional()
    workingTime: JobWorkingTimeEnum;

    @IsNotEmpty()
    @IsString()
    @IsEnum(JobSeniorityLevelEnum)
    @IsOptional()
    seniorityLevel: JobSeniorityLevelEnum;

    @IsNotEmpty()
    @IsString()
    @IsOptional()
    jobDescription: string;

    @ArrayMinSize(1)
    @IsArray()
    @Type(() => String)
    @IsOptional()
    technicalSkills: string[];

    @ArrayMinSize(1)
    @IsArray()
    @Type(() => String)
    @IsOptional()
    softSkills: string[];

    @IsBoolean()
    @IsOptional()
    closed: Boolean;
}


export class JobParamDTO
{
    @IsMongoId()
    jobId: string;
}

export class ApplicationParamDTO
{
    @IsMongoId()
    applicationId: string;
}

export class GetFilteredQueryDTO extends GetAllQueryDTO
{
    @IsEnum(JobWorkingTimeEnum)
    @IsString()
    @IsOptional()
    workingTime: JobWorkingTimeEnum;

    @IsEnum(JobLocationEnum)
    @IsString()
    @IsOptional()
    jobLocation: JobLocationEnum;


    @IsEnum(JobSeniorityLevelEnum)
    @IsString()
    @IsOptional()
    seniorityLevel: JobSeniorityLevelEnum;

    @IsString()
    @IsOptional()
    jobTitle: string;

    @IsString()
    @IsOptional()
    technicalSkills: string; //skills separated by commas
}
