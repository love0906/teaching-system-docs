import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, FileText, BarChart3, Zap, Shield, ArrowRight, CheckCircle } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  // 已登录用户 - 显示系统主页
  if (isAuthenticated && user) {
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

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setLocation("/quiz")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-6 h-6 text-yellow-600" />
                  我的练习
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">完成教师发布的练习题库</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setLocation("/publish-quiz")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-purple-600" />
                  发布题库
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">生成并发布练习题库给学生</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setLocation("/profiles")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-6 h-6 text-pink-600" />
                  学生档案
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">管理学生信息和成绩</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // 未登录用户 - 显示登录页面
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600">
      {/* 导航栏 */}
      <nav className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <BookOpen className="w-8 h-8 text-white" />
              <span className="text-2xl font-bold text-white">教学辅助系统</span>
            </div>
            <Button onClick={() => window.location.href = getLoginUrl()} className="bg-white text-blue-600 hover:bg-gray-100">
              登录
            </Button>
          </div>
        </div>
      </nav>

      {/* 主内容 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* 左侧文案 */}
          <div className="text-white">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              智能教学<br />
              <span className="bg-gradient-to-r from-yellow-300 to-pink-300 bg-clip-text text-transparent">
                辅助系统
              </span>
            </h1>
            <p className="text-xl text-gray-100 mb-8 leading-relaxed">
              为教师和学生提供一体化的教学管理平台。支持自动化题库生成、智能批改、学生档案管理等功能，帮助提升教学效率和学生学习效果。
            </p>
            <Button
              onClick={() => window.location.href = getLoginUrl()}
              className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-6 text-lg"
            >
              立即登录 <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>

          {/* 右侧功能卡片 */}
          <div className="space-y-4">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-6 text-white hover:bg-white/20 transition-all">
              <div className="flex items-start gap-4">
                <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-lg mb-2">智能题库生成</h3>
                  <p className="text-gray-200">使用 AI 根据知识点自动生成练习题库，支持多种题型和难度</p>
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-6 text-white hover:bg-white/20 transition-all">
              <div className="flex items-start gap-4">
                <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-lg mb-2">自动化批改</h3>
                  <p className="text-gray-200">LLM 驱动的智能批改系统，自动评分和生成反馈</p>
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-6 text-white hover:bg-white/20 transition-all">
              <div className="flex items-start gap-4">
                <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-lg mb-2">学生档案管理</h3>
                  <p className="text-gray-200">完整的学生信息、成绩、学习能力评分和就业信息管理</p>
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-6 text-white hover:bg-white/20 transition-all">
              <div className="flex items-start gap-4">
                <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-lg mb-2">教学数据分析</h3>
                  <p className="text-gray-200">班级统计、学生成绩分析、学习趋势监控</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 底部统计 */}
      <div className="bg-white/10 backdrop-blur-md border-t border-white/20 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-4 gap-8 text-center text-white">
            <div>
              <div className="text-4xl font-bold mb-2">2000+</div>
              <p className="text-gray-200">并发用户支持</p>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">13</div>
              <p className="text-gray-200">核心功能模块</p>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">AI</div>
              <p className="text-gray-200">LLM 驱动</p>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">100%</div>
              <p className="text-gray-200">云端部署</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
