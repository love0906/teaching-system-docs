import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TRPCError } from '@trpc/server';
import { profileRouter } from './profiles';
import { getDb } from '../db';

// Mock the database
vi.mock('../db', () => ({
  getDb: vi.fn(),
}));

describe('profileRouter', () => {
  let mockDb: any;

  beforeEach(() => {
    mockDb = {
      select: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue([]),
      update: vi.fn().mockReturnThis(),
      set: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      values: vi.fn().mockResolvedValue({}),
    };
    vi.mocked(getDb).mockResolvedValue(mockDb);
  });

  describe('getProfileCompleteness', () => {
    it('should return profile completeness data', async () => {
      const caller = profileRouter.createCaller({
        user: { id: 1, email: 'test@example.com', role: 'user' },
      } as any);

      const result = await caller.getProfileCompleteness({ studentId: 1 });

      expect(result).toHaveProperty('completenessPercentage');
      expect(result).toHaveProperty('items');
      expect(Array.isArray(result.items)).toBe(true);
    });

    it('should return 0% completeness when profile does not exist', async () => {
      mockDb.limit.mockResolvedValue([]);
      const caller = profileRouter.createCaller({
        user: { id: 1, email: 'test@example.com', role: 'user' },
      } as any);

      const result = await caller.getProfileCompleteness({ studentId: 1 });

      expect(result.completenessPercentage).toBe(0);
      expect(result.items.length).toBe(4);
    });
  });

  describe('getProfileInfo', () => {
    it('should return profile info', async () => {
      const mockProfile = {
        id: 1,
        studentId: 1,
        learningAbilityScore: 85,
        employmentCompany: 'Tech Corp',
        employmentCity: 'Beijing',
        employmentSalary: '15k-20k',
        employmentIndustry: 'Technology',
      };
      mockDb.limit.mockResolvedValue([mockProfile]);

      const caller = profileRouter.createCaller({
        user: { id: 1, email: 'test@example.com', role: 'user' },
      } as any);

      const result = await caller.getProfileInfo({ studentId: 1 });

      expect(result).toEqual(mockProfile);
    });

    it('should return null when profile does not exist', async () => {
      mockDb.limit.mockResolvedValue([]);
      const caller = profileRouter.createCaller({
        user: { id: 1, email: 'test@example.com', role: 'user' },
      } as any);

      const result = await caller.getProfileInfo({ studentId: 1 });

      expect(result).toBeNull();
    });
  });

  describe('getStudentDiplomas', () => {
    it('should return empty diplomas array', async () => {
      const caller = profileRouter.createCaller({
        user: { id: 1, email: 'test@example.com', role: 'user' },
      } as any);

      const result = await caller.getStudentDiplomas({ studentId: 1 });

      expect(result).toHaveProperty('diplomas');
      expect(Array.isArray(result.diplomas)).toBe(true);
      expect(result.diplomas.length).toBe(0);
    });
  });

  describe('uploadDiploma', () => {
    it('should upload diploma successfully', async () => {
      const caller = profileRouter.createCaller({
        user: { id: 1, email: 'test@example.com', role: 'user' },
      } as any);

      const result = await caller.uploadDiploma({
        studentId: 1,
        educationRecordId: 1,
        certificateNumber: 'CERT123',
        fileData: 'base64data',
        fileName: 'diploma.pdf',
      });

      expect(result).toHaveProperty('success');
      expect(result.success).toBe(true);
      expect(result).toHaveProperty('diplomaId');
    });

    it('should throw error when user is not authenticated', async () => {
      const caller = profileRouter.createCaller({
        user: null,
      } as any);

      await expect(
        caller.uploadDiploma({
          studentId: 1,
          educationRecordId: 1,
          certificateNumber: 'CERT123',
          fileData: 'base64data',
          fileName: 'diploma.pdf',
        })
      ).rejects.toThrow();
    });
  });

  describe('verifyDiploma', () => {
    it('should verify diploma successfully', async () => {
      const caller = profileRouter.createCaller({
        user: { id: 1, email: 'test@example.com', role: 'user' },
      } as any);

      const result = await caller.verifyDiploma({
        diplomaId: 1,
        verificationMethod: 'manual',
      });

      expect(result).toHaveProperty('success');
      expect(result.success).toBe(true);
      expect(result).toHaveProperty('verified');
      expect(result.verified).toBe(true);
    });

    it('should throw error when user is not authenticated', async () => {
      const caller = profileRouter.createCaller({
        user: null,
      } as any);

      await expect(
        caller.verifyDiploma({
          diplomaId: 1,
          verificationMethod: 'manual',
        })
      ).rejects.toThrow();
    });
  });

  describe('updateProfileInfo', () => {
    it('should update profile info successfully', async () => {
      mockDb.limit.mockResolvedValue([]);
      mockDb.insert.mockReturnThis();
      mockDb.values.mockResolvedValue({});

      const caller = profileRouter.createCaller({
        user: { id: 1, email: 'test@example.com', role: 'user' },
      } as any);

      const result = await caller.updateProfileInfo({
        studentId: 1,
        learningAbilityScore: 85,
        employmentCompany: 'Tech Corp',
      });

      expect(result).toHaveProperty('success');
      expect(result.success).toBe(true);
    });

    it('should throw error when user is not authenticated', async () => {
      const caller = profileRouter.createCaller({
        user: null,
      } as any);

      await expect(
        caller.updateProfileInfo({
          studentId: 1,
          learningAbilityScore: 85,
        })
      ).rejects.toThrow();
    });
  });

  describe('updateProfile', () => {
    it('should update profile successfully', async () => {
      mockDb.limit.mockResolvedValue([]);
      mockDb.insert.mockReturnThis();
      mockDb.values.mockResolvedValue({});

      const caller = profileRouter.createCaller({
        user: { id: 1, email: 'test@example.com', role: 'user' },
      } as any);

      const result = await caller.updateProfile({
        studentId: 1,
        learningAbilityScore: 85,
      });

      expect(result).toHaveProperty('success');
      expect(result.success).toBe(true);
    });

    it('should throw error when user is not authenticated', async () => {
      const caller = profileRouter.createCaller({
        user: null,
      } as any);

      await expect(
        caller.updateProfile({
          studentId: 1,
          learningAbilityScore: 85,
        })
      ).rejects.toThrow();
    });
  });

  describe('getProfile', () => {
    it('should return profile with user info', async () => {
      const mockProfile = {
        id: 1,
        studentId: 1,
        learningAbilityScore: 85,
      };
      const mockUser = {
        id: 1,
        name: 'John Doe',
        email: 'john@example.com',
      };

      mockDb.limit
        .mockResolvedValueOnce([mockProfile])
        .mockResolvedValueOnce([mockUser]);

      const caller = profileRouter.createCaller({
        user: { id: 1, email: 'test@example.com', role: 'user' },
      } as any);

      const result = await caller.getProfile({ studentId: 1 });

      expect(result).toHaveProperty('userName');
    });
  });

  describe('listProfiles', () => {
    it('should list profiles', async () => {
      const mockProfiles = [
        {
          id: 1,
          studentId: 1,
          learningAbilityScore: 85,
        },
      ];
      mockDb.limit.mockResolvedValue(mockProfiles);

      const caller = profileRouter.createCaller({
        user: { id: 1, email: 'test@example.com', role: 'user' },
      } as any);

      const result = await caller.listProfiles({});

      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('getClassStats', () => {
    it('should return class statistics with no members', async () => {
      mockDb.select = vi.fn().mockReturnThis();
      mockDb.from = vi.fn().mockReturnThis();
      mockDb.where = vi.fn().mockResolvedValue([]);

      const caller = profileRouter.createCaller({
        user: { id: 1, email: 'test@example.com', role: 'user' },
      } as any);

      const result = await caller.getClassStats({ classId: 1 });

      expect(result).toHaveProperty('totalStudents');
      expect(result.totalStudents).toBe(0);
    });
  });
});
