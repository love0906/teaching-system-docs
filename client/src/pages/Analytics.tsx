import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, Users, BookOpen, Award } from "lucide-react";

const classData = [
  { name: "Python 基础", students: 120, avgScore: 82 },
  { name: "数据结构", students: 95, avgScore: 78 },
  { name: "算法设计", students: 87, avgScore: 75 },
  { name: "Web 开发", students: 150, avgScore: 85 },
];

const scoreDistribution = [
  { name: "优秀(90-100)", value: 240, color: "#10b981" },
  { name: "良好(80-89)", value: 180, color: "#3b82f6" },
  { name: "中等(70-79)", value: 120, color: "#f59e0b" },
  { name: "及格(60-69)", value: 60, color: "#ef4444" },
];

const learningTrend = [
  { week: "第1周", avgScore: 65 },
  { week: "第2周", avgScore: 70 },
  { week: "第3周", avgScore: 75 },
  { week: "第4周", avgScore: 78 },
  { week: "第5周", avgScore: 82 },
  { week: "第6周", avgScore: 85 },
];

export default function Analytics() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">教学数据分析</h1>
          <p className="text-muted-foreground">全面的教学效果评估和学生学习分析</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                总学生数
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">452</div>
              <p className="text-xs text-muted-foreground mt-1">↑ 12% 本月增长</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-green-600" />
                平均成绩
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">81.2</div>
              <p className="text-xs text-muted-foreground mt-1">↑ 3.5 分提升</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Award className="w-5 h-5 text-purple-600" />
                及格率
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">94.2%</div>
              <p className="text-xs text-muted-foreground mt-1">↑ 2.1% 环比</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-orange-600" />
                完成率
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">87.6%</div>
              <p className="text-xs text-muted-foreground mt-1">↑ 5.2% 提升</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>班级成绩对比</CardTitle>
              <CardDescription>各班级平均成绩和学生数</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={classData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="avgScore" fill="#3b82f6" name="平均成绩" />
                  <Bar dataKey="students" fill="#10b981" name="学生数" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>成绩分布</CardTitle>
              <CardDescription>学生成绩等级分布</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={scoreDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {scoreDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>学习趋势</CardTitle>
              <CardDescription>过去6周学生平均成绩变化</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={learningTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="avgScore" stroke="#3b82f6" strokeWidth={2} name="平均成绩" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>风险学生监控</CardTitle>
            <CardDescription>需要关注的学生列表</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { name: "张三", class: "Python 基础", score: 45, risk: "高" },
                { name: "李四", class: "数据结构", score: 52, risk: "高" },
                { name: "王五", class: "Web 开发", score: 58, risk: "中" },
              ].map((student, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div>
                    <p className="font-semibold">{student.name}</p>
                    <p className="text-sm text-muted-foreground">{student.class}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-semibold">{student.score}</p>
                      <p className="text-xs text-muted-foreground">分数</p>
                    </div>
                    <span className={`px-3 py-1 rounded text-xs font-semibold ${
                      student.risk === "高" ? "bg-red-100 text-red-800" : "bg-yellow-100 text-yellow-800"
                    }`}>
                      {student.risk}风险
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
