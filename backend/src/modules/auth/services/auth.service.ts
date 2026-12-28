import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersRepository } from '../../../repository/services/users.repository';
import { JwtService } from '@nestjs/jwt';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager, LessThan } from 'typeorm';
import { LoginReqDto } from '../dto/req/login.req.dto';
import { UserEntity } from '../../../database/entities/user.entity';
import { TokenEntity } from '../../../database/entities/token.entity';
import { ITokens } from '../intefaces/token.interface';
import { ActivateDto } from '../dto/req/activate.token.dto';
import { IActionTokenPayload } from '../intefaces/IAction-token-payload.interface';
import bcrypt from 'bcrypt';
import { UserResDto } from '../../users/models/dto/res/user.res.dto';
import { UserMapper } from '../../users/user.mapper';
import { EmailService } from './email.service';
import { EmailTypeEnum } from '../../../database/entities/enums/email-type.enum';
import { EnvService } from '../../../shared/env.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly emailService: EmailService,
    private readonly jwtService: JwtService,
    private readonly envService: EnvService,
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  async login(loginReqDto: LoginReqDto): Promise<ITokens> {
    return this.entityManager.transaction(async (manager) => {
      const validUser = await this.validateUser(loginReqDto);
      const jti = Math.random().toString(36).substring(2);

      const tokenPayload = {
        userId: validUser.id,
        username: validUser.username,
        role: validUser.role,
        jti,
      };

      const accessToken = this.jwtService.sign(tokenPayload, {
        secret: this.envService.jwtAccessSecret,
        expiresIn: this.envService.accessTokenExpirationTime,
      });

      const refreshToken = this.jwtService.sign(tokenPayload, {
        secret: this.envService.jwtRefreshSecret,
        expiresIn: this.envService.refreshTokenExpirationTime,
      });

      await this.saveTokens(
        manager,
        validUser,
        accessToken,
        refreshToken,
        this.envService.accessTokenExpirationTime,
        this.envService.refreshTokenExpirationTime,
        jti,
      );

      await manager
        .getRepository(UserEntity)
        .update(validUser.id, { lastLogin: new Date() });

      return { accessToken, refreshToken };
    });
  }

  async activateUser(dto: ActivateDto) {
    let tokenPayload: IActionTokenPayload;

    try {
      tokenPayload = this.jwtService.verify(dto.token, {
        secret: this.envService.jwtAccessSecret,
      });
    } catch {
      throw new BadRequestException('invalid or expired activation token');
    }

    if (tokenPayload.action !== 'activate') {
      throw new BadRequestException('invalid token type');
    }

    const user = await this.usersRepository.findOne({
      where: {
        id: tokenPayload.sub,
        actionToken: dto.token,
      },
      select: [
        'id',
        'email',
        'name',
        'password',
        'isActive',
        'isBanned',
        'actionToken',
      ],
    });

    if (!user) {
      throw new NotFoundException('User not found or invalid token');
    }
    if (user.isBanned) {
      throw new ForbiddenException('User account is banned');
    }
    if (user.isActive) {
      throw new BadRequestException('User is already active');
    }
    const newHashedPassword = await bcrypt.hash(dto.password, 10);

    await this.usersRepository.update(user.id, {
      password: newHashedPassword,
      isActive: true,
      actionToken: null,
    });

    this.emailService
      .sendEmail(EmailTypeEnum.WELCOME, user.email, { name: user.name })
      .catch((err) => this.logger.error('Welcome email failed to send', err));

    return { message: 'Account is active now' };
  }

  async recoveryUser(dto: ActivateDto) {
    let tokenPayload: IActionTokenPayload;

    try {
      tokenPayload = this.jwtService.verify(dto.token, {
        secret: this.envService.jwtAccessSecret,
      });
    } catch {
      throw new BadRequestException('invalid or expired activation token');
    }

    if (tokenPayload.action !== 'recovery') {
      throw new BadRequestException('invalid token type');
    }

    const user = await this.usersRepository.findOne({
      where: {
        id: tokenPayload.sub,
        actionToken: dto.token,
      },
      select: [
        'id',
        'email',
        'name',
        'password',
        'isActive',
        'isBanned',
        'actionToken',
      ],

    });

    if (!user) {
      throw new NotFoundException('User not found or invalid token');
    }
    if (user.isBanned) {
      throw new ForbiddenException('User account is banned');
    }

    const newHashedPassword = await bcrypt.hash(dto.password, 10);

    await this.usersRepository.update(user.id, {
      password: newHashedPassword,
      actionToken: null,
    });

    await this.entityManager
      .getRepository(TokenEntity)
      .update({ userId: user.id, isBlocked: false }, { isBlocked: true });

    this.emailService
      .sendEmail(EmailTypeEnum.WELCOME, user.email, { name: user.name })
      .catch((err) => this.logger.error('Welcome email failed to send', err));

    return { message: 'Password recovery completed' };
  }

  async logout(authHeader?: string): Promise<{ message: string }> {
    const token = authHeader?.replace(/^Bearer\s+/i, '').trim();
    if (token) {
      try {
        const payload = this.jwtService.verify<{ jti?: string }>(token, {
          secret: this.envService.jwtAccessSecret,
          ignoreExpiration: true,
        });
        if (payload?.jti) {
          await this.entityManager
            .getRepository(TokenEntity)
            .update({ jti: payload.jti }, { isBlocked: true });
        }
      } catch {
        // ignore invalid token on logout
      }
    }
    return { message: 'Logged out successfully' };
  }

  async getMe(user: Partial<UserEntity>): Promise<UserResDto> {
    const userFromDb = await this.usersRepository
      .createQueryBuilder('user')
      .loadRelationCountAndMap('user.total_orders', 'user.orders')
      .where('user.id = :id', { id: user.id })
      .getOne();
    if (!userFromDb) {
      throw new NotFoundException('User not found');
    }
    return UserMapper.toResDto(userFromDb);
  }

  private async validateUser(loginDTO: LoginReqDto): Promise<UserEntity> {
    const { login, password } = loginDTO;

    const user = await this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.username = :login OR user.email = :login', { login })
      .getOne();

    if (!user) {
      throw new UnauthorizedException('invalid login credentials');
    }

    if (!user.password) {
      this.logger.error(
        `У користувача ${user.email} відсутній хеш пароля в БД!`,
      );
      throw new UnauthorizedException('invalid login credentials');
    }

    const isPasswordValid = await user.validatePassword(password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('invalid login credentials');
    }

    if (!user.isActive) {
      throw new ForbiddenException('User account is not activated');
    }

    if (user.isBanned) {
      throw new ForbiddenException('User account is banned');
    }

    return user;
  }

  private async saveTokens(
    manager: EntityManager,
    user: UserEntity,
    accessToken: string,
    refreshToken: string,
    accessTokenExpiresIn: number,
    refreshTokenExpiresIn: number,
    jti: string,
  ): Promise<void> {
    const tokenRepository = manager.getRepository(TokenEntity);
    await tokenRepository.delete({
      userId: user.id,
      refreshTokenExpiresAt: LessThan(new Date()),
    });
    const tokenEntity = tokenRepository.create({
      accessToken: accessToken,
      refreshToken: refreshToken,
      accessTokenExpiresAt: new Date(Date.now() + accessTokenExpiresIn * 1000),
      refreshTokenExpiresAt: new Date(
        Date.now() + refreshTokenExpiresIn * 1000,
      ),
      user,
      jti,
    });
    await tokenRepository.save(tokenEntity);
  }

  async refresh(refreshToken: string): Promise<ITokens> {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }

    let payload: { userId: number; username: string; role: any; jti: string };
    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: this.envService.jwtRefreshSecret,
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    return this.entityManager.transaction(async (manager) => {
      const tokenRepo = manager.getRepository(TokenEntity);

      const existingToken = await tokenRepo.findOne({
        where: { jti: payload.jti, refreshToken, isBlocked: false },
        lock: { mode: 'pessimistic_write' },
      });

      if (
        !existingToken ||
        existingToken.refreshTokenExpiresAt < new Date()
      ) {
        throw new UnauthorizedException('Refresh token is invalid or expired');
      }

      const user = await manager.getRepository(UserEntity).findOne({
        where: { id: existingToken.userId },
      });

      if (!user) {
        throw new UnauthorizedException('Refresh token is invalid or expired');
      }
      if (!user.isActive || user.isBanned) {
        throw new UnauthorizedException('User account is deactivated or banned');
      }

      await tokenRepo.update(existingToken.id, { isBlocked: true });

      const newJti = Math.random().toString(36).substring(2);
      const newPayload = {
        userId: user.id,
        username: user.username,
        role: user.role,
        jti: newJti,
      };

      const newAccessToken = this.jwtService.sign(newPayload, {
        secret: this.envService.jwtAccessSecret,
        expiresIn: this.envService.accessTokenExpirationTime,
      });

      const newRefreshToken = this.jwtService.sign(newPayload, {
        secret: this.envService.jwtRefreshSecret,
        expiresIn: this.envService.refreshTokenExpirationTime,
      });

      await this.saveTokens(
        manager,
        user,
        newAccessToken,
        newRefreshToken,
        this.envService.accessTokenExpirationTime,
        this.envService.refreshTokenExpirationTime,
        newJti,
      );

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    });
  }
}