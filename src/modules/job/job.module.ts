import { MiddlewareConsumer, Module } from "@nestjs/common";
import { JobController } from "./job.controller";
import { JobService } from "./job.service";
import { S3Service } from "src/common";
import { ApplicationModel, ApplicationRepository, CompanyModel, CompanyRepository, JobModel } from "src/DB";
import { JobRepository } from "src/DB";

@Module({
    imports:[JobModel, CompanyModel, ApplicationModel],
    exports:[],
    providers:[JobService, S3Service, JobRepository, CompanyRepository, ApplicationRepository],
    controllers:[JobController]
})

export class JobModule {}