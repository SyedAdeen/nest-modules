import { Injectable, ConflictException, UnauthorizedException, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@entities/user.entity';
import { RegisterDto } from '../dtos/register.dto';
import { LoginDto } from '../dtos/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { instanceToPlain } from 'class-transformer';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
    ) { }

    async register(dto: RegisterDto) {
        const exists = await this.userRepository.findOne({ where: { email: dto.email } });
        if (exists) throw new ConflictException('Email already registered');
        const hashed = await bcrypt.hash(dto.password, 10);
        const user = this.userRepository.create({
            ...dto,
            password: hashed,
        });
        await this.userRepository.save(user);
        return { message: 'Registration successful' };
    }

    async login(dto: LoginDto) {
        const user = await this.userRepository.findOne({ where: { email: dto.email, verified: true } });
        if (!user || !(await bcrypt.compare(dto.password, user.password))) {
            throw new UnauthorizedException('Invalid credentials');
        }
        const jwtToken = this.jwtService.sign(instanceToPlain(user), {
            secret: this.configService.get("ACCESS_TOKEN_SECRET"),
        });
        return { user, accessToken: jwtToken };
    }

    async validate(email: string, password: string) {
        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) return null;
        const isMatch = await bcrypt.compare(password, user.password);
        return isMatch ? user : null;
    }

    async getByEmail(email: string) {
        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) throw new NotFoundException('User not found');
        return user;
    }

    async changePassword(email: string, currentPassword: string, newPassword: string) {
        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) throw new NotFoundException('User not found');
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) throw new BadRequestException('Current password is incorrect');
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await this.userRepository.save(user);
        return { message: 'Password changed successfully' };
    }

}
