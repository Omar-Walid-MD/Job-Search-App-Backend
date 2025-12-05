import { Body, Controller, Delete, Get, MaxFileSizeValidator, Param, ParseFilePipe, Patch, Post, Query, UploadedFile, UploadedFiles, UseInterceptors, UsePipes, ValidationPipe } from "@nestjs/common";
import { cloudFileUpload, fileValidation, IUser, RoleEnum, successResponse, User } from "src/common";
import type { IResponse } from "src/common";
import { Auth } from "src/common/decorators/auth.decorator";
import type { UserDocument } from "src/DB";
import { FileFieldsInterceptor, FileInterceptor, FilesInterceptor, NoFilesInterceptor } from "@nestjs/platform-express";
import { StorageEnum } from "src/common/enums/multer.enum";
import { CompanyService } from "./company.service";
import { AddCompanyBodyDTO, CompanyParamDTO, UpdateCompanyBodyDTO } from "./dto/company.dto";
import { CompanyResponse } from "./entities/company.entity";


@UsePipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true}))
@Auth([])
@Controller("company")
export class CompanyController {
    constructor(private readonly companyService:CompanyService){}

    //1. Add company
    @UseInterceptors(
        FileInterceptor("legalAttachment",
            cloudFileUpload({
            storageApproach:StorageEnum.disk,
            validation:[...fileValidation.image,...fileValidation.pdf],
            fileSize: 100
        }))
    )
    @Post()
    async addCompany(
        @User() user: UserDocument,
        @Body() body: AddCompanyBodyDTO,
        @UploadedFile(new ParseFilePipe({
            validators: [new MaxFileSizeValidator({maxSize:100*1024*1024})],
            fileIsRequired: true
        })) file: Express.Multer.File
    ): Promise<IResponse<CompanyResponse>>
    {
        const company = await this.companyService.addCompany(body, file, user);
        return successResponse<CompanyResponse>({data:{company}});
    }

    //2. Update company data
    @Patch(":companyId")
    async updateCompany(
        @Param() param: CompanyParamDTO,
        @Body() body: UpdateCompanyBodyDTO,
        @User() user: UserDocument
    ): Promise<IResponse<CompanyResponse>>
    {
        const company = await this.companyService.updateCompany(param, body, user);
        return successResponse<CompanyResponse>({data:{company}});
    }

    //5. Search for a company with a name
    @Get()
    async getCompanyByName(
        @Query() query: {search:string}
    ): Promise<IResponse<CompanyResponse>>
    {
        console.log(query);
        const company = await this.companyService.getCompanyByName(query);
        return successResponse<CompanyResponse>({data:{company}});
    }

    //6. Upload company logo 
    @UseInterceptors(
        FileInterceptor("logo",cloudFileUpload({
            storageApproach:StorageEnum.disk,
            validation:fileValidation.image,
            fileSize:10
        }))
    )
    @Patch(":companyId/logo")
    async uploadProfilePic(
        @Param() param: CompanyParamDTO,
        @User() user: UserDocument,
        @UploadedFile(new ParseFilePipe({
            validators: [new MaxFileSizeValidator({maxSize:10*1024*1024})],
            fileIsRequired: true
        })) file: Express.Multer.File
    ): Promise<IResponse<CompanyResponse>>
    {
        const company = await this.companyService.uploadLogo(param,file,user);
        return successResponse<CompanyResponse>({data:{company}});
    }

    //6. Upload company Cover Pic 
    @UseInterceptors(
        FileInterceptor("coverPic",cloudFileUpload({
            storageApproach:StorageEnum.disk,
            validation:fileValidation.image,
            fileSize:2
        }))
    )
    @Patch(":companyId/cover-pic")
    async uploadCoverPic(
        @Param() param: CompanyParamDTO,
        @User() user: UserDocument,
        @UploadedFile(new ParseFilePipe({
            validators: [new MaxFileSizeValidator({maxSize:2*1024*1024})],
            fileIsRequired: true
        })) file: Express.Multer.File
    ): Promise<IResponse<CompanyResponse>>
    {
        const company = await this.companyService.uploadCoverPic(param,file,user);
        return successResponse<CompanyResponse>({data:{company}});
    }

    //7. Delete company logo 
    @Delete(":companyId/logo")
    async deleteProfilePic(
        @Param() param: CompanyParamDTO,
        @User() user: UserDocument
    )
    {
        await this.companyService.deleteLogo(param,user);
        return successResponse();
    }

    //8. Delete company Cover Pic 
    @Delete(":companyId/cover-pic")
    async deleteCoverPic(
        @Param() param: CompanyParamDTO,
        @User() user: UserDocument
    )
    {
        await this.companyService.deleteCoverPic(param,user);
        return successResponse();
    }

}