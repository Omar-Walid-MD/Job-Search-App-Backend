import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { compareHash, generateHash, IUser, LoginCredentialsResponse, OTPTypeEnum, ProviderEnum, TokenEnum } from "src/common";
import { User, UserDocument } from "src/DB/model";
import { ConfirmEmailBodyDTO, GmailBodyDTO, LoginBodyDTO, RefreshTokenBodyDTO, ResendConfirmEmailBodyDTO, ResetForgotPasswordBodyDTO, SendForgotPasswordBodyDTO, SignupBodyDTO, VerifyForgotPasswordBodyDTO } from "./dto/auth.dto";
import { OTPRepository, UserRepository } from "src/DB";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import { createNumericalOtp } from "src/common/utils";
import { Types } from "mongoose";
import { TokenService } from "src/common/utils/security/token.service";
import { Cron, CronExpression } from "@nestjs/schedule";

@Injectable()
export class AuthService
{
    constructor(
        private readonly userRepository: UserRepository,
        private readonly otpRepository: OTPRepository,
        private readonly tokenService: TokenService
    ){}

    private async createConfirmEmailOtp(userId: Types.ObjectId)
    {
        await this.otpRepository.create({
            data: [{
                code: createNumericalOtp(),
                expiresIn: new Date(Date.now()+10*60*1000),
                createdBy: userId,
                type: OTPTypeEnum.ConfirmEmail
            }]
        });
    }

    async signup(data:SignupBodyDTO): Promise<string>
    {
        const {email, password, firstName, lastName, mobileNumber, DOB, gender} = data;
        const checkUserExist = await this.userRepository.findOne({
            filter: {email}
        });

        if(checkUserExist)
        {
            throw new ConflictException("Email already exists");
        }

        const [user] = await this.userRepository.create({
            data: [{
                firstName,
                lastName,
                mobileNumber,
                DOB,
                gender,
                email,
                password
            }]
        });

        if(!user)
        {
            throw new BadRequestException("Failed to signup this account. Please try again later");
        }

        await this.createConfirmEmailOtp(user._id);

        return "Done";
    }

    login = async (data: LoginBodyDTO): Promise<LoginCredentialsResponse> =>
    {
        const {email, password} = data;
        const user = await this.userRepository.findOne({
            filter: {
                email,
                provider: ProviderEnum.SYSTEM,
                confirmEmail: {$exists:true}
            }
        });

        if(!user)
        {
            throw new NotFoundException("Invalid Login data");
        }
        
        if(!await compareHash(password,user.password))
        {
            throw new NotFoundException("Invalid Login data");
        }
 
        return await this.tokenService.createLoginCredentials(user as UserDocument);

    };

    private async verifyGmailAccount(idToken: string): Promise<TokenPayload>
    {
        const client = new OAuth2Client();
        
        const ticket = await client.verifyIdToken({
            idToken,
            audience: (process.env.WEB_CLIENT_IDS as string).split(",") || [],  // Specify the WEB_CLIENT_ID of the app that accesses the backend
        });
        const payload = ticket.getPayload();

        if(!payload?.email_verified)
        {
            throw new BadRequestException("Failed to verify this google account");
        }

        return payload;
    }

    loginWithGmail = async (data:GmailBodyDTO): Promise<{access_token:string;refresh_token:string;}> => {

        const {email}: Partial<TokenPayload> = await this.verifyGmailAccount(data.idToken);

        const user = await this.userRepository.findOne({
            filter: {
                email,
                provider: ProviderEnum.GOOGLE
            },
        });

        if(!user)
        {
            throw new NotFoundException("Not registered account or registered with another provider");
        }

        return await this.tokenService.createLoginCredentials(user as UserDocument);
    }

    signupWithGmail = async (data:GmailBodyDTO): Promise<{access_token:string;refresh_token:string;}> => {

        const {email, family_name, given_name, picture}: Partial<TokenPayload> = await this.verifyGmailAccount(data.idToken);

        const user = await this.userRepository.findOne({
            filter: {email},
        });

        if(user)
        {
            if(user.provider === ProviderEnum.GOOGLE)
            {
                return await this.loginWithGmail(data);
            }
            throw new ConflictException(`Email exists with another provider: ${user.provider}`);
        }

        const [newUser] = await this.userRepository.create({
            data: [{
                email: email as string,
                firstName:given_name as string,
                lastName: family_name as string,
                isConfirmed: true,
                provider: ProviderEnum.GOOGLE
            }]
        }) || [];

        if(!newUser) throw new BadRequestException("Faile to signup with Gmail. Please try again later.");

        return await this.tokenService.createLoginCredentials(newUser);
    }


    confirmEmail = async (data: ConfirmEmailBodyDTO): Promise<string> =>
    {
        const {email, code} = data;

        const user = await this.userRepository.findOne({
            filter: {
                email,
                isConfirmed: {
                    $exists: false
                }
            },
            options: {
                populate: [{
                    path:"otp",
                    match:{
                        type:OTPTypeEnum.ConfirmEmail
                    }
                }]
            }
        });

        if(!user) throw new NotFoundException("Failed to find matching account");

        const validOtps = user.otp?.filter((otp)=>otp.expiresIn.getTime() >= Date.now());

        if(!validOtps?.length || !(await compareHash(code,validOtps[0].code)))
        {
            throw new BadRequestException("Invalid or Expired OTP");
        }
        
        user.isConfirmed = true;
        await user.save();
        await this.otpRepository.deleteOne({
            filter:{_id:user.otp[0]._id}
        });


        return "Done";

    };


    resendConfirmEmail = async (data: ResendConfirmEmailBodyDTO) => {

        const {email} = data;
        const user = await this.userRepository.findOne({
            filter: {
                email,
                isConfirmed: {
                    $exists: false
                }
            },
            options: {
                populate: [{path:"otp",match:{
                    type:OTPTypeEnum.ConfirmEmail
                }}]
            }
        });

        if(!user) throw new NotFoundException("Failed to find matching account");

        if(user.otp?.length && user.otp?.find((otp)=>otp.expiresIn.getTime() >= Date.now()))
        {
            throw new NotFoundException("Sorry we cannot create new OTP while there is still a valid OTP");
        }

        await this.createConfirmEmailOtp(user._id);

        return "Done";

    };

    sendForgotPasswordCode = async (data: SendForgotPasswordBodyDTO): Promise<string> =>
    {
        const {email} = data;
        const user = await this.userRepository.findOne({
            filter: {
                email,
                provider: ProviderEnum.SYSTEM,
                isConfirmed: {$exists: true}
            },
            options: {
                populate: [{path:"otp",match:{
                    type:OTPTypeEnum.ForgotPassword
                }}]
            }
        });

        if(!user)
        {
            throw new NotFoundException("Invalid account");
        }

        if(user.otp?.length && user.otp?.find((otp)=>otp.expiresIn.getTime() >= Date.now()))
        {
            throw new NotFoundException("Sorry we cannot create new OTP while there is still a valid OTP");
        }

        await this.otpRepository.create({
            data: [{
                code: createNumericalOtp(),
                expiresIn: new Date(Date.now()+10*60*1000),
                createdBy: user._id,
                type: OTPTypeEnum.ForgotPassword

            }]
        });

        return "Done";

    };

    resetForgotPassword = async (data: ResetForgotPasswordBodyDTO): Promise<string> =>
    {
        const {code, email, password} = data;
        const user = await this.userRepository.findOne({
            filter: {
                email,
                provider: ProviderEnum.SYSTEM,
                isConfirmed: {$exists: true}
            },
            options: {
                populate: [{path:"otp",match:{type:OTPTypeEnum.ForgotPassword}}]
            }
        });

        if(!user)
        {
            throw new NotFoundException("Invalid account");
        }

        const validOtps = user.otp?.filter((otp)=>otp.expiresIn.getTime() >= Date.now());

        if(!validOtps?.length || !(await compareHash(code,validOtps[0].code)))
        {
            throw new BadRequestException("Invalid OTP");
        }
        
        await this.otpRepository.deleteOne({
            filter:{_id:validOtps[0]._id}
        });

        const result = await this.userRepository.updateOne({
            filter: {email},
            update: {
                changeCredentialsTime: new Date(),
                password
            }
        });

        if(!result.matchedCount)
        {
            throw new BadRequestException("Failed to reset password");
        }

        return "Done";
    };

    async refreshToken(body: RefreshTokenBodyDTO)
    {
        const decoded = await this.tokenService.decodeToken({
            authorization: body.refreshToken,
            tokenType: TokenEnum.refresh
        })

        if(!decoded)
        {
            throw new BadRequestException("Invalid refresh token");
        }

        return await this.tokenService.createLoginCredentials(decoded.user as UserDocument);
    }

    //9. CRON Job for Deleting Expired OTP Codes
    @Cron(CronExpression.EVERY_6_HOURS)
    async deleteExpiredTokens() {
        await this.otpRepository.deleteMany({
            filter: {
                expiresIn: {$lte: new Date()}
            }
        });
        console.log("Deleted expired tokens!");
    }
}