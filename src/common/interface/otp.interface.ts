import { Types } from "mongoose";
import { OTPTypeEnum } from "../enums";

export interface IOTP
{
    _id?: Types.ObjectId;

    code: string;
    type: OTPTypeEnum;
    expiresIn: Date;
    createdBy: Types.ObjectId;
}