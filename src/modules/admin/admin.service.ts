import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { BanQueryDTO } from "./dto/admin.dto";
import { CompanyRepository, OTPRepository, UserRepository } from "src/DB";
import { TokenService } from "src/common/utils/security/token.service";
import { GetUserParamDTO } from "../user/dto/user.dto";
import { BanQueryEnum } from "src/common/enums/admin.enum";
import { CompanyParamDTO } from "../company/dto/company.dto";
import { AllDataResponse } from "./entities/admin.entity";

@Injectable()
export class AdminService
{
    constructor(
        private readonly userRepository: UserRepository,
        private readonly companyRepository: CompanyRepository
    ){}

    async getAllData(): Promise<AllDataResponse>
    {
        const companies = await this.companyRepository.find({
            filter: {},
            options: {
                populate: [
                    {path:"createdBy"},
                    {path:"HR"}
                ]
            }
        });

        const users = await this.userRepository.find({
            filter: {}
        });

        return {companies, users};
    }

    async banUser(param: GetUserParamDTO, query: BanQueryDTO)
    {
        const update = query?.action === BanQueryEnum.unban ?
        {
            $unset: {bannedAt: true}
        }
        :
        {
            bannedAt: new Date()
        }

        const user = await this.userRepository.findOneAndUpdate({
            filter: {_id: param.userId},
            update,
            options: {
                new: true
            }
        })

        if(!user)
        {
            throw new NotFoundException("Failed to find matching user");
        }

        return;
    }

    async banCompany(param: CompanyParamDTO, query: BanQueryDTO)
    {        

        const update = query?.action === BanQueryEnum.unban ?
        {
            $unset: {bannedAt: true}
        }
        :
        {
            bannedAt: new Date()
        }

        const company = await this.companyRepository.findOneAndUpdate({
            filter: {_id: param.companyId},
            update,
            options: {
                new: true
            }
        })

        if(!company)
        {
            throw new NotFoundException("Failed to find matching company");
        }

        return;
    }

    async approveCompany(param: CompanyParamDTO)
    {        
        const company = await this.companyRepository.findOneAndUpdate({
            filter: {_id: param.companyId},
            update: {
                approvedByAdmin: true
            },
            options: {
                new: true
            }
        })

        if(!company)
        {
            throw new NotFoundException("Failed to find matching company");
        }

        return;
    }


    
}