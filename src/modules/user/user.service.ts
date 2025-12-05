import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { compareHash, IUser, ProviderEnum, S3Service, StorageEnum } from "src/common";
import { UserDocument, UserRepository } from "src/DB";
import { GetUserParamDTO, UpdatePasswordDTO, UpdateUserDTO } from "./dto/user.dto";

@Injectable()
export class UserService {
    constructor(
        private readonly s3Service: S3Service,
        private readonly userRepository: UserRepository
    ){}

    async updateUser(user: UserDocument, body: UpdateUserDTO): Promise<UserDocument>
    {
        const updatedUser = await this.userRepository.findOneAndUpdate({
            filter: {_id: user._id},
            update: body,
            options: {
                new: true
            }
        }) as UserDocument;

        if(!updatedUser) throw new NotFoundException("Failed to find matching account");

        return updatedUser;
    }

    async profile(user: UserDocument): Promise<UserDocument>
    {
        const profile = await this.userRepository.findOne({
            filter: {_id: user._id}
        }) as UserDocument;
        return profile;
    }

    async getUser(param: GetUserParamDTO): Promise<UserDocument>
    {
        const user = await this.userRepository.findOne({
            filter: {_id: param.userId}
        }) as UserDocument;

        if(!user) throw new NotFoundException("Failed to find matching user account");
        return user;
    }

    async updatePassword(body: UpdatePasswordDTO, user: UserDocument)
    {
        if(user.provider !== ProviderEnum.SYSTEM)
        {
            throw new BadRequestException(`Password cannot be updated because this account uses a social media provider: ${user.provider}`);
        }

        if(!await compareHash(body.password,user.password))
        {
            throw new BadRequestException("Incorrect password");
        }

         if(body.newPassword === body.password)
        {
            throw new BadRequestException("New password cannot be the same as old password");
        }

        const result = await this.userRepository.updateOne({
            filter: {_id: user._id},
            update: {
                changeCredentialsTime: new Date(),
                password: body.newPassword
            }
        });

        if(!result.matchedCount)
        {
            throw new BadRequestException("Failed to update password");
        }

        return "Done";
    }

    async uploadProfilePic(file: Express.Multer.File, user: UserDocument): Promise<UserDocument>
    {
        let oldProfilePic = user.profilePic;

        user.profilePic = await this.s3Service.uploadFile({
            file,
            path: `user/${user._id.toString()}`,
            storageApproach: StorageEnum.disk
        });

        if(!user.profilePic)
        {
            await this.s3Service.deleteFile({Key: user.profilePic});
            throw new BadRequestException("Failed to upload profile picture");
        }

        if(oldProfilePic)
        {
            await this.s3Service.deleteFile({Key: oldProfilePic});
        }

        await user.save();
        return user;
    }

    async uploadCoverPic(file: Express.Multer.File, user: UserDocument): Promise<UserDocument>
    {
        let oldCoverPic = user.coverPic;

        user.coverPic = await this.s3Service.uploadFile({
            file,
            path: `user/${user._id.toString()}`,
            storageApproach: StorageEnum.disk
        });

        if(!user.coverPic)
        {
            await this.s3Service.deleteFile({Key: user.coverPic});
            throw new BadRequestException("Failed to upload cover picture");
        }
        else if(oldCoverPic)
        {
            await this.s3Service.deleteFile({Key: oldCoverPic});
        }

        await user.save();
        return user;
    }

    async deleteProfilePic(user: UserDocument): Promise<UserDocument>
    {

        if(user.profilePic)
        {
            await this.s3Service.deleteFile({Key: user.profilePic});
            user.profilePic = undefined;
        }

        await user.save();
        return user;
    }

    async deleteCoverPic(user: UserDocument): Promise<UserDocument>
    {

        if(user.coverPic)
        {
            await this.s3Service.deleteFile({Key: user.coverPic});
            user.coverPic = undefined;
        }

        await user.save();
        return user;
    }

    async softDeleteAccount(user: UserDocument)
    {
        const deletedUser = await this.userRepository.findOneAndUpdate({
            filter: {
                _id: user._id
            },
            update: {
                deletedAt: new Date()
            }
        });

        if(!deletedUser)
        {
            throw new NotFoundException("Failed to find matching user account");
        }

        return "Done";
    }
}