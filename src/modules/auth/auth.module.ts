import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { OTPModel } from 'src/DB';
import { OTPRepository } from 'src/DB/repository/otp.repository';
import { SecurityService, SharedAuthenticationModule } from 'src/common';

@Module({
  imports: [SharedAuthenticationModule, OTPModel],
  controllers: [AuthController],
  providers: [AuthService, OTPRepository, SecurityService],
})
export class AuthModule {}
