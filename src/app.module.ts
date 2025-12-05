import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { join, resolve } from 'path';
import { MongooseModule } from '@nestjs/mongoose';
import { S3Service, SharedAuthenticationModule } from './common';
import { AuthModule } from './modules/auth/auth.module';
import { ScheduleModule } from '@nestjs/schedule';
import { UserModule } from './modules/user/user.module';
import { CompanyModule } from './modules/company/company.module';
import { JobModule } from './modules/job/job.module';
import { AdminModule } from './modules/admin/admin.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';

@Module({
  imports: [
    ConfigModule.forRoot({envFilePath:resolve(".env"),isGlobal:true}),
    MongooseModule.forRoot(process.env.DB_URI as string,{dbName:process.env.DB_NAME,serverSelectionTimeoutMS:30000}),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      graphiql: true
    }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000, //60 seconds
          limit: 100, //100 requests
        },
      ],
    }),

    SharedAuthenticationModule,
    AuthModule,
    UserModule,
    CompanyModule,
    JobModule,
    AdminModule
  ],
  controllers: [AppController],
  providers: [AppService, S3Service],
})
export class AppModule {}
