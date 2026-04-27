import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, CheckCircle, Clock, TrendingUp, AlertCircle, Plus, ListTodo, Zap } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // 获取学生档案
  const { data: profile, isLoading: profileLoading } = trpc.studentProfile.getProfile.useQuery(
    { studentId: user?.id || 1 },
    { enabled: !!user?.id }
  );

  // 获取待办事项统计
  const { data: todoStats } = trpc.todoItems.getTodoStats.useQuery(
    { studentId: user?.id || 1 },
    { enabled: !!user?.id }
  );

  // 获取待办作业
  const { data: pendingAssignments } = trpc.todoItems.getPendingAssignments.useQuery(
    { studentId: user?.id || 1, limit: 5 },
    { enabled: !!user?.id }
  );

  // 获取待完成反馈
  const { data: pendingFeedback } = trpc.todoItems.getPendingFeedback.useQuery(
    { studentId: user?.id || 1, limit: 5 },
    { enabled: !!user?.id }
  );

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-8">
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
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* 顶部欢迎区 */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            欢迎，{user?.name}
          </h1>
          <p className="text-gray-600">
            查看您的学习进度和课程信息
          </p>
        </div>

        {/* 快速统计卡片 */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">学习能力评分</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {profile?.learningAbilityScore || 0}
              </div>
              <p className="text-xs text-gray-500 mt-2">分</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">我的课程</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">3</div>
              <p className="text-xs text-gray-500 mt-2">门课程</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">待完成作业</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">{todoStats?.pending || 5}</div>
              <p className="text-xs text-gray-500 mt-2">份</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">平均成绩</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">
                {profile?.learningAbilityScore || 0}
              </div>
              <p className="text-xs text-gray-500 mt-2">分</p>
            </CardContent>
          </Card>
        </div>

        {/* 我的待办事项 */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <ListTodo className="w-6 h-6 text-blue-600" />
            我的待办事项
          </h2>

          {/* 待办事项统计 */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="border-l-4 border-l-red-500">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-red-600">{todoStats?.urgent || 0}</div>
                  <div className="text-sm text-muted-foreground mt-2 flex items-center justify-center gap-1">
                    <Zap size={16} className="text-red-600" />
                    紧急待办
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-orange-500">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600">{todoStats?.pending || 0}</div>
                  <div className="text-sm text-muted-foreground mt-2">未提交作业</div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-yellow-500">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-600">{todoStats?.submitted || 0}</div>
                  <div className="text-sm text-muted-foreground mt-2">待批改作业</div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-purple-500">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">{todoStats?.feedback || 0}</div>
                  <div className="text-sm text-muted-foreground mt-2">待完成反馈</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 待办事项列表 */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* 待办作业 */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">待办作业</CardTitle>
                <CardDescription>即将到期的作业和待批改的作业</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {pendingAssignments?.pending && pendingAssignments.pending.length > 0 ? (
                  <div className="space-y-2">
                    {pendingAssignments.pending.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded-lg border-l-4 flex justify-between items-start cursor-pointer hover:shadow-md transition-shadow ${
                          item.priority === "urgent"
                            ? "border-l-red-500 bg-red-50"
                            : item.priority === "high"
                            ? "border-l-orange-500 bg-orange-50"
                            : "border-l-blue-500 bg-blue-50"
                        }`}
                        onClick={() => setLocation("/assignments")}
                      >
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{item.title}</p>
                          <p className="text-xs text-gray-600 mt-1">
                            截止: {item.dueDate?.toLocaleDateString()}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-bold px-2 py-1 rounded whitespace-nowrap ml-2 ${
                            item.priority === "urgent"
                              ? "bg-red-200 text-red-800"
                              : item.priority === "high"
                              ? "bg-orange-200 text-orange-800"
                              : "bg-blue-200 text-blue-800"
                          }`}
                        >
                          {item.priority === "urgent" ? "紧急" : item.priority === "high" ? "高" : "普通"}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    <CheckCircle className="mx-auto mb-2" size={32} />
                    <p>暂无待办作业</p>
                  </div>
                )}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setLocation("/assignments")}
                >
                  查看所有作业
                </Button>
              </CardContent>
            </Card>

            {/* 待完成反馈 */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">待完成反馈</CardTitle>
                <CardDescription>需要提交反馈的项目</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {pendingFeedback?.assignments && pendingFeedback.assignments.length > 0 ? (
                  <div className="space-y-2">
                    {pendingFeedback.assignments.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-lg border-l-4 border-l-purple-500 bg-purple-50 cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => setLocation("/feedback/1")}
                      >
                        <p className="font-medium text-gray-900 text-sm">{item.title}</p>
                        <p className="text-xs text-gray-600 mt-1">
                          提交于: {item.createdAt?.toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    <CheckCircle className="mx-auto mb-2" size={32} />
                    <p>暂无待完成反馈</p>
                  </div>
                )}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setLocation("/feedback/1")}
                >
                  查看所有反馈
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 主要功能区 */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* 我的课程 */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                我的课程
              </CardTitle>
              <CardDescription>您正在学习的课程</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {[
                  { name: "Python 编程基础", progress: 75, teacher: "张老师" },
                  { name: "Web 开发入门", progress: 60, teacher: "李老师" },
                  { name: "数据分析与可视化", progress: 45, teacher: "王老师" },
                ].map((course, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-medium text-gray-900">{course.name}</p>
                        <p className="text-xs text-gray-500">{course.teacher}</p>
                      </div>
                      <span className="text-sm font-medium text-blue-600">{course.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${course.progress}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
              <Button
                className="w-full"
                onClick={() => setLocation("/classes")}
              >
                查看所有课程
              </Button>
            </CardContent>
          </Card>

          {/* 学习进度 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                学习进度
              </CardTitle>
              <CardDescription>您最近的学习统计</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium">本周学习时间</span>
                    <span className="text-purple-600 font-medium">12 小时</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-purple-500 h-2 rounded-full" style={{ width: "60%" }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium">作业完成率</span>
                    <span className="text-purple-600 font-medium">85%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-purple-500 h-2 rounded-full" style={{ width: "85%" }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium">知识点掌握度</span>
                    <span className="text-purple-600 font-medium">72%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-purple-500 h-2 rounded-full" style={{ width: "72%" }}></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 学习建议 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-green-600" />
              学习建议
            </CardTitle>
            <CardDescription>基于您的学习情况</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 border-l-4 border-green-500 bg-green-50 rounded">
                <p className="font-medium text-gray-900">✓ 保持良好</p>
                <p className="text-sm text-gray-600">您的作业完成率很高，继续保持！</p>
              </div>
              <div className="p-3 border-l-4 border-yellow-500 bg-yellow-50 rounded">
                <p className="font-medium text-gray-900">⚠ 需要加强</p>
                <p className="text-sm text-gray-600">Python 第 5 章的知识点掌握度较低，建议复习</p>
              </div>
              <div className="p-3 border-l-4 border-blue-500 bg-blue-50 rounded">
                <p className="font-medium text-gray-900">💡 推荐</p>
                <p className="text-sm text-gray-600">根据您的学习进度，推荐学习"数据结构与算法"</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
