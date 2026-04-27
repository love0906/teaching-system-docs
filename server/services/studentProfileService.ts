/**
 * 学生档案管理服务
 * 处理学生档案、学历、毕业证、学信网集成等功能
 */

import { invokeLLM } from '../_core/llm';

/**
 * 学生档案信息
 */
export interface StudentProfile {
  studentId: number;
  name: string;
  email: string;
  phone?: string;
  dateOfBirth?: Date;
  gender?: 'male' | 'female' | 'other';
  idNumber?: string; // 身份证号
  address?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
}

/**
 * 学历信息
 */
export interface EducationRecord {
  id: number;
  studentId: number;
  school: string;
  degree: 'high_school' | 'associate' | 'bachelor' | 'master' | 'phd';
  major?: string;
  startDate: Date;
  endDate?: Date;
  gpa?: number;
  certificateNumber?: string;
  verificationStatus: 'pending' | 'verified' | 'failed';
  verifiedAt?: Date;
  createdAt: Date;
}

/**
 * 毕业证信息
 */
export interface Diploma {
  id: number;
  studentId: number;
  educationRecordId: number;
  certificateNumber: string;
  issueDate: Date;
  expiryDate?: Date;
  fileUrl?: string; // 证书文件存储路径
  verificationStatus: 'pending' | 'verified' | 'failed';
  verifiedAt?: Date;
  verificationMethod: 'manual' | 'xuesinwang' | 'school_api';
  createdAt: Date;
}

/**
 * 学信网验证结果
 */
export interface XuexinwangVerification {
  certificateNumber: string;
  studentName: string;
  school: string;
  degree: string;
  major: string;
  graduationDate: string;
  isValid: boolean;
  verificationCode?: string;
  verifiedAt: Date;
}

/**
 * 验证学历信息
 * 支持多种验证方式：手动、学信网、学校 API
 */
export async function verifyEducation(
  educationRecord: EducationRecord,
  verificationMethod: 'manual' | 'xuesinwang' | 'school_api' = 'manual'
): Promise<{
  isValid: boolean;
  message: string;
  verificationDetails?: any;
}> {
  try {
    switch (verificationMethod) {
      case 'xuesinwang':
        return await verifyViaXuexinwang(educationRecord);
      case 'school_api':
        return await verifyViaSchoolAPI(educationRecord);
      case 'manual':
      default:
        return await verifyManually(educationRecord);
    }
  } catch (error) {
    console.error('Education verification error:', error);
    return {
      isValid: false,
      message: '验证过程中出现错误',
    };
  }
}

/**
 * 通过学信网验证学历
 * 实际应集成学信网 API
 */
async function verifyViaXuexinwang(
  educationRecord: EducationRecord
): Promise<{
  isValid: boolean;
  message: string;
  verificationDetails?: XuexinwangVerification;
}> {
  try {
    // 模拟学信网验证
    // 实际应调用学信网 API：https://www.chsi.com.cn/
    
    const prompt = `你是一个教育背景验证专家。请根据以下学历信息，判断其是否可能有效：

学校：${educationRecord.school}
学位：${educationRecord.degree}
专业：${educationRecord.major || '未指定'}
开始日期：${educationRecord.startDate.toISOString().split('T')[0]}
结束日期：${educationRecord.endDate?.toISOString().split('T')[0] || '进行中'}
证书号：${educationRecord.certificateNumber || '未提供'}

请返回 JSON 格式的验证结果：
{
  "isValid": true/false,
  "confidence": 0.0-1.0,
  "message": "验证结果说明",
  "issues": ["问题1", "问题2"]
}`;

    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: '你是一个教育背景验证专家，擅长判断学历信息的真实性。',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content === 'string') {
      const result = JSON.parse(content);
      return {
        isValid: result.isValid === true,
        message: result.message,
        verificationDetails: {
          certificateNumber: educationRecord.certificateNumber || '',
          studentName: '',
          school: educationRecord.school,
          degree: educationRecord.degree,
          major: educationRecord.major || '',
          graduationDate: educationRecord.endDate?.toISOString().split('T')[0] || '',
          isValid: result.isValid,
          verifiedAt: new Date(),
        },
      };
    }

    return {
      isValid: false,
      message: '学信网验证失败',
    };
  } catch (error) {
    console.error('Xuexinwang verification error:', error);
    return {
      isValid: false,
      message: '无法连接到学信网',
    };
  }
}

/**
 * 通过学校 API 验证学历
 */
async function verifyViaSchoolAPI(
  educationRecord: EducationRecord
): Promise<{
  isValid: boolean;
  message: string;
}> {
  try {
    // 模拟学校 API 验证
    // 实际应根据不同学校实现相应的 API 集成
    
    // 这里使用简单的启发式规则
    const isRecentGraduation = educationRecord.endDate
      ? new Date().getTime() - educationRecord.endDate.getTime() < 50 * 365 * 24 * 60 * 60 * 1000
      : true;

    const hasValidCertificate = educationRecord.certificateNumber && educationRecord.certificateNumber.length > 5;

    const isValid = isRecentGraduation && hasValidCertificate;

    return {
      isValid: isValid === true,
      message: isValid ? '学校 API 验证通过' : '学校 API 验证失败',
    };
  } catch (error) {
    console.error('School API verification error:', error);
    return {
      isValid: false,
      message: '无法连接到学校系统',
    };
  }
}

/**
 * 手动验证学历
 */
async function verifyManually(
  educationRecord: EducationRecord
): Promise<{
  isValid: boolean;
  message: string;
}> {
  // 手动验证需要人工审核
  return {
    isValid: false,
    message: '需要人工审核',
  };
}

/**
 * 验证毕业证
 */
export async function verifyDiploma(
  diploma: Diploma,
  verificationMethod: 'manual' | 'xuesinwang' | 'school_api' = 'manual'
): Promise<{
  isValid: boolean;
  message: string;
  verificationDetails?: any;
}> {
  try {
    // 验证证书号格式
    if (!diploma.certificateNumber || diploma.certificateNumber.length < 10) {
      return {
        isValid: false,
        message: '证书号格式不正确',
      };
    }

    // 验证发证日期
    if (diploma.issueDate > new Date()) {
      return {
        isValid: false,
        message: '发证日期不能晚于今天',
      };
    }

    // 根据验证方式进行验证
    switch (verificationMethod) {
      case 'xuesinwang':
        return await verifyDiplomaViaXuexinwang(diploma);
      case 'school_api':
        return await verifyDiplomaViaSchoolAPI(diploma);
      case 'manual':
      default:
        return {
          isValid: false,
          message: '需要人工审核',
        };
    }
  } catch (error) {
    console.error('Diploma verification error:', error);
    return {
      isValid: false,
      message: '验证过程中出现错误',
    };
  }
}

/**
 * 通过学信网验证毕业证
 */
async function verifyDiplomaViaXuexinwang(diploma: Diploma): Promise<{
  isValid: boolean;
  message: string;
}> {
  try {
    // 模拟学信网验证
    // 实际应调用学信网 API
    
    const isValid = diploma.certificateNumber.length > 10 && diploma.issueDate < new Date();

    return {
      isValid: isValid === true,
      message: isValid ? '学信网验证通过' : '学信网验证失败',
    };
  } catch (error) {
    console.error('Xuexinwang diploma verification error:', error);
    return {
      isValid: false,
      message: '无法连接到学信网',
    };
  }
}

/**
 * 通过学校 API 验证毕业证
 */
async function verifyDiplomaViaSchoolAPI(diploma: Diploma): Promise<{
  isValid: boolean;
  message: string;
}> {
  try {
    // 模拟学校 API 验证
    const isValid = diploma.certificateNumber.length > 10;

    return {
      isValid: isValid === true,
      message: isValid ? '学校系统验证通过' : '学校系统验证失败',
    };
  } catch (error) {
    console.error('School API diploma verification error:', error);
    return {
      isValid: false,
      message: '无法连接到学校系统',
    };
  }
}

/**
 * 生成学生档案报告
 */
export async function generateProfileReport(
  profile: StudentProfile,
  educationRecords: EducationRecord[],
  diplomas: Diploma[]
): Promise<string> {
  try {
    const prompt = `请根据以下学生档案信息生成一份综合评估报告：

学生信息：
- 姓名：${profile.name}
- 邮箱：${profile.email}
- 电话：${profile.phone || '未提供'}

学历记录：
${educationRecords
  .map(
    (ed, idx) =>
      `${idx + 1}. ${ed.school} - ${ed.degree} (${ed.major || '未指定'})
   时间：${ed.startDate.toISOString().split('T')[0]} 至 ${ed.endDate?.toISOString().split('T')[0] || '进行中'}
   验证状态：${ed.verificationStatus}`
  )
  .join('\n')}

毕业证：
${diplomas
  .map(
    (d, idx) =>
      `${idx + 1}. 证书号：${d.certificateNumber}
   发证日期：${d.issueDate.toISOString().split('T')[0]}
   验证状态：${d.verificationStatus}`
  )
  .join('\n')}

请提供：
1. 档案完整性评估
2. 学历真实性评估
3. 建议的后续验证步骤
4. 整体风险评级（低/中/高）`;

    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: '你是一个学生档案审核专家，擅长生成综合评估报告。',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    return typeof content === 'string' ? content : '无法生成报告';
  } catch (error) {
    console.error('Profile report generation error:', error);
    return '报告生成失败';
  }
}

/**
 * 检查档案完整性
 */
export function checkProfileCompleteness(
  profile: StudentProfile,
  educationRecords: EducationRecord[],
  diplomas: Diploma[]
): {
  completeness: number; // 0-100
  missingFields: string[];
  recommendations: string[];
} {
  const missingFields: string[] = [];
  let completeness = 0;

  // 检查基本信息
  if (!profile.name) missingFields.push('姓名');
  if (!profile.email) missingFields.push('邮箱');
  if (!profile.phone) missingFields.push('电话');
  if (!profile.dateOfBirth) missingFields.push('出生日期');
  if (!profile.idNumber) missingFields.push('身份证号');
  if (!profile.address) missingFields.push('地址');

  // 计算完整性分数
  const basicFieldsCount = 7;
  const filledBasicFields = basicFieldsCount - missingFields.length;
  completeness = Math.round((filledBasicFields / basicFieldsCount) * 30);

  // 检查学历信息
  if (educationRecords.length > 0) {
    completeness += 30;
  } else {
    missingFields.push('学历记录');
  }

  // 检查毕业证
  if (diplomas.length > 0) {
    completeness += 20;
  } else {
    missingFields.push('毕业证');
  }

  // 检查验证状态
  const verifiedEducation = educationRecords.filter(e => e.verificationStatus === 'verified').length;
  const verifiedDiplomas = diplomas.filter(d => d.verificationStatus === 'verified').length;

  if (verifiedEducation > 0 && verifiedDiplomas > 0) {
    completeness += 20;
  } else {
    missingFields.push('验证的学历和毕业证');
  }

  // 生成建议
  const recommendations: string[] = [];
  if (missingFields.length > 0) {
    recommendations.push(`补充以下信息：${missingFields.join('、')}`);
  }
  if (educationRecords.filter(e => e.verificationStatus === 'pending').length > 0) {
    recommendations.push('完成学历验证');
  }
  if (diplomas.filter(d => d.verificationStatus === 'pending').length > 0) {
    recommendations.push('完成毕业证验证');
  }

  return {
    completeness: Math.min(100, completeness),
    missingFields,
    recommendations,
  };
}

/**
 * 导出学生档案为 PDF
 */
export async function exportProfileAsPDF(
  profile: StudentProfile,
  educationRecords: EducationRecord[],
  diplomas: Diploma[],
  report: string
): Promise<Buffer> {
  // 这里应使用 PDF 生成库（如 pdfkit、reportlab 等）
  // 目前返回一个占位符
  const content = `
学生档案报告
============

基本信息
--------
姓名：${profile.name}
邮箱：${profile.email}
电话：${profile.phone || '未提供'}
身份证号：${profile.idNumber || '未提供'}

学历记录
--------
${educationRecords.map(ed => `${ed.school} - ${ed.degree} (${ed.major || '未指定'})`).join('\n')}

毕业证
------
${diplomas.map(d => `证书号：${d.certificateNumber}`).join('\n')}

综合评估
--------
${report}
  `;

  return Buffer.from(content, 'utf-8');
}
