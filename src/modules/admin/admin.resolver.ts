import { UsePipes, ValidationPipe } from "@nestjs/common";
import { Query, Resolver } from "@nestjs/graphql";
import { AdminService } from "./admin.service";
import { AllDataResponse } from "./entities/admin.entity";
import { Auth, RoleEnum } from "src/common";

@UsePipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true}))
@Auth([RoleEnum.admin])
@Resolver(()=>String)
export class AdminResolver
{
    constructor(private readonly adminService: AdminService){}

    @Query(() => String)
    sayHello(): string {
        return 'Hello World!';
    }

    @Query(() => AllDataResponse)
    async getAllData(): Promise<AllDataResponse> {
        const result = await this.adminService.getAllData();
        return result;
    }
}