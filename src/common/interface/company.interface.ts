import { Types } from "mongoose";
import { IUpload } from "./upload.interface";
import { UserDocument } from "src/DB";
import { IUser } from "./user.interface";

export interface ICompany
{
    _id?: Types.ObjectId;

    companyName: string;
    description: string;

    industry: string;
    address: string;

    numberOfEmployees: number;

    companyEmail: string;

    createdBy: Types.ObjectId | IUser;

    logo?: string;
    coverPic?: string;

    HR: Types.ObjectId[] | IUser[];

    bannedAt?: Date;
    deletedAt?: Date;

    legalAttachment: string;

    approvedByAdmin?: Boolean;
}