import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt.strategy';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TokenEntity } from '../../database/entities/token.entity';
import { AuthService } from './services/auth.service';
import { TokenRepository } from '../../repository/services/token.repository';
import { AuthController } from './auth.controller';
import { SharedModule } from '../../shared/shared.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    ConfigModule,
    SharedModule,
    UsersModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_ACCESS_SECRET')!,
        signOptions: {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          expiresIn: (configService.get<string>('JWT_ACCESS_EXPIRES_IN') ||
            '15m') as any,
        },
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([TokenEntity]),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, TokenRepository],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}