import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, HttpStatus, Query, ValidationPipe, UsePipes } from '@nestjs/common';
import { AdminService } from './admin.service';
import { BanQueryDTO } from './dto/admin.dto';
import { Auth, IResponse, RoleEnum } from 'src/common';
import { successResponse } from 'src/common';
import { GetUserParamDTO } from '../user/dto/user.dto';
import { CompanyParamDTO } from '../company/dto/company.dto';

@UsePipes(
  new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true})
)
@Auth([RoleEnum.admin])
@Controller('admin')
export class AdminController {
    constructor(
        private readonly adminService: AdminService
    ){}

    //1. Use graphQL to display all data -> admin.resolver

    //2. Ban or unbanned specific user
    @Patch("user/:userId/ban")
    async banUser(
        @Param() param: GetUserParamDTO,
        @Query() query: BanQueryDTO
    )
    {
        await this.adminService.banUser(param,query);
        return successResponse();
    }

    //3. Ban or unbanned specific company
    @Patch("company/:companyId/ban")
    async banCompany(
        @Param() param: CompanyParamDTO,
        @Query() query: BanQueryDTO
    )
    {
        await this.adminService.banCompany(param,query);
        return successResponse();
    }

    //4. Approve company
    @Patch("company/:companyId/approve")
    async approveCompany(
        @Param() param: CompanyParamDTO
    )
    {
        await this.adminService.approveCompany(param);
        return successResponse();
    }


}
