import { EventEmitter } from "node:events";
import { sendEmail } from "./send.email";
import { verifyEmailTemplate } from "./templates/verify.email.template";
import Mail from "nodemailer/lib/mailer";
import { OTPTypeEnum } from "src/common/enums";
import { applicationEmailTemplate } from "./templates/application.email.template";
export const emailEvent = new EventEmitter();


interface IOTPEmail extends Mail.Options {
    otp: string;
}


emailEvent.on(OTPTypeEnum.ConfirmEmail,async(data: IOTPEmail)=>{

    try {
        data.subject = OTPTypeEnum.ConfirmEmail;
        data.html = verifyEmailTemplate({
            otp: data.otp,
            title: data.subject
        });
        await sendEmail(data);

    } catch (error) {
        console.log("Failed to send email", error);
    }

})

emailEvent.on(OTPTypeEnum.ForgotPassword,async(data: IOTPEmail)=>{

    try {
        data.subject = OTPTypeEnum.ForgotPassword;
        data.html = verifyEmailTemplate({
            otp: data.otp,
            title: data.subject
        });
        await sendEmail(data);

    } catch (error) {
        console.log("Failed to send email", error);
    }
});

emailEvent.on("ApplicationEmail",async(data: Mail.Options)=>{

    try {
        data.html = applicationEmailTemplate({
            title: data.subject || "Application Status Update"
        });
        await sendEmail(data);

    } catch (error) {
        console.log("Failed to send email", error);
    }
});
