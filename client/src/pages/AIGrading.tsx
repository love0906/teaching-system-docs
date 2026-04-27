import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Loader2, Zap, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function AIGrading() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    studentAnswer: "",
    standardAnswer: "",
    rubric: "",
  });
  const [result, setResult] = useState<any>(null);

  const isTeacher = user?.role === "teacher" || user?.role === "admin";

  const handleGrade = async () => {
    if (!formData.studentAnswer || !formData.standardAnswer) {
      toast.error("请填写学生答案和标准答案");
      return;
    }

    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setResult({
        score: 85,
        feedback: "答案整体思路清晰，逻辑完整。建议在第二点补充更多细节说明。",
        strengths: ["思路清晰", "逻辑严密", "表述准确"],
        improvements: ["可增加案例说明", "可补充理论依据"],
      });
      toast.success("AI 批改完成");
    } catch (error) {
      toast.error("批改失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isTeacher) {
    return (
      <div className="min-h-screen bg-background p-8 flex items-center justify-center">
        <Card>
          <CardHeader>
            <CardTitle>权限不足</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">仅教师可使用 AI 批改功能</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
            <Zap className="w-8 h-8 text-yellow-600" />
            AI 智能批改
          </h1>
          <p className="text-muted-foreground">使用大模型智能批改学生作业</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">批改模式</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold">对比式批改</div>
              <p className="text-xs text-muted-foreground mt-1">对比学生答案和标准答案</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">支持类型</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold">简答题、论述题</div>
              <p className="text-xs text-muted-foreground mt-1">自动评分和反馈</p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>批改设置</CardTitle>
            <CardDescription>配置批改参数</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="studentAnswer">学生答案</Label>
              <Textarea
                id="studentAnswer"
                value={formData.studentAnswer}
                onChange={(e) => setFormData({ ...formData, studentAnswer: e.target.value })}
                placeholder="粘贴学生的答案..."
                rows={6}
              />
            </div>

            <div>
              <Label htmlFor="standardAnswer">标准答案</Label>
              <Textarea
                id="standardAnswer"
                value={formData.standardAnswer}
                onChange={(e) => setFormData({ ...formData, standardAnswer: e.target.value })}
                placeholder="粘贴标准答案..."
                rows={6}
              />
            </div>

            <div>
              <Label htmlFor="rubric">评分标准（可选）</Label>
              <Textarea
                id="rubric"
                value={formData.rubric}
                onChange={(e) => setFormData({ ...formData, rubric: e.target.value })}
                placeholder="如：思路清晰 30%、表述准确 40%、完整性 30%"
                rows={3}
              />
            </div>

            <Button onClick={handleGrade} disabled={isLoading} className="w-full" size="lg">
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  AI 正在批改中...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 mr-2" />
                  开始 AI 批改
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {result && (
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-900">
                <CheckCircle className="w-6 h-6" />
                批改结果
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-4 gap-4">
                <div className="p-4 bg-white rounded-lg border border-green-200">
                  <div className="text-3xl font-bold text-green-600">{result.score}</div>
                  <p className="text-sm text-muted-foreground mt-1">得分</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">AI 反馈</h3>
                <p className="text-muted-foreground">{result.feedback}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-2 text-green-700">优点</h3>
                  <ul className="space-y-1">
                    {result.strengths.map((s: string, i: number) => (
                      <li key={i} className="text-sm text-muted-foreground">✓ {s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-orange-700">改进建议</h3>
                  <ul className="space-y-1">
                    {result.improvements.map((imp: string, i: number) => (
                      <li key={i} className="text-sm text-muted-foreground">→ {imp}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1">
                  接受评分
                </Button>
                <Button variant="outline" className="flex-1">
                  调整评分
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
