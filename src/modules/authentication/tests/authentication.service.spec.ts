import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { AuthenticationService } from '../authentication.service';
import { UsersService } from '../../users/users.service';
import { User } from '../../users/entities/user.entity';

jest.mock('bcrypt');

describe('AuthenticationService', () => {
  let service: AuthenticationService;
  let usersService: UsersService;
  let jwtService: JwtService;

  const mockUser: User = {
    id: 1,
    login: 'testuser',
    password: '$2b$10$hashedPassword',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUsersService = {
    getByLogin: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthenticationService,
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<AuthenticationService>(AuthenticationService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getJwtToken', () => {
    it('should generate JWT token with correct payload', () => {
      const userId = 1;
      const login = 'testuser';
      const expectedToken = 'jwt.token.here';

      mockJwtService.sign.mockReturnValue(expectedToken);

      const result = service.getJwtToken(userId, login);

      expect(jwtService.sign).toHaveBeenCalledWith({ userId, login });
      expect(result).toBe(expectedToken);
    });
  });

  describe('getCookieForLogOut', () => {
    it('should return logout cookie string', () => {
      const result = service.getCookieForLogOut();

      expect(result).toBe('Authentication=; HttpOnly; Path=/; Max-Age=0');
    });
  });

  describe('getAuthenticatedUser', () => {
    it('should return user when credentials are valid', async () => {
      const login = 'testuser';
      const password = 'plainPassword';

      mockUsersService.getByLogin.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.getAuthenticatedUser(login, password);

      expect(usersService.getByLogin).toHaveBeenCalledWith(login);
      expect(bcrypt.compare).toHaveBeenCalledWith(password, mockUser.password);
      expect(result).toEqual(mockUser);
    });

    it('should throw HttpException when user not found', async () => {
      const login = 'nonexistent';
      const password = 'password';

      mockUsersService.getByLogin.mockRejectedValue(new Error('User not found'));

      await expect(service.getAuthenticatedUser(login, password)).rejects.toThrow(
        new HttpException('Wrong credentials provided', HttpStatus.BAD_REQUEST),
      );
    });

    it('should throw HttpException when password is incorrect', async () => {
      const login = 'testuser';
      const password = 'wrongPassword';

      mockUsersService.getByLogin.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.getAuthenticatedUser(login, password)).rejects.toThrow(
        new HttpException('Wrong credentials provided', HttpStatus.BAD_REQUEST),
      );
    });
  });
});