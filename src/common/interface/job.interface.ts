import { Types } from "mongoose";
import { IUpload } from "./upload.interface";
import { JobLocationEnum, JobSeniorityLevelEnum, JobWorkingTimeEnum } from "../enums";
import { IUser } from "./user.interface";
import { ICompany } from "./company.interface";

export interface IJob
{
    _id?: Types.ObjectId;

    jobTitle: string;

    jobLocation: JobLocationEnum;
    workingTime: JobWorkingTimeEnum;
    seniorityLevel: JobSeniorityLevelEnum;

    jobDescription: string;

    technicalSkills: string[];
    softSkills: string[];

    addedBy: Types.ObjectId | IUser;
    updatedBy?: Types.ObjectId | IUser;

    closed: Boolean;

    companyId: Types.ObjectId | ICompany;
}