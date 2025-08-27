import { Test, TestingModule } from '@nestjs/testing';
import { AuthenticationController } from '../authentication.controller';
import { AuthenticationService } from '../authentication.service';
import { User } from '../../users/entities/user.entity';

describe('AuthenticationController', () => {
  let controller: AuthenticationController;
  let authenticationService: AuthenticationService;

  const mockUser: User = {
    id: 1,
    login: 'testuser',
    password: 'hashedPassword',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockAuthenticationService = {
    getJwtToken: jest.fn(),
    getCookieForLogOut: jest.fn(),
    getAuthenticatedUser: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthenticationController],
      providers: [
        {
          provide: AuthenticationService,
          useValue: mockAuthenticationService,
        },
      ],
    }).compile();

    controller = module.get<AuthenticationController>(AuthenticationController);
    authenticationService = module.get<AuthenticationService>(AuthenticationService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('logIn', () => {
    it('should return token and user data', async () => {
      const mockRequest = { user: mockUser } as any;
      const mockResponse = {} as any;
      const expectedToken = 'jwt.token.here';

      mockAuthenticationService.getJwtToken.mockReturnValue(expectedToken);

      const result = await controller.logIn(mockRequest, mockResponse);

      expect(authenticationService.getJwtToken).toHaveBeenCalledWith(
        mockUser.id,
        mockUser.login,
      );
      expect(result).toEqual({
        token: expectedToken,
        ...mockUser,
      });
    });
  });

  describe('authenticate', () => {
    it('should return authenticated user', () => {
      const mockRequest = { user: mockUser } as any;

      const result = controller.authenticate(mockRequest);

      expect(result).toEqual(mockUser);
    });
  });
});