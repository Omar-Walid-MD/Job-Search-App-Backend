import { Body, Controller, Delete, Get, MaxFileSizeValidator, Param, ParseFilePipe, Patch, Post, Query, UploadedFile, UploadedFiles, UseInterceptors, UsePipes, ValidationPipe } from "@nestjs/common";
import { ApplicationStatusEnum, cloudFileUpload, fileValidation, IApplication, IUser, RoleEnum, successResponse, User } from "src/common";
import { GetAllQueryDTO, GetAllResponse, IJob, IResponse } from "src/common";
import { Auth } from "src/common/decorators/auth.decorator";
import type { UserDocument } from "src/DB";
import { FileInterceptor } from "@nestjs/platform-express";
import { StorageEnum } from "src/common/enums/multer.enum";
import { JobService } from "./job.service";
import { AddJobBodyDTO, ApplicationParamDTO, GetFilteredQueryDTO, JobParamDTO, UpdateJobBodyDTO } from "./dto/job.dto";
import { ApplicationResponse, JobResponse } from "./entities/job.entity";
import { CompanyParamDTO } from "../company/dto/company.dto";


@UsePipes(
  new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true})
)
@Auth([])
@Controller("job")
export class JobController {
    constructor(private readonly jobService:JobService){}

    //1. Add job
    @Post(":companyId")
    async addJob(
        @Param() param: CompanyParamDTO,
        @User() user: UserDocument,
        @Body() body: AddJobBodyDTO
    ): Promise<IResponse<JobResponse>>
    {
        const job = await this.jobService.addJob(param, body, user);
        return successResponse<JobResponse>({data:{job}});
    }

    //2. Update job
    @Patch(":jobId")
    async updateJob(
        @Param() param: JobParamDTO,
        @Body() body: UpdateJobBodyDTO,
        @User() user: UserDocument
    ): Promise<IResponse<JobResponse>>
    {
        const job = await this.jobService.updateJob(param, body, user);
        return successResponse<JobResponse>({data:{job}});
    }

    //3. Delete job
    @Delete(":jobId")
    async deleteJob(
        @Param() param: JobParamDTO,
        @User() user: UserDocument
    )
    {
        await this.jobService.deleteJob(param, user);
        return successResponse();
    }

    //5. Get all Jobs that match the following filters and if no filters apply then get all jobs
    // must precede 4. to avoid route parameter conflict
    @Get("filter")
    async getJobsByFilter(
        @Query() query: GetFilteredQueryDTO
    ): Promise<IResponse<GetAllResponse<IJob>>>
    {
        const result = await this.jobService.getJobsByFilter(query);
        return successResponse<GetAllResponse<IJob>>({data:{result}})
    }

    //4. Get all Jobs or a specific one for a specific company
    //- for query
    @Get()
    async getCompanyJobsByQuery(
        @Query() query: GetAllQueryDTO
    ): Promise<IResponse<GetAllResponse<IJob>>>
    {
        const result = await this.jobService.getCompanyJobs(undefined, query);
        return successResponse<GetAllResponse<IJob>>({data:{result}})
    }

    //- for route
    @Get(":companyId")
    async getCompanyJobsById(
        @Param() param: CompanyParamDTO,
        @Query() query: GetAllQueryDTO
    ): Promise<IResponse<GetAllResponse<IJob>>>
    {
        const result = await this.jobService.getCompanyJobs(param,query);
        return successResponse<GetAllResponse<IJob>>({data:{result}})
    }

    //6. Get all applications for specific Job.
    @Get(":jobId/applications")
    async getJobApplications(
        @Param() param: JobParamDTO,
        @Query() query: GetAllQueryDTO,
        @User() user: UserDocument
    ): Promise<IResponse<GetAllResponse<IApplication>>>
    {
        const result = await this.jobService.getJobApplications(param,user,query);
        return successResponse<GetAllResponse<IApplication>>({data:{result}})
    }

    //7. Apply to Job (Job application) 
    @Auth([RoleEnum.user])
    @UseInterceptors(
        FileInterceptor("userCV",cloudFileUpload({
            storageApproach:StorageEnum.disk,
            validation:fileValidation.pdf,
            fileSize:10
        }))
    )
    @Post(":jobId/apply")
    async applyToJob
    (
        @Param() param: JobParamDTO,
        @UploadedFile(new ParseFilePipe({
            validators: [new MaxFileSizeValidator({maxSize:10*1024*1024})],
            fileIsRequired: true
        })) file: Express.Multer.File,
        @User() user: UserDocument
    ): Promise<IResponse<ApplicationResponse>>
    {
        const application = await this.jobService.applyToJob(param,file,user);
        return successResponse<ApplicationResponse>({data:{application}});
    }

    //8. Accept or Reject an Applicant
    //- Accept
    @Patch(":applicationId/accept")
    async acceptApplication
    (
        @Param() param: ApplicationParamDTO,
        @User() user: UserDocument
    ): Promise<IResponse<ApplicationResponse>>
    {
        const application = await this.jobService.acceptOrRejectApplication(param,user,ApplicationStatusEnum.Accepted);
        return successResponse<ApplicationResponse>({data:{application}});
    }

    //- Reject
    @Patch(":applicationId/reject")
    async rejectApplication
    (
        @Param() param: ApplicationParamDTO,
        @User() user: UserDocument
    ): Promise<IResponse<ApplicationResponse>>
    {
        const application = await this.jobService.acceptOrRejectApplication(param,user,ApplicationStatusEnum.Rejected);
        return successResponse<ApplicationResponse>({data:{application}});
    }
}