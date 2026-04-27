import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useRoute } from "wouter";
import { AlertCircle } from "lucide-react";

export default function FeedbackAnalytics() {
  const { user } = useAuth();
  const [route, params] = useRoute("/feedback-analytics/:classId");
  const classId = params?.classId ? parseInt(params.classId) : 0;

  const feedbackStats = trpc.feedback.getFeedbackStats.useQuery(
    { classId },
    { enabled: classId > 0 }
  );

  const classEvalStats = trpc.feedback.getClassEvaluationStats.useQuery(
    { classId },
    { enabled: classId > 0 }
  );

  // 模拟反馈数据用于图表
  const feedbackChartData = [
    { type: "知识点", count: 45, avgRating: 4.2 },
    { type: "讲解质量", count: 38, avgRating: 4.1 },
    { type: "题目难度", count: 52, avgRating: 3.8 },
    { type: "AI 解析", count: 31, avgRating: 3.9 },
  ];

  const ratingDistribution = [
    { name: "1星", value: 5, color: "#ef4444" },
    { name: "2星", value: 8, color: "#f97316" },
    { name: "3星", value: 25, color: "#eab308" },
    { name: "4星", value: 42, color: "#84cc16" },
    { name: "5星", value: 66, color: "#22c55e" },
  ];

  const evaluationChartData = [
    { metric: "参与度", score: classEvalStats.data?.avgParticipation || 0 },
    { metric: "理解度", score: classEvalStats.data?.avgUnderstanding || 0 },
    { metric: "进度", score: classEvalStats.data?.avgProgress || 0 },
  ];

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">反馈数据分析</h1>
          <p className="text-muted-foreground mt-2">
            班级反馈统计和教学质量分析
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">166</div>
                <div className="text-sm text-muted-foreground mt-2">总反馈数</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">4.0</div>
                <div className="text-sm text-muted-foreground mt-2">平均评分</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">
                  {classEvalStats.data?.totalStudents || 0}
                </div>
                <div className="text-sm text-muted-foreground mt-2">已评价学生</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600">92%</div>
                <div className="text-sm text-muted-foreground mt-2">满意度</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Feedback by Type */}
          <Card>
            <CardHeader>
              <CardTitle>反馈类型分布</CardTitle>
              <CardDescription>各类型反馈的数量和平均评分</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={feedbackChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="count" fill="#3b82f6" name="反馈数" />
                  <Bar yAxisId="right" dataKey="avgRating" fill="#10b981" name="平均评分" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Rating Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>评分分布</CardTitle>
              <CardDescription>各评分等级的反馈数量</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={ratingDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {ratingDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Evaluation Scores */}
          <Card>
            <CardHeader>
              <CardTitle>教师评价统计</CardTitle>
              <CardDescription>班级学生表现评分</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={evaluationChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="metric" />
                  <YAxis domain={[0, 5]} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#8b5cf6" name="平均分" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Feedback Trends */}
          <Card>
            <CardHeader>
              <CardTitle>反馈趋势</CardTitle>
              <CardDescription>最近 7 天的反馈数量</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { day: "周一", count: 18 },
                  { day: "周二", count: 24 },
                  { day: "周三", count: 21 },
                  { day: "周四", count: 19 },
                  { day: "周五", count: 28 },
                  { day: "周六", count: 15 },
                  { day: "周日", count: 12 },
                ].map((item) => (
                  <div key={item.day} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{item.day}</span>
                    <div className="flex items-center gap-2">
                      <div
                        className="h-2 bg-blue-500 rounded"
                        style={{ width: `${(item.count / 30) * 100}px` }}
                      />
                      <span className="text-sm font-medium text-foreground w-8 text-right">
                        {item.count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Insights */}
        <Card>
          <CardHeader>
            <CardTitle>数据洞察</CardTitle>
            <CardDescription>基于反馈数据的分析和建议</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
              <div className="flex gap-3">
                <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <h4 className="font-medium text-blue-900 dark:text-blue-100">讲解质量优秀</h4>
                  <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
                    讲解质量评分最高（4.1/5），说明教学方法得到学生认可。建议继续保持现有教学风格。
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800">
              <div className="flex gap-3">
                <AlertCircle className="text-orange-600 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <h4 className="font-medium text-orange-900 dark:text-orange-100">题目难度需调整</h4>
                  <p className="text-sm text-orange-800 dark:text-orange-200 mt-1">
                    题目难度评分较低（3.8/5），建议适当降低难度或增加讲解深度，帮助学生更好理解。
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
              <div className="flex gap-3">
                <AlertCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <h4 className="font-medium text-green-900 dark:text-green-100">学生参与度高</h4>
                  <p className="text-sm text-green-800 dark:text-green-200 mt-1">
                    班级平均参与度评分 {(classEvalStats.data?.avgParticipation || 0).toFixed(1)}/5，学生学习积极性高。
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
