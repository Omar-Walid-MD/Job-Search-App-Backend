import { MongooseModule, Prop, Schema, SchemaFactory, Virtual } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { JobLocationEnum, JobSeniorityLevelEnum, JobWorkingTimeEnum, ProviderEnum, RoleEnum } from "src/common/enums";
import type { IJob } from "src/common/interface";
import { UserDocument } from "./User.model";
import { CompanyDocument } from "./Company.model";

@Schema({
    strictQuery: true,
    timestamps: true,
    toObject: {virtuals:true},
    toJSON: {virtuals:true}
})
export class Job implements IJob
{
    @Prop({type:String,required:true})
    jobTitle: string;

    @Prop({type:String,enum:JobLocationEnum,required:true})
    jobLocation: JobLocationEnum;

    @Prop({type:String,enum:JobWorkingTimeEnum,required:true})
    workingTime: JobWorkingTimeEnum;

    @Prop({type:String,enum:JobSeniorityLevelEnum,required:true})
    seniorityLevel: JobSeniorityLevelEnum;

    @Prop({type:String,required:true})
    jobDescription: string;

    @Prop({type:[String],required:true,min:1})
    technicalSkills: string[];

    @Prop({type:[String],required:true,min:1})
    softSkills: string[];

    @Prop({type:Types.ObjectId,required:true,ref:"User"})
    addedBy: Types.ObjectId | UserDocument;

    @Prop({type:Types.ObjectId,required:false,ref:"User"})
    updatedBy?: Types.ObjectId | UserDocument;

    @Prop({type:Boolean,required:true,default:false})
    closed: Boolean;

    @Prop({type:Types.ObjectId,required:true,ref:"Company"})
    companyId: Types.ObjectId | CompanyDocument;
}

const jobSchema = SchemaFactory.createForClass(Job);
export type JobDocument = HydratedDocument<Job>;

export const JobModel = MongooseModule.forFeature([{name:Job.name,schema:jobSchema}]);