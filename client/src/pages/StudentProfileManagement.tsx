import { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, AlertCircle, Upload, FileText, Loader2 } from 'lucide-react';
import { DiplomaPreview } from '@/components/DiplomaPreview';

export default function StudentProfileManagement() {
  const { user } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [certificateNumber, setCertificateNumber] = useState('');
  const [verificationMethod, setVerificationMethod] = useState<'manual' | 'xuesinwang' | 'school_api'>('manual');
  const [schoolName, setSchoolName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  // 获取档案完整度
  const { data: completenessData, isLoading: isLoadingCompleteness } = trpc.studentProfileManagement.getProfileCompleteness.useQuery(
    { studentId: user?.id || 0 },
    { enabled: !!user?.id }
  );

  // 获取档案信息
  const { data: profileData } = trpc.studentProfileManagement.getProfileInfo.useQuery(
    { studentId: user?.id || 0 },
    { enabled: !!user?.id }
  );

  // 获取毕业证
  const { data: diplomasData, refetch: refetchDiplomas } = trpc.studentProfileManagement.getStudentDiplomas.useQuery(
    { studentId: user?.id || 0 },
    { enabled: !!user?.id }
  );

  // 上传毕业证
  const uploadDiplomaMutation = trpc.studentProfileManagement.uploadDiploma.useMutation({
    onSuccess: () => {
      setSelectedFile(null);
      setCertificateNumber('');
      refetchDiplomas();
      alert('毕业证上传成功！');
    },
    onError: (error) => {
      alert(`上传失败: ${error.message}`);
    },
  });

  // 验证毕业证
  const verifyDiplomaMutation = trpc.studentProfileManagement.verifyDiploma.useMutation({
    onSuccess: () => {
      refetchDiplomas();
      alert('验证完成！');
    },
    onError: (error) => {
      alert(`验证失败: ${error.message}`);
    },
  });

  // 更新档案信息
  const updateProfileMutation = trpc.studentProfileManagement.updateProfileInfo.useMutation({
    onSuccess: () => {
      alert('档案信息更新成功！');
    },
    onError: (error) => {
      alert(`更新失败: ${error.message}`);
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUploadDiploma = async () => {
    if (!selectedFile || !certificateNumber) {
      alert('请选择文件并输入证书号');
      return;
    }

    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const fileData = e.target?.result as string;
        const base64Data = fileData.split(',')[1] || fileData;

        await uploadDiplomaMutation.mutateAsync({
          studentId: user?.id || 0,
          educationRecordId: 1, // 假设使用第一条学历记录
          certificateNumber,
          fileData: base64Data,
          fileName: selectedFile.name,
          fileType: selectedFile.type,
        });
      };
      reader.readAsDataURL(selectedFile);
    } finally {
      setIsUploading(false);
    }
  };

  const handleVerifyDiploma = async (diplomaId: number) => {
    setIsVerifying(true);
    try {
      await verifyDiplomaMutation.mutateAsync({
        diplomaId,
        verificationMethod,
        schoolName: verificationMethod === 'school_api' ? schoolName : undefined,
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const getVerificationStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'text-green-600';
      case 'failed':
        return 'text-red-600';
      case 'pending':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  const getVerificationStatusLabel = (status: string) => {
    switch (status) {
      case 'verified':
        return '已验证';
      case 'failed':
        return '验证失败';
      case 'pending':
        return '待验证';
      default:
        return '未知';
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>请登录后查看档案管理</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">学生档案管理</h1>
        <p className="text-gray-600 mt-2">管理您的学历信息、毕业证和就业信息</p>
      </div>

      {/* 档案完整度卡片 */}
      {!isLoadingCompleteness && completenessData && (
        <Card>
          <CardHeader>
            <CardTitle>档案完整度</CardTitle>
            <CardDescription>完成您的档案信息以获得更好的学习体验</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">完整度: {completenessData.completenessPercentage}%</span>
              </div>
              <Progress value={completenessData.completenessPercentage} className="h-3" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {completenessData.items.map((item) => (
                <div key={item.name} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  {item.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-yellow-600" />
                  )}
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-600">{item.weight}% 权重</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 标签页 */}
      <Tabs defaultValue="diploma" className="space-y-4">
        <TabsList>
          <TabsTrigger value="diploma">毕业证管理</TabsTrigger>
          <TabsTrigger value="profile">档案信息</TabsTrigger>
        </TabsList>

        {/* 毕业证管理标签页 */}
        <TabsContent value="diploma" className="space-y-4">
          {/* 上传毕业证 */}
          <Card>
            <CardHeader>
              <CardTitle>上传毕业证</CardTitle>
              <CardDescription>上传您的毕业证照片或 PDF 文件</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="certificate-number">证书号</Label>
                <Input
                  id="certificate-number"
                  placeholder="请输入毕业证号"
                  value={certificateNumber}
                  onChange={(e) => setCertificateNumber(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="file-upload">选择文件</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50">
                  <input
                    id="file-upload"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm font-medium">点击选择文件或拖拽上传</p>
                    <p className="text-xs text-gray-500">支持 JPG, PNG, PDF 格式，最大 10MB</p>
                  </label>
                </div>
                {/* 图片预览 */}
                {selectedFile && (
                  <DiplomaPreview
                    file={selectedFile}
                    onClear={() => setSelectedFile(null)}
                  />
                )}
              </div>

              <Button
                onClick={handleUploadDiploma}
                disabled={isUploading || !selectedFile || !certificateNumber}
                className="w-full"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    上传中...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    上传毕业证
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* 毕业证列表 */}
          {diplomasData && diplomasData.diplomas.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>我的毕业证</CardTitle>
                <CardDescription>共 {diplomasData.total} 份毕业证</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {diplomasData.diplomas.map((diploma: any) => (
                  <div key={diploma.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <FileText className="w-5 h-5 text-blue-600 mt-1" />
                        <div>
                          <p className="font-medium">证书号: {diploma.certificateNumber}</p>
                          <p className="text-sm text-gray-600">
                            颁发日期: {new Date(diploma.issueDate).toLocaleDateString('zh-CN')}
                          </p>
                        </div>
                      </div>
                      <span className={`text-sm font-medium ${getVerificationStatusColor(diploma.verificationStatus)}`}>
                        {getVerificationStatusLabel(diploma.verificationStatus)}
                      </span>
                    </div>

                    {diploma.verificationStatus === 'pending' && (
                      <div className="space-y-3 pt-3 border-t">
                        <div className="space-y-2">
                          <Label>验证方式</Label>
                          <select
                            value={verificationMethod}
                            onChange={(e) => setVerificationMethod(e.target.value as any)}
                            className="w-full px-3 py-2 border rounded-md"
                          >
                            <option value="manual">手动验证</option>
                            <option value="xuesinwang">学信网验证</option>
                            <option value="school_api">学校 API 验证</option>
                          </select>
                        </div>

                        {verificationMethod === 'school_api' && (
                          <div className="space-y-2">
                            <Label htmlFor="school-name">学校名称</Label>
                            <Input
                              id="school-name"
                              placeholder="请输入学校名称"
                              value={schoolName}
                              onChange={(e) => setSchoolName(e.target.value)}
                            />
                          </div>
                        )}

                        <Button
                          onClick={() => handleVerifyDiploma(diploma.id)}
                          disabled={isVerifying || (verificationMethod === 'school_api' && !schoolName)}
                          className="w-full"
                        >
                          {isVerifying ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              验证中...
                            </>
                          ) : (
                            '开始验证'
                          )}
                        </Button>
                      </div>
                    )}

                    {diploma.verificationStatus === 'verified' && diploma.verifiedAt && (
                      <Alert className="bg-green-50 border-green-200">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-800">
                          已于 {new Date(diploma.verifiedAt).toLocaleDateString('zh-CN')} 验证通过
                        </AlertDescription>
                      </Alert>
                    )}

                    {diploma.verificationStatus === 'failed' && (
                      <Alert className="bg-red-50 border-red-200">
                        <AlertCircle className="h-4 w-4 text-red-600" />
                        <AlertDescription className="text-red-800">
                          验证失败，请检查证书信息或重新上传
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* 档案信息标签页 */}
        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>基本信息</CardTitle>
              <CardDescription>更新您的学历和就业信息</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="university">大学</Label>
                  <Input
                    id="university"
                    placeholder="请输入大学名称"
                    defaultValue={profileData?.profile?.university || ''}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="major">专业</Label>
                  <Input
                    id="major"
                    placeholder="请输入专业"
                    defaultValue={profileData?.profile?.major || ''}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="graduation-year">毕业年份</Label>
                  <Input
                    id="graduation-year"
                    type="number"
                    placeholder="请输入毕业年份"
                    defaultValue={profileData?.profile?.graduationYear || ''}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="education">学历</Label>
                  <Input
                    id="education"
                    placeholder="请输入学历"
                    defaultValue={profileData?.profile?.education || ''}
                  />
                </div>
              </div>

              <div className="border-t pt-4 mt-4">
                <h3 className="font-semibold mb-4">就业信息</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="employment-company">公司</Label>
                    <Input
                      id="employment-company"
                      placeholder="请输入公司名称"
                      defaultValue={profileData?.profile?.employmentCompany || ''}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="employment-city">城市</Label>
                    <Input
                      id="employment-city"
                      placeholder="请输入城市"
                      defaultValue={profileData?.profile?.employmentCity || ''}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="employment-salary">薪资</Label>
                    <Input
                      id="employment-salary"
                      placeholder="请输入薪资"
                      defaultValue={profileData?.profile?.employmentSalary || ''}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="employment-industry">行业</Label>
                    <Input
                      id="employment-industry"
                      placeholder="请输入行业"
                      defaultValue={profileData?.profile?.employmentIndustry || ''}
                    />
                  </div>
                </div>
              </div>

              <Button className="w-full mt-4">保存档案信息</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
