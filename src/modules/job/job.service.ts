import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { ApplicationStatusEnum, compareHash, emailEvent, GetAllQueryDTO, GetAllResponse, IJob, IUser, ProviderEnum, S3Service, StorageEnum } from "src/common";
import { ApplicationDocument, ApplicationRepository, CompanyDocument, CompanyRepository, type JobDocument, Lean, UserDocument } from "src/DB";
import { JobRepository } from "src/DB/repository/job.repository";
import { CompanyParamDTO } from "../company/dto/company.dto";
import { AddJobBodyDTO, ApplicationParamDTO, GetFilteredQueryDTO, JobParamDTO, UpdateJobBodyDTO } from "./dto/job.dto";
import { Types } from "mongoose";

@Injectable()
export class JobService {
    constructor(
        private readonly s3Service: S3Service,
        private readonly applicationRepository: ApplicationRepository,
        private readonly jobRepository: JobRepository,
        private readonly companyRepository: CompanyRepository,
    ){}

    async authorizeCompany(companyId: string | Types.ObjectId): Promise<CompanyDocument>
    {
        const company = await this.companyRepository.findOne({filter:{_id:companyId}}) as CompanyDocument;

        if(!company)
        {
            throw new NotFoundException("Failed to find matching company");
        }

        if(company.bannedAt)
        {
            throw new BadRequestException("This company is banned");
        }

        if(!company.approvedByAdmin)
        {
            throw new BadRequestException("Company must be approved by admin to perform this action");
        }

        return company;

    }

    async addJob(param: CompanyParamDTO, body: AddJobBodyDTO, user: UserDocument): Promise<JobDocument>
    {
        const company = await this.authorizeCompany(param.companyId);

        const checkOwner = user._id.toHexString() === (company.createdBy as Types.ObjectId).toHexString();
        const checkHR = company.HR.find((HRuser)=> HRuser._id.toHexString() === user._id.toHexString());

        if(!checkOwner && !checkHR)
        {
            throw new UnauthorizedException("Failed to add job. Must be company's owner or HR");
        }

        const [job] = await this.jobRepository.create({
            data: [{
                ...body,
                addedBy: user._id,
                companyId: company._id
            }]
        }) || [];

        return job;
    }

    async updateJob(param: JobParamDTO, body: UpdateJobBodyDTO, user: UserDocument): Promise<JobDocument>
    {
        const job = await this.jobRepository.findOne({
            filter: {_id: param.jobId}
        }) as JobDocument;

        if(!job)
        {
            throw new NotFoundException("Failed to find matching job");
        }

        const company = await this.authorizeCompany(job.companyId as Types.ObjectId);

        const checkOwner = user._id.toHexString() === (company.createdBy as Types.ObjectId).toHexString();

        if(!checkOwner)
        {
            throw new UnauthorizedException("Failed to add job. Must be company's owner or HR");
        }

        const updatedJob = await this.jobRepository.findOneAndUpdate({
            filter: {_id: param.jobId},
            update: body,
            options: {
                new:true
            }
        }) as JobDocument;

        return updatedJob;
    }

    async deleteJob(param: JobParamDTO, user: UserDocument)
    {
        const job = await this.jobRepository.findOne({
            filter: {_id: param.jobId}
        }) as JobDocument;

        if(!job)
        {
            throw new NotFoundException("Failed to find matching job");
        }

        const company = await this.authorizeCompany(job.companyId as Types.ObjectId);

        const checkOwner = user._id.toHexString() === (company.createdBy as Types.ObjectId).toHexString();
        const checkHR = company.HR.find((HRuser)=> HRuser._id.toHexString() === user._id.toHexString());

        if(!checkOwner && !checkHR)
        {
            throw new UnauthorizedException("Failed to add job. Must be company's owner or HR");
        }

        await this.jobRepository.deleteOne({
            filter: {_id: param.jobId},
        });

        return "Done";
    }

    async getCompanyJobs(param?: CompanyParamDTO, query?: GetAllQueryDTO): Promise<{
        docsCount?: number;
        limit?: number;
        pages?: number;
        currentPage?: number|undefined;
        result: JobDocument[] | Lean<JobDocument>[];
    }>
    {
        let company: CompanyDocument;
        if(param?.companyId)
        {
            company = await this.companyRepository.findOne({filter:{_id:param.companyId}}) as CompanyDocument;

            if(!company)
            {
                throw new NotFoundException("Failed to find matching company");
            }
        }
        else if(query?.search)
        {
            company = await this.companyRepository.findOne({filter:{companyName:query.search}}) as CompanyDocument;
        
            if(!company)
            {
                throw new NotFoundException("Failed to find matching company");
            }
        }
        else
        {
            throw new NotFoundException("No param or query given for company");
        }

        const result = await this.jobRepository.paginate({
            filter: {companyId: company._id},
            page: query?.page || "all",
            size: query?.size
        });

        if(!result?.result?.length)
        {
            throw new NotFoundException("No jobs found");
        }

        return result;
    }

    async getJobsByFilter(query?: GetFilteredQueryDTO): Promise<{
        docsCount?: number;
        limit?: number;
        pages?: number;
        currentPage?: number|undefined;
        result: JobDocument[] | Lean<JobDocument>[];
    }>
    {
        const filter = {
            workingTime: query?.workingTime,
            jobLocation: query?.jobLocation,
            seniorityLevel: query?.seniorityLevel,
            jobTitle: query?.jobTitle,
            technicalSkills: query?.technicalSkills ? {$in: query.technicalSkills.split(",")} : undefined
        };

        // cleaning undefined values
        for (const key of Object.keys(filter))
        {
            if(filter[key] === undefined) delete filter[key];    
        }

        const result = await this.jobRepository.paginate({
            filter,
            page: query?.page || "all",
            size: query?.size
        });

        if(!result?.result?.length)
        {
            throw new NotFoundException("No jobs found");
        }

        return result;
    }

    async getJobApplications(param: JobParamDTO, user: UserDocument, query: GetAllQueryDTO): Promise<{
        docsCount?: number;
        limit?: number;
        pages?: number;
        currentPage?: number|undefined;
        result: ApplicationDocument[] | Lean<ApplicationDocument>[];
    }>
    {
        const job = await this.jobRepository.findOne({
            filter:{_id:param.jobId}
        });

        if(!job)
        {
            throw new NotFoundException("Failed to find matching job"); 
        }

        const company = await this.companyRepository.findOne({filter:{_id:job?.companyId}});

        if(!company)
        {
            throw new NotFoundException("Failed to find matching company");
        }

        const checkOwner = user._id.toHexString() === (company.createdBy as Types.ObjectId).toHexString();
        const checkHR = company.HR.find((HRuser)=> HRuser._id.toHexString() === user._id.toHexString());

        if(!checkOwner && !checkHR)
        {
            throw new UnauthorizedException("Failed to add job. Must be company's owner or HR");
        }

        const result = await this.applicationRepository.paginate({
            filter: {jobId: job._id},
            page: query?.page || "all",
            size: query?.size,
            options: {
                populate: [{path:"userId"}]
            }
        });

        if(!result?.result?.length)
        {
            throw new NotFoundException("No applications found");
        }

        return result;
    }

    async applyToJob(param: JobParamDTO, file: Express.Multer.File ,user: UserDocument): Promise<ApplicationDocument>
    {
        const job = await this.jobRepository.findOne({
            filter:{_id:param.jobId}
        });

        if(!job)
        {
            throw new NotFoundException("Failed to find matching job"); 
        }

        const userCV = await this.s3Service.uploadFile({
            file,
            path: `job/${param.jobId}/${user._id.toString()}`,
            storageApproach: StorageEnum.disk
        });

        const [application] = await this.applicationRepository.create({
            data: [{
                jobId: job._id,
                userId: user._id,
                userCV
            }]
        }) || [];

        if(!application)
        {
            await this.s3Service.deleteFile({Key: userCV});
            throw new BadRequestException("Failed to create application");
        }

        return application;
    }

    async acceptOrRejectApplication(param: ApplicationParamDTO, user: UserDocument, status: ApplicationStatusEnum)
    {
        const application = await this.applicationRepository.findOne({
            filter:{_id:param.applicationId},
            options: {
                populate: [{path:"userId"}]
            }
        });

        if(!application)
        {
            throw new NotFoundException("Failed to find matching application"); 
        }

        const job = await this.jobRepository.findOne({
            filter: {_id:application.jobId}
        });

        if(!job)
        {
            throw new NotFoundException("Failed to find matching job"); 
        }

        const company = await this.authorizeCompany(job.companyId as Types.ObjectId);

        const checkHR = company.HR.find((HRuser)=> HRuser._id.toHexString() === user._id.toHexString());

        if(!checkHR)
        {
            throw new UnauthorizedException("Failed to accept or reject application. Must be company's HR");
        }

        const updatedApplication = await this.applicationRepository.findOneAndUpdate({
            filter: {_id: application._id},
            update: {
                status
            },
            options: {
                new: true
            }
        });

        if(!updatedApplication)
        {
            throw new BadRequestException("Failed to update application");
        }

        const applyingUser = application.userId as UserDocument;

        const emailSubject = `Hi ${applyingUser.username}, Your application to "${job.jobTitle}" has been ${status === ApplicationStatusEnum.Accepted ? "Accepted!" : "Rejected."}`;

        emailEvent.emit("ApplicationEmail",{
            to: (application.userId as UserDocument).email,
            subject: emailSubject
        });

        return updatedApplication;

    }


}