import { Body, Controller, Delete, Get, MaxFileSizeValidator, Param, ParseFilePipe, Patch, UploadedFile, UploadedFiles, UseInterceptors, UsePipes, ValidationPipe } from "@nestjs/common";
import { UserService } from "./user.service";
import { cloudFileUpload, fileValidation, IUser, RoleEnum, successResponse, User } from "src/common";
import type { IResponse } from "src/common";
import { Auth } from "src/common/decorators/auth.decorator";
import type { UserDocument } from "src/DB";
import { FileFieldsInterceptor, FileInterceptor, FilesInterceptor, NoFilesInterceptor } from "@nestjs/platform-express";
import { StorageEnum } from "src/common/enums/multer.enum";
import { ProfileResponse } from "./entities/user.entity";
import { GetUserParamDTO, UpdatePasswordDTO, UpdateUserDTO } from "./dto/user.dto";


@UsePipes(
  new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true})
)
@Auth([])
@Controller("user")
export class UserController {
    constructor(private readonly userService:UserService){}

    //1. Update user account
    @Patch()
    async updateUser(
        @User() user: UserDocument,
        @Body() body: UpdateUserDTO
    ): Promise<IResponse<ProfileResponse>>
    {
        const profile = await this.userService.updateUser(user, body);
        return successResponse<ProfileResponse>({data:{profile}})
    }

    //2. Get login user account data
    @Get()
    async profile(
        @User() user: UserDocument
    ): Promise<IResponse<ProfileResponse>>
    {
        const profile = await this.userService.profile(user);
        return successResponse<ProfileResponse>({data:{profile}});
    }

    //3. Get profile data for another user
    @Get(":userId")
    async getUser(
        @Param() param: GetUserParamDTO
    ): Promise<IResponse<ProfileResponse>>
    {
        const profile = await this.userService.getUser(param);
        return successResponse<ProfileResponse>({data:{profile}});
    }

    //4. Update Password
    @Patch("update-password")
    async updatePassword(
        @Body() body: UpdatePasswordDTO,
        @User() user: UserDocument
    )
    {
        await this.userService.updatePassword(body, user);
        return successResponse();
    }

    //5. Upload Profile Pic 
    @UseInterceptors(
        FileInterceptor("profilePic",cloudFileUpload({
            storageApproach:StorageEnum.disk,
            validation:fileValidation.image,
            fileSize:2
        }))
    )
    @Patch("profile-pic")
    async uploadProfilePic(
        @User() user: UserDocument,
        @UploadedFile(new ParseFilePipe({
            validators: [new MaxFileSizeValidator({maxSize:2*1024*1024})],
            fileIsRequired: true
        })) file: Express.Multer.File
    ): Promise<IResponse<ProfileResponse>>
    {
        const profile = await this.userService.uploadProfilePic(file,user);
        return successResponse<ProfileResponse>({data:{profile}});
    }

    //6. Upload Cover Pic 
    @UseInterceptors(
        FileInterceptor("coverPic",cloudFileUpload({
            storageApproach:StorageEnum.disk,
            validation:fileValidation.image,
            fileSize:2
        }))
    )
    @Patch("cover-pic")
    async uploadCoverPic(
        @User() user: UserDocument,
        @UploadedFile(new ParseFilePipe({
            validators: [new MaxFileSizeValidator({maxSize:2*1024*1024})],
            fileIsRequired: true
        })) file: Express.Multer.File
    ): Promise<IResponse<ProfileResponse>>
    {
        const profile = await this.userService.uploadCoverPic(file,user);
        return successResponse<ProfileResponse>({data:{profile}});
    }

    //7. Delete Profile Pic 
    @Delete("profile-pic")
    async deleteProfilePic(
        @User() user: UserDocument
    )
    {
        await this.userService.deleteProfilePic(user);
        return successResponse();
    }

    //8. Delete Cover Pic 
    @Delete("cover-pic")
    async deleteCoverPic(
        @User() user: UserDocument
    )
    {
        await this.userService.deleteCoverPic(user);
        return successResponse();
    }

    //9. Soft delete account
    @Delete()
    async softDeleteAccount(
        @User() user: UserDocument
    )
    {
        await this.userService.softDeleteAccount(user);
        return successResponse();
    }
}