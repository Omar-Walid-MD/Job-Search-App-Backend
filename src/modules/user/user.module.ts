import { MiddlewareConsumer, Module } from "@nestjs/common";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";
import { S3Service } from "src/common";
import { UserModel, UserRepository } from "src/DB";

@Module({
    imports:[UserModel],
    exports:[],
    providers:[UserService, S3Service, UserRepository],
    controllers:[UserController]
})

export class UserModule {}