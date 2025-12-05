import { MongooseModule, Prop, Schema, SchemaFactory, Virtual } from "@nestjs/mongoose";
import { HydratedDocument, Types, UpdateQuery } from "mongoose";
import { ApplicationStatusEnum } from "src/common/enums";
import type { IApplication } from "src/common/interface";
import { UserDocument } from "./User.model";
import { JobDocument } from "./Job.model";

@Schema({
    strictQuery: true,
    timestamps: true,
    toObject: {virtuals:true},
    toJSON: {virtuals:true}
})
export class Application implements IApplication
{
    @Prop({type:Types.ObjectId,required:true,ref:"Job"})
    jobId: Types.ObjectId | JobDocument;

    @Prop({type:Types.ObjectId,required:true,ref:"User"})
    userId: Types.ObjectId | UserDocument;

    @Prop({type:String,required:true})
    userCV: string;

    @Prop({type:String,enum:ApplicationStatusEnum,required:true,default:ApplicationStatusEnum.Pending})
    status: ApplicationStatusEnum;
}

const applicationSchema = SchemaFactory.createForClass(Application);
export type ApplicationDocument = HydratedDocument<Application>;

export const ApplicationModel = MongooseModule.forFeature([{name:Application.name,schema:applicationSchema}]);

