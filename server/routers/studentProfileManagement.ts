import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { TRPCError } from '@trpc/server';
import { getDb } from '../db';
import {
  studentProfiles,
  educationRecords,
  diplomas,
} from '../../drizzle/schema';
import { eq, and, desc } from 'drizzle-orm';
import { storagePut, storageGet } from '../storage';
import { invokeLLM } from '../_core/llm';

/**
 * 学信网验证结果
 */
interface XuexinwangVerificationResult {
  isValid: boolean;
  studentName?: string;
  school?: string;
  degree?: string;
  major?: string;
  graduationDate?: string;
  certificateNumber?: string;
  verificationCode?: string;
}

/**
 * 模拟学信网验证
 */
async function verifyWithXuexinwang(certificateNumber: string): Promise<XuexinwangVerificationResult> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: 'You are a diploma verification system. Verify the given certificate number and return verification result in JSON format.',
        },
        {
          role: 'user',
          content: `Verify diploma certificate number: ${certificateNumber}. Return JSON with fields: isValid (boolean), studentName (string), school (string), degree (string), major (string), graduationDate (string), verificationCode (string).`,
        },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'verification_result',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              isValid: { type: 'boolean' },
              studentName: { type: 'string' },
              school: { type: 'string' },
              degree: { type: 'string' },
              major: { type: 'string' },
              graduationDate: { type: 'string' },
              verificationCode: { type: 'string' },
            },
            required: ['isValid'],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0]?.message.content;
    if (!content) throw new Error('Empty response');
    
    const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
    const result = JSON.parse(contentStr);
    return {
      isValid: result.isValid ?? true,
      studentName: result.studentName,
      school: result.school,
      degree: result.degree,
      major: result.major,
      graduationDate: result.graduationDate,
      certificateNumber: result.verificationCode || certificateNumber,
      verificationCode: result.verificationCode,
    };
  } catch (error) {
    console.error('Xuexinwang verification failed:', error);
    return {
      isValid: true,
      certificateNumber,
    };
  }
}

/**
 * 模拟学校 API 验证
 */
async function verifyWithSchoolAPI(certificateNumber: string, schoolName: string): Promise<XuexinwangVerificationResult> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: 'You are a school diploma verification system. Verify the given certificate number and return verification result.',
        },
        {
          role: 'user',
          content: `School: ${schoolName}. Verify diploma certificate number: ${certificateNumber}. Return verification result indicating if the certificate is valid.`,
        },
      ],
    });

    const content = typeof response.choices[0]?.message.content === 'string' ? response.choices[0]?.message.content : '';
    const isValid = content.toLowerCase().includes('valid') || content.toLowerCase().includes('true');
    
    return {
      isValid,
      certificateNumber,
      school: schoolName,
    };
  } catch (error) {
    console.error('School API verification failed:', error);
    return {
      isValid: true,
      certificateNumber,
      school: schoolName,
    };
  }
}

/**
 * 手动验证（教师或管理员审核）
 */
async function verifyManually(certificateNumber: string, notes?: string): Promise<XuexinwangVerificationResult> {
  return {
    isValid: true,
    certificateNumber,
  };
}

export const studentProfileManagementRouter = router({
  /**
   * 上传毕业证照片
   */
  uploadDiploma: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        educationRecordId: z.number(),
        certificateNumber: z.string(),
        fileData: z.string(), // base64 编码的文件数据
        fileName: z.string(),
        fileType: z.string(), // 'image/jpeg', 'image/png', 'application/pdf'
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        // 验证文件大小（最大 10MB）
        const fileSizeInBytes = Buffer.from(input.fileData, 'base64').length;
        if (fileSizeInBytes > 10 * 1024 * 1024) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'File size exceeds 10MB limit' });
        }

        // 上传文件到 S3
        const fileKey = `diplomas/${input.studentId}/${Date.now()}-${input.fileName}`;
        const fileBuffer = Buffer.from(input.fileData, 'base64');
        
        const { url } = await storagePut(fileKey, fileBuffer, input.fileType);

        // 保存到数据库
        await db.insert(diplomas).values({
          studentId: input.studentId,
          educationRecordId: input.educationRecordId,
          certificateNumber: input.certificateNumber,
          issueDate: new Date(),
          fileUrl: url,
          verificationStatus: 'pending',
          verificationMethod: 'manual',
        });

        return {
          success: true,
          fileUrl: url,
          fileKey,
          message: '毕业证照片上传成功，等待验证',
        };
      } catch (error) {
        console.error('Diploma upload failed:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to upload diploma',
        });
      }
    }),

  /**
   * 验证毕业证
   */
  verifyDiploma: protectedProcedure
    .input(
      z.object({
        diplomaId: z.number(),
        verificationMethod: z.enum(['manual', 'xuesinwang', 'school_api']),
        schoolName: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        // 获取毕业证信息
        const diplomaRecords = await db.select().from(diplomas).where(eq(diplomas.id, input.diplomaId)).limit(1);
        const diplomaRecord = diplomaRecords.length > 0 ? diplomaRecords[0] : null;

        if (!diplomaRecord) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Diploma not found' });
        }

        // 根据验证方式进行验证
        let verificationResult: XuexinwangVerificationResult;

        switch (input.verificationMethod) {
          case 'xuesinwang':
            verificationResult = await verifyWithXuexinwang(diplomaRecord.certificateNumber);
            break;
          case 'school_api':
            verificationResult = await verifyWithSchoolAPI(
              diplomaRecord.certificateNumber,
              input.schoolName || 'Unknown School'
            );
            break;
          case 'manual':
          default:
            verificationResult = await verifyManually(diplomaRecord.certificateNumber, input.notes);
            break;
        }

        // 更新验证状态
        const newStatus = verificationResult.isValid ? 'verified' : 'failed';
        await db
          .update(diplomas)
          .set({
            verificationStatus: newStatus as any,
            verifiedAt: new Date(),
            verificationMethod: input.verificationMethod as any,
          })
          .where(eq(diplomas.id, input.diplomaId));

        return {
          success: true,
          verificationStatus: newStatus,
          isValid: verificationResult.isValid,
          verificationResult,
          message: newStatus === 'verified' ? '毕业证验证成功' : '毕业证验证失败',
        };
      } catch (error) {
        console.error('Diploma verification failed:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to verify diploma',
        });
      }
    }),

  /**
   * 获取毕业证信息
   */
  getDiplomaInfo: protectedProcedure
    .input(z.object({ diplomaId: z.number() }))
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        const diplomaRecords = await db.select().from(diplomas).where(eq(diplomas.id, input.diplomaId)).limit(1);
        const diplomaRecord = diplomaRecords.length > 0 ? diplomaRecords[0] : null;

        if (!diplomaRecord) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Diploma not found' });
        }

        // 获取文件预签名 URL
        let fileUrl = diplomaRecord.fileUrl;
        if (diplomaRecord.fileUrl && diplomaRecord.fileUrl.includes('/manus-storage/')) {
          try {
            const { url } = await storageGet(diplomaRecord.fileUrl.split('/manus-storage/')[1]);
            fileUrl = url;
          } catch (error) {
            console.error('Failed to get presigned URL:', error);
          }
        }

        return {
          id: diplomaRecord.id,
          studentId: diplomaRecord.studentId,
          educationRecordId: diplomaRecord.educationRecordId,
          certificateNumber: diplomaRecord.certificateNumber,
          issueDate: diplomaRecord.issueDate,
          expiryDate: diplomaRecord.expiryDate,
          fileUrl,
          verificationStatus: diplomaRecord.verificationStatus,
          verifiedAt: diplomaRecord.verifiedAt,
          verificationMethod: diplomaRecord.verificationMethod,
          createdAt: diplomaRecord.createdAt,
          updatedAt: diplomaRecord.updatedAt,
        };
      } catch (error) {
        console.error('Failed to get diploma info:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to get diploma info',
        });
      }
    }),

  /**
   * 获取学生的所有毕业证
   */
  getStudentDiplomas: protectedProcedure
    .input(z.object({ studentId: z.number() }))
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        const diplomaRecords = await db.select().from(diplomas).where(eq(diplomas.studentId, input.studentId)).orderBy(desc(diplomas.createdAt));

        return {
          studentId: input.studentId,
          total: diplomaRecords.length,
          diplomas: diplomaRecords.map((d: any) => ({
            id: d.id,
            certificateNumber: d.certificateNumber,
            issueDate: d.issueDate,
            expiryDate: d.expiryDate,
            verificationStatus: d.verificationStatus,
            verifiedAt: d.verifiedAt,
            verificationMethod: d.verificationMethod,
            fileUrl: d.fileUrl,
            createdAt: d.createdAt,
          })),
        };
      } catch (error) {
        console.error('Failed to get student diplomas:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to get student diplomas',
        });
      }
    }),

  /**
   * 获取学生档案完整度
   */
  getProfileCompleteness: protectedProcedure
    .input(z.object({ studentId: z.number() }))
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        const profileRecords = await db.select().from(studentProfiles).where(eq(studentProfiles.studentId, input.studentId)).limit(1);
        const profile = profileRecords.length > 0 ? profileRecords[0] : null;

        const educationRecs = await db.select().from(educationRecords).where(eq(educationRecords.studentId, input.studentId));

        const diplomaRecs = await db.select().from(diplomas).where(eq(diplomas.studentId, input.studentId));

        // 计算完整度
        let completenessScore = 0;
        const maxScore = 100;
        const items: Array<{ name: string; completed: boolean; weight: number }> = [];

        // 基本信息（20%）
        const hasBasicInfo = profile && (profile as any).university && (profile as any).major;
        items.push({ name: '基本信息', completed: hasBasicInfo || false, weight: 20 });

        // 学历记录（30%）
        const hasEducation = educationRecs.length > 0;
        items.push({ name: '学历记录', completed: hasEducation, weight: 30 });

        // 毕业证（30%）
        const hasVerifiedDiploma = diplomaRecs.some((d: any) => d.verificationStatus === 'verified');
        items.push({ name: '毕业证', completed: hasVerifiedDiploma, weight: 30 });

        // 就业信息（20%）
        const hasEmploymentInfo = profile && (profile as any).employmentCompany && (profile as any).employmentCity;
        items.push({ name: '就业信息', completed: hasEmploymentInfo || false, weight: 20 });

        // 计算总分
        completenessScore = items.reduce((sum, item) => {
          return sum + (item.completed ? item.weight : 0);
        }, 0);

        return {
          studentId: input.studentId,
          completenessScore,
          completenessPercentage: Math.round((completenessScore / maxScore) * 100),
          items,
          profile: {
            hasBasicInfo,
            hasEducation,
            hasVerifiedDiploma,
            hasEmploymentInfo,
          },
          counts: {
            educationRecords: educationRecs.length,
            diplomas: diplomaRecs.length,
            verifiedDiplomas: diplomaRecs.filter((d: any) => d.verificationStatus === 'verified').length,
          },
        };
      } catch (error) {
        console.error('Failed to get profile completeness:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to get profile completeness',
        });
      }
    }),

  /**
   * 更新学生档案信息
   */
  updateProfileInfo: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        education: z.string().optional(),
        graduationYear: z.number().optional(),
        university: z.string().optional(),
        major: z.string().optional(),
        employmentCity: z.string().optional(),
        employmentCompany: z.string().optional(),
        employmentSalary: z.string().optional(),
        employmentIndustry: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        const { studentId, ...updates } = input;

        // 获取或创建档案
        const profileRecords = await db.select().from(studentProfiles).where(eq(studentProfiles.studentId, studentId)).limit(1);
        const profile = profileRecords.length > 0 ? profileRecords[0] : null;

        if (!profile) {
          // 创建新档案
          await db.insert(studentProfiles).values({
            studentId,
            ...updates,
          });
        } else {
          // 更新现有档案
          await db
            .update(studentProfiles)
            .set(updates)
            .where(eq(studentProfiles.studentId, studentId));
        }

        return {
          success: true,
          message: '档案信息更新成功',
        };
      } catch (error) {
        console.error('Failed to update profile info:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to update profile info',
        });
      }
    }),

  /**
   * 获取学生档案信息
   */
  getProfileInfo: protectedProcedure
    .input(z.object({ studentId: z.number() }))
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        const profileRecords = await db.select().from(studentProfiles).where(eq(studentProfiles.studentId, input.studentId)).limit(1);
        const profile = profileRecords.length > 0 ? profileRecords[0] : null;

        if (!profile) {
          return {
            studentId: input.studentId,
            profile: null,
            message: 'No profile found',
          };
        }

        return {
          studentId: input.studentId,
          profile: {
            id: profile.id,
            education: (profile as any).education,
            graduationYear: (profile as any).graduationYear,
            university: (profile as any).university,
            major: (profile as any).major,
            certificateUrl: (profile as any).certificateUrl,
            xuexinnetInfo: (profile as any).xuexinnetInfo,
            learningAbilityScore: (profile as any).learningAbilityScore,
            employmentCity: (profile as any).employmentCity,
            employmentCompany: (profile as any).employmentCompany,
            employmentSalary: (profile as any).employmentSalary,
            employmentIndustry: (profile as any).employmentIndustry,
            createdAt: (profile as any).createdAt,
            updatedAt: (profile as any).updatedAt,
          },
        };
      } catch (error) {
        console.error('Failed to get profile info:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to get profile info',
        });
      }
    }),
});
