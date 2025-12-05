import { MongooseModule, Prop, Schema, SchemaFactory, Virtual } from "@nestjs/mongoose";
import { HydratedDocument, Types, UpdateQuery } from "mongoose";
import { GenderEnum, ProviderEnum, RoleEnum } from "src/common/enums";
import type { IUpload, IUser } from "src/common/interface";
import { OTPDocument } from "./Otp.model";
import { decryptEncryption, generateEncryption, generateHash } from "src/common";

@Schema({
    strictQuery: true,
    timestamps: true,
    toObject: {virtuals:true},
    toJSON: {virtuals:true}
})
export class User implements IUser
{
    @Prop({type:String,required:true,minlength:2,maxlength:25,trim:true})
    firstName: string;

    @Prop({type:String,required:true,minlength:2,maxlength:25,trim:true})
    lastName: string;

    @Virtual({
        get: function(this:User)
        {
            return `${this.firstName} ${this.lastName}`;
        },
        set: function(value:String)
        {
            const [firstName, lastName] = value.split(" ") || [];
            this.set({firstName, lastName});
        }
    })
    username: string;

    @Prop({type:String,required:true,unique:true})
    email: string;

    @Prop({
        type: String,
        required: function(this:User){return this.provider !== ProviderEnum.GOOGLE;}
    })
    password: string;

    @Prop({type:String, enum: ProviderEnum, default: ProviderEnum.SYSTEM})
    provider: ProviderEnum;

    @Prop({type:String, enum: GenderEnum, default: GenderEnum.male})
    gender: GenderEnum;

    @Prop({type:String, enum: RoleEnum, default: RoleEnum.user})
    role: RoleEnum;

    @Prop({type:Date,required:true})
    DOB: Date;

    @Prop({type:String,required:true})
    mobileNumber: string;

    @Prop({type:Boolean,required:false})
    isConfirmed?: Boolean;

    @Prop({type:Date,required:false})
    deletedAt?: Date;

    @Prop({type:Date,required:false})
    bannedAt?: Date;

    @Prop({type:Types.ObjectId,required:false, ref:"User"})
    updatedBy?: Types.ObjectId;

    @Prop({type:Date,required:false})
    changeCredentialsTime: Date;

    @Prop({type:String,required:false})
    profilePic?: string;

    @Prop({type:String,required:false})
    coverPic?: string;

    @Virtual()
    otp: OTPDocument[];
}

const userSchema = SchemaFactory.createForClass(User);
export type UserDocument = HydratedDocument<User>;

userSchema.virtual("otp",{
    localField: "_id",
    foreignField: "createdBy",
    ref: "OTP"
});

userSchema.pre("save", async function(next){
    if(this.isModified("password"))
    {
        this.password = await generateHash(this.password)
    }
    if(this.isModified("mobileNumber"))
    {
        this.mobileNumber = await generateEncryption(this.mobileNumber);
    }
    next();
});

userSchema.post("findOne", async function(doc: UserDocument)
{
    if(doc?.mobileNumber) doc.mobileNumber = await decryptEncryption(doc.mobileNumber);
});

userSchema.pre(["find","findOne","findOneAndUpdate"],function(next)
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

userSchema.pre(["findOneAndUpdate","updateOne"], async function(next)
{
    const update = this.getUpdate() as UpdateQuery<UserDocument>;
    if(update.password)
    {
        this.setUpdate({...update,password: await generateHash(update.password)})
    }
    if(update.mobileNumber)
    {
        this.setUpdate({...update,mobileNumber: await generateEncryption(update.mobileNumber)})
    }
    next();
});

export const UserModel = MongooseModule.forFeature([{name:User.name,schema:userSchema}]);