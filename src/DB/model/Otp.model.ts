import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { IOTP, OTPTypeEnum, generateHash, emailEvent } from "src/common";

@Schema({timestamps:true})
export class OTP implements IOTP
{
    @Prop({type:String, required:true})
    code: string;

    @Prop({type:Date, required:true})
    expiresIn: Date;

    @Prop({type:String,enum:OTPTypeEnum,required:true})
    type: OTPTypeEnum;

    @Prop({type:Types.ObjectId, required: true, ref: "User"})
    createdBy: Types.ObjectId;
}

export type OTPDocument = HydratedDocument<OTP>;
const OTPSchema = SchemaFactory.createForClass(OTP);


OTPSchema.index({expiredAt:1},{expireAfterSeconds:0});


OTPSchema.pre("save",async function(this: OTPDocument & {wasNew:boolean; plainOtp?:string},next)
{
    this.wasNew = this.isNew;
    if(this.isModified("code"))
    {
        this.plainOtp = this.code;
        this.code = await generateHash(this.code);
        await this.populate([{path:"createdBy",select:"email"}]);
    }
    next();
});

OTPSchema.post("save",async function(doc, next)
{
    const that = this as OTPDocument & {wasNew:boolean; plainOtp?:string};
    if(that.wasNew && that.plainOtp)
    {
        emailEvent.emit(doc.type,{
            to: (that.createdBy as any).email,
            otp: that.plainOtp
        });
    }
    next();
});

export const OTPModel = MongooseModule.forFeature([{name:OTP.name,schema:OTPSchema}])