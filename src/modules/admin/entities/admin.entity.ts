import { Field, ID, ObjectType, registerEnumType } from "@nestjs/graphql";
import { Types } from "mongoose";
import { GenderEnum, ICompany, IUser, LoginCredentialsResponse, ProviderEnum, RoleEnum } from "src/common";

registerEnumType(GenderEnum,{name:"GenderEnum"})
registerEnumType(RoleEnum,{name:"RoleEnum"})
registerEnumType(ProviderEnum,{name:"ProviderEnum"})


@ObjectType()
export class OneUserResponse implements Partial<IUser>
{
    @Field(()=>ID)
    _id: Types.ObjectId;

    @Field(()=>String)
    firstName: string;

    @Field(()=>String)
    lastName: string;

    @Field(()=>String)
    username?: string;

    @Field(()=>String)
    email: string;

    @Field(()=>String)
    mobileNumber: string;

    @Field(()=>Date)
    DOB: Date;

    @Field(()=>String)
    gender: GenderEnum;

    @Field(()=>String)
    provider: ProviderEnum;

    @Field(()=>String)
    role: RoleEnum;
    
    @Field(()=>String,{nullable:true})
    profilePic?: string;

    @Field(()=>String,{nullable:true})
    coverPic?: string;
    
    @Field(()=>Boolean,{nullable:true})
    isConfirmed?: Boolean;

    @Field(()=>Date,{nullable:true})
    bannedAt?: Date;

    @Field(()=>Date,{nullable:true})
    deletedAt?: Date;

    @Field(()=>ID,{nullable:true})
    updatedBy?: Types.ObjectId;


}

@ObjectType()
export class OneCompanyResponse implements Partial<ICompany>
{
    @Field(()=>ID)
    _id?: Types.ObjectId;
    
    @Field(()=>String)
    companyName: string;

    @Field(()=>String)
    companyEmail: string;

    @Field(()=>String)
    description: string;

    @Field(()=>String)
    address: string;

    @Field(()=>String)
    industry: string;

    @Field(()=>OneUserResponse)
    createdBy: Types.ObjectId | IUser;

    @Field(()=>String,{nullable:true})
    logo?: string;

    @Field(()=>String,{nullable:true})
    coverPic?: string;

    @Field(()=>String)
    legalAttachment: string;

    @Field(()=>Number)
    numberOfEmployees: number;

    @Field(()=>[OneUserResponse],{nullable:true})
    HR: Types.ObjectId[] | IUser[];

    @Field(()=>Boolean,{nullable:true})
    approvedByAdmin?: Boolean;

    @Field(()=>Date,{nullable:true})
    bannedAt?: Date;

    @Field(()=>Date,{nullable:true})
    deletedAt?: Date;

}

@ObjectType()
export class AllDataResponse
{
    @Field(()=>[OneUserResponse])
    users: IUser[];

    @Field(()=>[OneCompanyResponse])
    companies: ICompany[];

}