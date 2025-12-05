import { Types } from "mongoose";
import { IUpload } from "./upload.interface";
import { ApplicationStatusEnum, JobLocationEnum, JobSeniorityLevelEnum, JobWorkingTimeEnum } from "../enums";
import { IUser } from "./user.interface";
import { ICompany } from "./company.interface";
import { IJob } from "./job.interface";

export interface IApplication
{
    _id?: Types.ObjectId;

    jobId: Types.ObjectId | IJob;
    userId: Types.ObjectId | IUser;

    userCV: string;

    status: ApplicationStatusEnum;
}