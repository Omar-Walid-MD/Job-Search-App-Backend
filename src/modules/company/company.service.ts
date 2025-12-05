import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { compareHash, IUser, parseObjectId, ProviderEnum, S3Service, StorageEnum } from "src/common";
import { type CompanyDocument, UserDocument, UserRepository } from "src/DB";
import { CompanyRepository } from "src/DB/repository/company.repository";
import { AddCompanyBodyDTO, CompanyParamDTO, UpdateCompanyBodyDTO } from "./dto/company.dto";
import { filter } from "rxjs";
import { Types } from "mongoose";

@Injectable()
export class CompanyService {
    constructor(
        private readonly s3Service: S3Service,
        private readonly companyRepository: CompanyRepository,
        private readonly userRepository: UserRepository

    ){}

    async addCompany(body: AddCompanyBodyDTO, file: Express.Multer.File, user: UserDocument): Promise<CompanyDocument>
    {
        const checkCompanyInfoExists = await this.companyRepository.findOne({
            filter: {
                $or: [
                    {companyEmail: body.companyEmail},
                    {companyName: body.companyName}
                ]
            }
        }) as CompanyDocument;

        if(checkCompanyInfoExists)
        {
            
            if(checkCompanyInfoExists.companyName === body.companyName)
            {
                throw new ConflictException("Company Name already exists");
            }

            if(checkCompanyInfoExists.companyEmail === body.companyEmail)
            {
                throw new ConflictException("Company Email already exists");
            }
        }

        let legalAttachment = await this.s3Service.uploadFile({file});

        //Convert HR Strings to ObjectIds and pass separately
        //because body.HR type (String[] | Types.ObjectId[]) is incompatible with company.HR type (Types.ObjectId[])
        let HR = body.HR?.map((HRUserId)=>parseObjectId(HRUserId as string));
        delete body.HR;

        if(HR)
        {
            for (const HRUserId of HR)
            {
                const HRUser = await this.userRepository.findOne({filter:{_id:HRUserId}});

                if(!user)
                {
                    throw new NotFoundException(`HR User ID (${HRUser}) not found`);
                }
            }
        }
        
        const [company] = await this.companyRepository.create({
            data: [{
                ...body,
                ...(HR ? {HR} : {HR:[]}),
                legalAttachment,
                createdBy: user._id
            }]
        }) || [];

        if(!company)
        {
            await this.s3Service.deleteFile({Key:legalAttachment});
        }

        return company;
    }

    async authorizeCompanyOwner(param: CompanyParamDTO, user: UserDocument): Promise<CompanyDocument>
    {
        console.log(param.companyId);
        const company = await this.companyRepository.findOne({
            filter: {_id: param.companyId}
        }) as CompanyDocument;

        if(!company)
        {
            throw new NotFoundException("Failed to find matching company");
        }

        if((company.createdBy as Types.ObjectId).toHexString() !== user._id.toHexString())
        {
            throw new UnauthorizedException("Only the company's owner can update data");
        }

        return company;

    }

    async updateCompany(param: CompanyParamDTO, body: UpdateCompanyBodyDTO, user: UserDocument): Promise<CompanyDocument>
    {
        const company = await this.authorizeCompanyOwner(param, user);

        const checkCompanyInfoExists = await this.companyRepository.findOne({
            filter: {
                $or: [
                    {companyEmail: body.companyEmail},
                    {companyName: body.companyName}
                ]
            }
        }) as CompanyDocument;

        if(checkCompanyInfoExists)
        {
            
            if(checkCompanyInfoExists.companyName === body.companyName)
            {
                throw new ConflictException("Company Name already exists");
            }

            if(checkCompanyInfoExists.companyEmail === body.companyEmail)
            {
                throw new ConflictException("Company Email already exists");
            }
        }

        //Convert HR Strings to ObjectIds and pass separately
        //because body.HR type (String[] | Types.ObjectId[]) is incompatible with company.HR type (Types.ObjectId[])
        let HR = body.HR?.map((HRUserId)=>parseObjectId(HRUserId as string));
        delete body.HR;

        if(HR)
        {
            for (const HRUserId of HR)
            {
                const HRUser = await this.userRepository.findOne({filter:{_id:HRUserId}});

                if(!user)
                {
                    throw new NotFoundException(`HR User ID (${HRUser}) not found`);
                }
            }
        }

        const updatedCompany = await this.companyRepository.findOneAndUpdate({
            filter: {_id: company._id},
            update: {
                body,
                ...(HR ? {HR} : {}),
            },
            options: {
                new: true
            }
        }) as CompanyDocument;

        return updatedCompany;
    }

    async getCompanyByName(query: {search:string;}): Promise<CompanyDocument>
    {
        const company = await this.companyRepository.findOne({
            filter: {
                companyName: query.search
            }
        }) as CompanyDocument;

        if(!company)
        {
            throw new NotFoundException("Failed to find matching company");
        }

        return company;
    }

    async uploadLogo(param: CompanyParamDTO, file: Express.Multer.File, user: UserDocument): Promise<CompanyDocument>
    {
        const company = await this.authorizeCompanyOwner(param, user);

        let oldLogo = company.logo;

        company.logo = await this.s3Service.uploadFile({
            file,
            path: `company/${company._id.toString()}`,
            storageApproach: StorageEnum.disk
        });

        if(!company.logo)
        {
            await this.s3Service.deleteFile({Key: company.logo});
            user.profilePic = oldLogo;
        }
        else if(oldLogo)
        {
            await this.s3Service.deleteFile({Key: oldLogo});
        }

        await company.save();
        return company;
    }

    async uploadCoverPic(param: CompanyParamDTO, file: Express.Multer.File, user: UserDocument): Promise<CompanyDocument>
    {
        const company = await this.authorizeCompanyOwner(param, user);

        let oldCoverPic = company.coverPic;

        company.coverPic = await this.s3Service.uploadFile({
            file,
            path: `company/${company._id.toString()}`,
            storageApproach: StorageEnum.disk
        });

        if(!company.coverPic)
        {
            await this.s3Service.deleteFile({Key: company.coverPic});
            company.coverPic = oldCoverPic;
        }
        else if(oldCoverPic)
        {
            await this.s3Service.deleteFile({Key: oldCoverPic});
        }

        await company.save();
        return company;
    }

    async deleteLogo(param: CompanyParamDTO, user: UserDocument): Promise<CompanyDocument>
    {
        const company = await this.authorizeCompanyOwner(param, user);

        if(company.logo)
        {
            await this.s3Service.deleteFile({Key: company.logo});
            company.logo = undefined;
        }

        await company.save();
        return company;
    }

    async deleteCoverPic(param: CompanyParamDTO, user: UserDocument): Promise<CompanyDocument>
    {
        const company = await this.authorizeCompanyOwner(param, user);

        if(company.coverPic)
        {
            await this.s3Service.deleteFile({Key: company.coverPic});
            company.coverPic = undefined;
        }

        await company.save();
        return company;
    }

}