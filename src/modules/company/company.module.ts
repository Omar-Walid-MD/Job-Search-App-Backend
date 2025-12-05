import { MiddlewareConsumer, Module } from "@nestjs/common";
import { CompanyController } from "./company.controller";
import { CompanyService } from "./company.service";
import { S3Service } from "src/common";
import { CompanyModel } from "src/DB";
import { CompanyRepository } from "src/DB/repository/company.repository";

@Module({
    imports:[CompanyModel],
    exports:[],
    providers:[CompanyService, S3Service, CompanyRepository],
    controllers:[CompanyController]
})

export class CompanyModule {}