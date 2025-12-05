import { Types } from "mongoose";
import { GenderEnum, ProviderEnum, RoleEnum } from "../enums";
import { IUpload } from "./upload.interface";
import { IOTP } from "./otp.interface";

export interface IUser
{
    _id?: Types.ObjectId;

    firstName: string;
    lastName: string;
    username?: string;

    email: string;
    password: string;

    provider: ProviderEnum;
    gender: GenderEnum;
    role: RoleEnum;


    DOB: Date;

    mobileNumber: string;

    isConfirmed?: Boolean;

    deletedAt?: Date;
    bannedAt?: Date;

    updatedBy?: Types.ObjectId;

    changeCredentialsTime: Date;

    profilePic?: string;
    coverPic?: string;

    otp: IOTP[];
}