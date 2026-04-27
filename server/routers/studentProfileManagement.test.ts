import { describe, it, expect, beforeEach } from 'vitest';
import { appRouter } from '../routers';
import type { TrpcContext } from '../_core/context';

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-student",
    email: "student@example.com",
    name: "Test Student",
    loginMethod: "manus",
    role: "student",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return ctx;
}

describe('Student Profile Management Router', () => {
  let caller: any;

  beforeEach(() => {
    const ctx = createAuthContext();
    caller = appRouter.createCaller(ctx);
  });

  describe('getProfileCompleteness', () => {
    it('应该获取档案完整度', async () => {
      const result = await caller.studentProfileManagement.getProfileCompleteness({
        studentId: 1,
      });

      expect(result).toHaveProperty('studentId', 1);
      expect(result).toHaveProperty('completenessScore');
      expect(result).toHaveProperty('completenessPercentage');
      expect(result).toHaveProperty('items');
      expect(Array.isArray(result.items)).toBe(true);
      expect(result.completenessPercentage).toBeGreaterThanOrEqual(0);
      expect(result.completenessPercentage).toBeLessThanOrEqual(100);
    });

    it('应该包含所有档案项目', async () => {
      const result = await caller.studentProfileManagement.getProfileCompleteness({
        studentId: 1,
      });

      const itemNames = result.items.map((item: any) => item.name);
      expect(itemNames).toContain('基本信息');
      expect(itemNames).toContain('学历记录');
      expect(itemNames).toContain('毕业证');
      expect(itemNames).toContain('就业信息');
    });

    it('应该计算正确的权重', async () => {
      const result = await caller.studentProfileManagement.getProfileCompleteness({
        studentId: 1,
      });

      const totalWeight = result.items.reduce((sum: number, item: any) => sum + item.weight, 0);
      expect(totalWeight).toBe(100);
    });
  });

  describe('getProfileInfo', () => {
    it('应该获取学生档案信息', async () => {
      const result = await caller.studentProfileManagement.getProfileInfo({
        studentId: 1,
      });

      expect(result).toHaveProperty('studentId', 1);
      expect(result).toHaveProperty('profile');
    });
  });

  describe('updateProfileInfo', () => {
    it('应该更新学生档案信息', async () => {
      const result = await caller.studentProfileManagement.updateProfileInfo({
        studentId: 1,
        university: '清华大学',
        major: '计算机科学与技术',
        graduationYear: 2023,
      });

      expect(result).toHaveProperty('success', true);
      expect(result).toHaveProperty('message');
    });

    it('应该支持更新就业信息', async () => {
      const result = await caller.studentProfileManagement.updateProfileInfo({
        studentId: 1,
        employmentCompany: '字节跳动',
        employmentCity: '北京',
        employmentSalary: '30k-40k',
        employmentIndustry: '互联网',
      });

      expect(result).toHaveProperty('success', true);
    });
  });

  describe('getStudentDiplomas', () => {
    it('应该获取学生的所有毕业证', async () => {
      const result = await caller.studentProfileManagement.getStudentDiplomas({
        studentId: 1,
      });

      expect(result).toHaveProperty('studentId', 1);
      expect(result).toHaveProperty('total');
      expect(result).toHaveProperty('diplomas');
      expect(Array.isArray(result.diplomas)).toBe(true);
    });

    it('应该返回按创建时间排序的毕业证', async () => {
      const result = await caller.studentProfileManagement.getStudentDiplomas({
        studentId: 1,
      });

      if (result.diplomas.length > 1) {
        for (let i = 0; i < result.diplomas.length - 1; i++) {
          const current = new Date(result.diplomas[i].createdAt).getTime();
          const next = new Date(result.diplomas[i + 1].createdAt).getTime();
          expect(current).toBeGreaterThanOrEqual(next);
        }
      }
    });
  });

  describe('uploadDiploma', () => {
    it.skip('应该上传毕业证照片', async () => {
      // 创建一个小的 base64 图片数据
      const smallImageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

      const result = await caller.studentProfileManagement.uploadDiploma({
        studentId: 1,
        educationRecordId: 1,
        certificateNumber: 'CERT-2023-001',
        fileData: smallImageBase64,
        fileName: 'diploma.png',
        fileType: 'image/png',
      });

      expect(result).toHaveProperty('success', true);
      expect(result).toHaveProperty('fileUrl');
      expect(result).toHaveProperty('fileKey');
      expect(result).toHaveProperty('message');
    });

    it.skip('应该拒绝超大文件', async () => {
      // 创建一个超过 10MB 的 base64 字符串
      const largeData = 'A'.repeat(11 * 1024 * 1024);

      try {
        await caller.studentProfileManagement.uploadDiploma({
          studentId: 1,
          educationRecordId: 1,
          certificateNumber: 'CERT-2023-002',
          fileData: largeData,
          fileName: 'large-diploma.png',
          fileType: 'image/png',
        });
        expect.fail('应该抛出错误');
      } catch (error: any) {
        expect(error.message).toContain('File size exceeds');
      }
    });
  });

  describe('verifyDiploma', () => {
    it.skip('应该手动验证毕业证', async () => {
      // 先上传一个毕业证
      const smallImageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

      const uploadResult = await caller.studentProfileManagement.uploadDiploma({
        studentId: 1,
        educationRecordId: 1,
        certificateNumber: 'CERT-2023-003',
        fileData: smallImageBase64,
        fileName: 'diploma.png',
        fileType: 'image/png',
      });

      // 获取毕业证列表以获取 ID
      const diplomasResult = await caller.studentProfileManagement.getStudentDiplomas({
        studentId: 1,
      });

      if (diplomasResult.diplomas.length > 0) {
        const diplomaId = diplomasResult.diplomas[0].id;

        const result = await caller.studentProfileManagement.verifyDiploma({
          diplomaId,
          verificationMethod: 'manual',
        });

        expect(result).toHaveProperty('success', true);
        expect(result).toHaveProperty('verificationStatus');
        expect(result).toHaveProperty('isValid');
      }
    });

    it('应该支持学信网验证', async () => {
      const diplomasResult = await caller.studentProfileManagement.getStudentDiplomas({
        studentId: 1,
      });

      if (diplomasResult.diplomas.length > 0) {
        const diplomaId = diplomasResult.diplomas[0].id;

        const result = await caller.studentProfileManagement.verifyDiploma({
          diplomaId,
          verificationMethod: 'xuesinwang',
        });

        expect(result).toHaveProperty('success', true);
        expect(result).toHaveProperty('verificationStatus');
      }
    });

    it('应该支持学校 API 验证', async () => {
      const diplomasResult = await caller.studentProfileManagement.getStudentDiplomas({
        studentId: 1,
      });

      if (diplomasResult.diplomas.length > 0) {
        const diplomaId = diplomasResult.diplomas[0].id;

        const result = await caller.studentProfileManagement.verifyDiploma({
          diplomaId,
          verificationMethod: 'school_api',
          schoolName: '清华大学',
        });

        expect(result).toHaveProperty('success', true);
        expect(result).toHaveProperty('verificationStatus');
      }
    });
  });

  describe('getDiplomaInfo', () => {
    it('应该获取毕业证详细信息', async () => {
      const diplomasResult = await caller.studentProfileManagement.getStudentDiplomas({
        studentId: 1,
      });

      if (diplomasResult.diplomas.length > 0) {
        const diplomaId = diplomasResult.diplomas[0].id;

        const result = await caller.studentProfileManagement.getDiplomaInfo({
          diplomaId,
        });

        expect(result).toHaveProperty('id', diplomaId);
        expect(result).toHaveProperty('studentId');
        expect(result).toHaveProperty('certificateNumber');
        expect(result).toHaveProperty('issueDate');
        expect(result).toHaveProperty('verificationStatus');
      }
    });

    it('应该返回不存在的毕业证错误', async () => {
      try {
        await caller.studentProfileManagement.getDiplomaInfo({
          diplomaId: 99999,
        });
        expect.fail('应该抛出错误');
      } catch (error: any) {
        expect(error.message).toContain('not found');
      }
    });
  });
});
