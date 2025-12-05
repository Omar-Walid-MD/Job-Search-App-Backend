import { IsDateString, IsEmail, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsStrongPassword, Length, Matches, ValidateIf } from "class-validator";
import { GenderEnum, IsMatch, RoleEnum } from "src/common";

export class LoginBodyDTO
{
    @IsEmail()
    email:string;

    @IsStrongPassword()
    password:string;
}

export class SignupBodyDTO extends LoginBodyDTO {

    @Length(2,50,{message:"Username min length is 2 and max length is 50"})
    @IsNotEmpty()
    @IsString()
    firstName: string;

    @Length(2,50,{message:"Username min length is 2 and max length is 50"})
    @IsNotEmpty()
    @IsString()
    lastName: string;

    @IsNotEmpty()
    @IsString()
    mobileNumber: string;

    @IsDateString()
    DOB: Date;

    @IsEnum(GenderEnum)
    @IsNotEmpty()
    @IsOptional()
    @IsString()
    gender: GenderEnum;

    @ValidateIf((data:SignupBodyDTO)=>{
        return Boolean(data.password)
    })

    @IsMatch(["password"],{message:"Password mismatch"})
    confirmPassword: string;
}

export class ResendConfirmEmailBodyDTO
{
    @IsEmail()
    email:string;
}

export class ConfirmEmailBodyDTO extends ResendConfirmEmailBodyDTO
{
    @Matches(/^\d{6}$/)
    @IsString()
    code:string;
}



export class SendForgotPasswordBodyDTO extends ResendConfirmEmailBodyDTO
{

}

export class VerifyForgotPasswordBodyDTO extends ConfirmEmailBodyDTO
{
    
}

export class ResetForgotPasswordBodyDTO extends VerifyForgotPasswordBodyDTO
{
    @IsStrongPassword()
    password:string;

    @IsMatch(["password"],{message:"Password mismatch"})
    confirmPassword: string;
}

export class RefreshTokenBodyDTO
{
    @IsNotEmpty()
    @IsString()
    refreshToken: string;
}

export class GmailBodyDTO
{
    @IsNotEmpty()
    @IsString()
    idToken:string;
}