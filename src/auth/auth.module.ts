import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthService } from "./services/auth.service";
import { User } from "@entities/user.entity";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { AuthController } from "./controllers/auth.controller";
import { HttpModule } from "@nestjs/axios";
import { PassportModule } from "@nestjs/passport";
import { LocalUserStrategy } from "./strategies/local-user.strategy";

@Module({
    imports: [
        HttpModule,
        ConfigModule.forRoot(),
        PassportModule.register({ defaultStrategy: "jwt" }),
        JwtModule.register({}),
        TypeOrmModule.forFeature([User]),
    ],
    providers: [LocalUserStrategy, JwtStrategy, AuthService],
    controllers: [AuthController],
    exports: [AuthService, PassportModule,],
})
export class AuthModule {}