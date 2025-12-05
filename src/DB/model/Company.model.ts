import { MongooseModule, Prop, Schema, SchemaFactory, Virtual } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import type { ICompany } from "src/common/interface";
import { UserDocument } from "./User.model";

@Schema({
    strictQuery: true,
    timestamps: true,
    toObject: {virtuals:true},
    toJSON: {virtuals:true}
})
export class Company implements ICompany
{
    @Prop({type:String,required:true,unique:true})
    companyName: string;

    @Prop({type:String,required:true,unique:true})
    companyEmail: string;

    @Prop({type:String,required:true})
    description: string;

    @Prop({type:String,required:true})
    address: string;

    @Prop({type:String,required:true})
    industry: string;

    @Prop({type:Boolean,required:false})
    approvedByAdmin?: Boolean;

    @Prop({type:Date,required:false})
    deletedAt?: Date;

    @Prop({type:Date,required:false})
    bannedAt?: Date;

    @Prop({type:Types.ObjectId,required:true, ref:"User"})
    createdBy: Types.ObjectId | UserDocument;

    @Prop({type:Date,required:false})
    changeCredentialsTime: Date;

    @Prop({type:String,required:false})
    logo?: string;

    @Prop({type:String,required:false})
    coverPic?: string;

    @Prop({type:String,required:true})
    legalAttachment: string;

    @Prop({type:Number,required:true,min:2,max:1000})
    numberOfEmployees: number;

    @Prop({type:[{type:Types.ObjectId,required:false,ref:"User"}]})
    HR: Types.ObjectId[] | UserDocument[];
}

const companySchema = SchemaFactory.createForClass(Company);
export type CompanyDocument = HydratedDocument<Company>;

companySchema.pre(["find","findOne","findOneAndUpdate"],function(next)
{
    const query = this.getQuery();
    if(query.paranoid === false)
    {
        this.setQuery({...query});
    }
    else
    {
        this.setQuery({...query,deletedAt: {$exists:false}});
    }

    next();
});

export const CompanyModel = MongooseModule.forFeature([{name:Company.name,schema:companySchema}]);