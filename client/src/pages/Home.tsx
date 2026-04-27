import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, FileText, BarChart3, Zap, Shield } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              教学辅助系统
            </h1>
            <p className="text-xl text-gray-600">欢迎, {user?.name}</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setLocation("/dashboard")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-6 h-6 text-blue-600" />
                  仪表板
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">查看您的学习和教学统计</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setLocation("/classes")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-green-600" />
                  班级管理
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">创建和管理班级</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setLocation("/assignments")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-6 h-6 text-orange-600" />
                  作业管理
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">发布和批改作业</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setLocation("/questions")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-6 h-6 text-yellow-600" />
                  题库管理
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">创建和管理题库</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setLocation("/profile")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-6 h-6 text-purple-600" />
                  个人档案
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">管理学习和就业信息</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-6 h-6 text-red-600" />
                  更多功能
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">敬请期待...</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center mx-auto mb-6">
            <BookOpen className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            教学辅助系统
          </h1>
          <p className="text-2xl text-gray-600 mb-8">
            智能教学平台，助力教师和学生成长
          </p>
          <Button size="lg" onClick={() => window.location.href = getLoginUrl()}>
            登录系统
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-blue-600" />
                班级管理
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                轻松创建和管理班级，跟踪班级进度和学生信息。支持班级阶段管理（预科、学习、项目、结业）。
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-6 h-6 text-green-600" />
                作业管理
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                发布作业、跟踪提交情况、自动批改。支持多种题目类型和难度设置。
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-6 h-6 text-yellow-600" />
                智能功能
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                AI 辅助批改、知识图谱、个性化学习推荐。让教学更高效，学习更有效。
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-16 p-8 bg-white rounded-lg shadow-lg">
          <h2 className="text-3xl font-bold mb-4">系统特性</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold mb-2">支持 2000+ 并发用户</h3>
                <p className="text-muted-foreground">高性能架构，支持大规模教学应用</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold mb-2">数据安全</h3>
                <p className="text-muted-foreground">企业级加密和安全保护</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                <BarChart3 className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold mb-2">数据分析</h3>
                <p className="text-muted-foreground">详细的学习和教学数据统计</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                <Zap className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="font-semibold mb-2">AI 驱动</h3>
                <p className="text-muted-foreground">集成大模型，智能批改和推荐</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
