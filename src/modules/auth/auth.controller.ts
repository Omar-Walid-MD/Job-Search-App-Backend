import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ConfirmEmailBodyDTO, GmailBodyDTO, LoginBodyDTO, RefreshTokenBodyDTO, ResendConfirmEmailBodyDTO, ResetForgotPasswordBodyDTO, SendForgotPasswordBodyDTO, SignupBodyDTO, VerifyForgotPasswordBodyDTO } from './dto/auth.dto';
import { IResponse } from 'src/common';
import { successResponse } from 'src/common';
import { LoginResponse } from './entities/auth.entity';

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService
    ) { }


    //1. Sign Up
    @HttpCode(201)
    @Post("/signup")
    async signup(
        @Body()
        body: SignupBodyDTO
    ): Promise<IResponse> {
        await this.authService.signup(body);
        return successResponse();
    }

    //2. confirm Email OTP
    @HttpCode(HttpStatus.OK)
    @Patch("/confirm-email")
    async confirmEmail(@Body() body: ConfirmEmailBodyDTO): Promise<IResponse> {
        await this.authService.confirmEmail(body);
        return successResponse();
    }

    @HttpCode(HttpStatus.OK)
    @Patch("/resend-confirm-email")
    async resendConfirmEmail(@Body() body: ResendConfirmEmailBodyDTO): Promise<IResponse> {
        await this.authService.resendConfirmEmail(body);
        return successResponse();
    }

    //3. Sign In (only system provider)
    @HttpCode(HttpStatus.OK)
    @Post("/login")
    async login(@Body() body: LoginBodyDTO): Promise<IResponse<LoginResponse>> {
        const credentials = await this.authService.login(body);
        return successResponse<LoginResponse>({ data: { credentials } });
    }

    //4. signup with google
    @HttpCode(HttpStatus.OK)
    @Post("/signup-gmail")
    async signupGmail(@Body() body: GmailBodyDTO): Promise<IResponse<LoginResponse>> {
        const credentials = await this.authService.signupWithGmail(body);
        return successResponse<LoginResponse>({ data: { credentials } });
    }

    //5. Login with google
    @HttpCode(HttpStatus.OK)
    @Post("/login-gmail")
    async loginGmail(@Body() body: GmailBodyDTO): Promise<IResponse<LoginResponse>> {
        const credentials = await this.authService.loginWithGmail(body);
        return successResponse<LoginResponse>({ data: { credentials } });
    }

    //6. Send OTP for Forget password
    @HttpCode(201)
    @Patch("/send-forgot-password")
    async sendForgotPasswordCode(@Body() body: SendForgotPasswordBodyDTO): Promise<IResponse> {
        await this.authService.sendForgotPasswordCode(body);
        return successResponse();
    }



    //7. Reset password
    @HttpCode(201)
    @Patch("/reset-forgot-password")
    async resetForgotPassword(@Body() body: ResetForgotPasswordBodyDTO): Promise<IResponse> {
        await this.authService.resetForgotPassword(body);
        return successResponse();
    }

    //8. Refresh token
    @HttpCode(200)
    @Get("/refresh-token")
    async refreshToken(@Body() body: RefreshTokenBodyDTO): Promise<IResponse<LoginResponse>> {
        const credentials = await this.authService.refreshToken(body);
        return successResponse<LoginResponse>({ data: { credentials } });
    }

    //9. CRON Job for Deleting Expired OTP Codes -> auth.service.ts

}
