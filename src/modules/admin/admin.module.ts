import { Module } from '@nestjs/common';
import { CompanyModel, CompanyRepository, UserModel, UserRepository } from 'src/DB';
import { SecurityService, SharedAuthenticationModule } from 'src/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { AdminResolver } from './admin.resolver';

@Module({
  imports: [SharedAuthenticationModule, UserModel, CompanyModel],
  controllers: [AdminController],
  providers: [AdminService, UserRepository, CompanyRepository, SecurityService, AdminResolver],
})
export class AdminModule {}
