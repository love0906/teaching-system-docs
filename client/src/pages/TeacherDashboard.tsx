import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, Users, FileText, TrendingUp, AlertCircle, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // 获取班级列表
  const { data: classes, isLoading: classesLoading } = trpc.classes.list.useQuery({
    limit: 10,
    offset: 0,
  });

  // 获取班级概览
  const { data: classOverview, isLoading: overviewLoading } = trpc.analytics.getClassOverview.useQuery(
    { classId: classes?.[0]?.id || 1 },
    { enabled: !!classes?.[0]?.id }
  );

  if (classesLoading || overviewLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-gray-200 rounded w-1/3"></div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* 顶部欢迎区 */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            欢迎回来，{user?.name}
          </h1>
          <p className="text-gray-600">
            {new Date().toLocaleDateString("zh-CN", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* 快速统计卡片 */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">我的班级</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{classes?.length || 0}</div>
              <p className="text-xs text-gray-500 mt-2">个班级</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">班级学生</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {classOverview?.totalStudents || 0}
              </div>
              <p className="text-xs text-gray-500 mt-2">名学生</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">平均成绩</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">
                {classOverview?.avgScore?.toFixed(1) || 0}
              </div>
              <p className="text-xs text-gray-500 mt-2">分</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">提交率</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">
                {classOverview?.submissionRate ? (classOverview.submissionRate * 100).toFixed(0) : 0}%
              </div>
              <p className="text-xs text-gray-500 mt-2">作业提交率</p>
            </CardContent>
          </Card>
        </div>

        {/* 主要功能区 */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* 班级管理 */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                班级管理
              </CardTitle>
              <CardDescription>管理您的班级和学生</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {classes?.slice(0, 3).map((cls) => (
                  <div
                    key={cls.id}
                    className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                    onClick={() => setLocation(`/classes/${cls.id}`)}
                  >
                    <p className="font-medium text-gray-900">{cls.name}</p>
                    <p className="text-sm text-gray-500">
                      {cls.classSize || 0} 名学生
                    </p>
                  </div>
                ))}
              </div>
              <Button
                className="w-full"
                onClick={() => setLocation("/classes")}
              >
                <Plus className="w-4 h-4 mr-2" />
                查看所有班级
              </Button>
            </CardContent>
          </Card>

          {/* 作业管理 */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-green-600" />
                作业管理
              </CardTitle>
              <CardDescription>发布和批改作业</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="font-medium text-gray-900">待批改作业</p>
                  <p className="text-sm text-gray-500">0 份</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="font-medium text-gray-900">已批改作业</p>
                  <p className="text-sm text-gray-500">0 份</p>
                </div>
              </div>
              <Button
                className="w-full"
                onClick={() => setLocation("/assignments")}
              >
                <Plus className="w-4 h-4 mr-2" />
                管理作业
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* 数据分析区 */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* 学生表现 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                学生表现
              </CardTitle>
              <CardDescription>班级学生成绩分布</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>优秀 (90-100)</span>
                    <span className="font-medium">25%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: "25%" }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>良好 (80-89)</span>
                    <span className="font-medium">35%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: "35%" }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>中等 (70-79)</span>
                    <span className="font-medium">30%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: "30%" }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>需要帮助 (&lt;70)</span>
                    <span className="font-medium">10%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-red-500 h-2 rounded-full" style={{ width: "10%" }}></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 风险预警 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                风险预警
              </CardTitle>
              <CardDescription>需要关注的学生</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="p-3 border-l-4 border-red-500 bg-red-50 rounded">
                  <p className="font-medium text-gray-900">张三</p>
                  <p className="text-sm text-gray-600">连续3次作业未提交</p>
                </div>
                <div className="p-3 border-l-4 border-orange-500 bg-orange-50 rounded">
                  <p className="font-medium text-gray-900">李四</p>
                  <p className="text-sm text-gray-600">最近3次作业平均分 45 分</p>
                </div>
                <div className="p-3 border-l-4 border-yellow-500 bg-yellow-50 rounded">
                  <p className="font-medium text-gray-900">王五</p>
                  <p className="text-sm text-gray-600">出勤率低于 70%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
