import { Test } from '@nestjs/testing';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { IdentityService } from '../identity.service';
import { IdentityRepository } from '../identity.repository';

const mockRepo = {
  findUserByEmailAndBrand: jest.fn(),
  findUserById: jest.fn(),
  createUser: jest.fn(),
  createSession: jest.fn(),
  deleteSession: jest.fn(),
};

const mockJwt = {
  sign: jest.fn().mockReturnValue('signed-token'),
};

describe('IdentityService', () => {
  let service: IdentityService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        IdentityService,
        { provide: IdentityRepository, useValue: mockRepo },
        { provide: JwtService, useValue: mockJwt },
      ],
    }).compile();

    service = module.get(IdentityService);
  });

  describe('register', () => {
    it('throws ConflictException if user already exists for brand', async () => {
      mockRepo.findUserByEmailAndBrand.mockResolvedValue({ id: '1' });

      await expect(
        service.register({
          brandId: 'brandA',
          email: 'a@test.com',
          password: 'pass1234',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('creates user and returns public fields', async () => {
      mockRepo.findUserByEmailAndBrand.mockResolvedValue(null);
      mockRepo.createUser.mockResolvedValue({
        id: 'uuid-1',
        email: 'a@test.com',
        brandId: 'brandA',
        passwordHash: 'hash',
        createdAt: new Date(),
      });

      const result = await service.register({
        brandId: 'brandA',
        email: 'a@test.com',
        password: 'pass1234',
      });

      expect(result).toEqual({
        id: 'uuid-1',
        email: 'a@test.com',
        brandId: 'brandA',
      });
      expect(result).not.toHaveProperty('passwordHash');
    });
  });

  describe('login', () => {
    it('throws UnauthorizedException for unknown user', async () => {
      mockRepo.findUserByEmailAndBrand.mockResolvedValue(null);

      await expect(
        service.login({
          brandId: 'brandA',
          email: 'x@test.com',
          password: 'pass1234',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('tenant isolation: user of brandA cannot login under brandB', async () => {
      mockRepo.findUserByEmailAndBrand.mockResolvedValue(null);

      await expect(
        service.login({
          brandId: 'brandB',
          email: 'a@test.com',
          password: 'pass1234',
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(mockRepo.findUserByEmailAndBrand).toHaveBeenCalledWith(
        'a@test.com',
        'brandB',
      );
    });
  });
});
