import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Star, TrendingUp, AlertCircle } from "lucide-react";
import { useRoute } from "wouter";

export default function TeacherEvaluation() {
  const { user } = useAuth();
  const [route, params] = useRoute("/evaluation/:classId");
  const classId = params?.classId ? parseInt(params.classId) : 0;

  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const [participationScore, setParticipationScore] = useState(3);
  const [understandingScore, setUnderstandingScore] = useState(3);
  const [progressScore, setProgressScore] = useState(3);
  const [comment, setComment] = useState("");

  const submitEvaluation = trpc.feedback.submitTeacherEvaluation.useMutation();
  const classStats = trpc.feedback.getClassEvaluationStats.useQuery(
    { classId },
    { enabled: classId > 0 }
  );

  const handleSubmit = async () => {
    if (!selectedStudent) return;

    try {
      await submitEvaluation.mutateAsync({
        studentId: selectedStudent,
        classId,
        participationScore,
        understandingScore,
        progressScore,
        comment,
      });

      setComment("");
      setParticipationScore(3);
      setUnderstandingScore(3);
      setProgressScore(3);
      setSelectedStudent(null);
      classStats.refetch();
    } catch (error) {
      console.error("Failed to submit evaluation:", error);
    }
  };

  const ScoreSlider = ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: number;
    onChange: (v: number) => void;
  }) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-foreground">{label}</label>
        <span className="text-sm font-bold text-blue-600">{value}/5</span>
      </div>
      <input
        type="range"
        min="1"
        max="5"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
      />
      <div className="flex gap-1 justify-between text-xs text-muted-foreground">
        <span>很差</span>
        <span>一般</span>
        <span>中等</span>
        <span>很好</span>
        <span>非常好</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">学生评价管理</h1>
          <p className="text-muted-foreground mt-2">
            对学生的学习表现进行全面评价
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Evaluation Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>学生评价</CardTitle>
                <CardDescription>
                  {selectedStudent ? `评价学生 #${selectedStudent}` : "请选择要评价的学生"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Student Selection */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-3 block">选择学生</label>
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((studentId) => (
                      <button
                        key={studentId}
                        onClick={() => setSelectedStudent(studentId)}
                        className={`p-3 rounded-lg border-2 transition-all text-left ${
                          selectedStudent === studentId
                            ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
                            : "border-border hover:border-blue-300"
                        }`}
                      >
                        <div className="font-medium text-foreground">学生 {studentId}</div>
                        <div className="text-xs text-muted-foreground">ID: {studentId}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedStudent && (
                  <>
                    {/* Score Sliders */}
                    <div className="space-y-6 pt-4 border-t border-border">
                      <ScoreSlider
                        label="参与度"
                        value={participationScore}
                        onChange={setParticipationScore}
                      />
                      <ScoreSlider
                        label="理解度"
                        value={understandingScore}
                        onChange={setUnderstandingScore}
                      />
                      <ScoreSlider
                        label="进度"
                        value={progressScore}
                        onChange={setProgressScore}
                      />
                    </div>

                    {/* Comment */}
                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">
                        评价备注（可选）
                      </label>
                      <Textarea
                        placeholder="请输入对学生的评价和建议..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        className="min-h-24"
                      />
                    </div>

                    {/* Submit Button */}
                    <Button
                      onClick={handleSubmit}
                      disabled={submitEvaluation.isPending}
                      className="w-full"
                    >
                      {submitEvaluation.isPending ? "提交中..." : "提交评价"}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Statistics */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp size={20} />
                  班级评价统计
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {classStats.isLoading ? (
                  <div className="text-center py-4 text-muted-foreground">加载中...</div>
                ) : classStats.data ? (
                  <>
                    <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950">
                      <div className="text-sm text-muted-foreground">已评价学生</div>
                      <div className="text-2xl font-bold text-foreground">
                        {classStats.data.totalStudents}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950">
                      <div className="text-sm text-muted-foreground">平均参与度</div>
                      <div className="text-2xl font-bold text-foreground">
                        {classStats.data.avgParticipation.toFixed(1)}/5
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-950">
                      <div className="text-sm text-muted-foreground">平均理解度</div>
                      <div className="text-2xl font-bold text-foreground">
                        {classStats.data.avgUnderstanding.toFixed(1)}/5
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-orange-50 dark:bg-orange-950">
                      <div className="text-sm text-muted-foreground">平均进度</div>
                      <div className="text-2xl font-bold text-foreground">
                        {classStats.data.avgProgress.toFixed(1)}/5
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-4 text-muted-foreground">
                    <AlertCircle className="mx-auto mb-2" size={24} />
                    <p>暂无数据</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
