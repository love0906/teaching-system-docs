import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileText, Send, CheckCircle, Clock, AlertCircle, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useLocation, useRoute } from "wouter";
import { useState } from "react";

export default function AssignmentDetail() {
  const { user } = useAuth();
  const [, params] = useRoute("/assignments/:assignmentId");
  const [, setLocation] = useLocation();
  const assignmentId = parseInt(params?.assignmentId || "1");

  const [submission, setSubmission] = useState("");
  const [openSubmit, setOpenSubmit] = useState(false);
  const [openGrade, setOpenGrade] = useState(false);
  const [gradeData, setGradeData] = useState({ score: 0, feedback: "" });

  // 获取作业详情 - 使用模拟数据
  const { data: assignment, isLoading: assignmentLoading } = trpc.analytics.getClassOverview.useQuery(
    { classId: 1 },
    { enabled: !!assignmentId }
  );
  
  // 使用模拟数据
  const mockAssignment = {
    id: assignmentId,
    title: "Python 第 3 章练习",
    description: "完成第 3 章的所有练习题目，指定提交日期为 2026-04-30。",
    maxScore: 100,
    dueDate: new Date("2026-04-30"),
    status: "active",
  };

  // 获取学生提交
  const { data: submissions, isLoading: submissionsLoading, refetch: refetchSubmissions } = trpc.assignments.listSubmissions.useQuery(
    { assignmentId },
    { enabled: !!assignmentId }
  );

  // 提交作业
  const submitMutation = trpc.assignments.submit.useMutation({
    onSuccess: () => {
      toast.success("作业提交成功");
      setSubmission("");
      setOpenSubmit(false);
      refetchSubmissions();
    },
    onError: (error: any) => {
      toast.error(error.message || "提交失败");
    },
  });

  // 批改作业
  const gradeMutation = trpc.grading.autoGradeAssignment.useMutation({
    onSuccess: () => {
      toast.success("批改完成");
      setGradeData({ score: 0, feedback: "" });
      setOpenGrade(false);
      refetchSubmissions();
    },
    onError: (error: any) => {
      toast.error(error.message || "批改失败");
    },
  });

  const handleSubmit = () => {
    if (!submission.trim()) {
      toast.error("请输入作业内容");
      return;
    }
    submitMutation.mutate({
      assignmentId,
      studentId: user?.id || 1,
      content: submission,
    } as any);
  };

  const handleGrade = (submissionId: number) => {
    gradeMutation.mutate({
      submissionId,
      score: gradeData.score,
      feedback: gradeData.feedback,
    } as any);
  };

  if (assignmentLoading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-gray-200 rounded w-1/3"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  const isTeacher = user?.role === "admin";
  const dueDate = mockAssignment.dueDate ? new Date(mockAssignment.dueDate) : null;
  const isOverdue = dueDate && dueDate < new Date();

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        {/* 返回按钮 */}
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => setLocation("/assignments")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回作业列表
        </Button>

        {/* 作业信息 */}
        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">{mockAssignment.title}</h1>
              <p className="text-muted-foreground">作业 ID: {mockAssignment.id}</p>
            </div>
            {!isTeacher && (
              <Dialog open={openSubmit} onOpenChange={setOpenSubmit}>
                <DialogTrigger asChild>
                  <Button>
                    <Send className="w-4 h-4 mr-2" />
                    提交作业
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>提交作业</DialogTitle>
                    <DialogDescription>提交您的作业内容</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Textarea
                        value={submission}
                        onChange={(e) => setSubmission(e.target.value)}
                        placeholder="输入您的作业内容..."
                        rows={8}
                      />
                    </div>
                    <Button
                      onClick={handleSubmit}
                      disabled={submitMutation.isPending}
                      className="w-full"
                    >
                      {submitMutation.isPending ? "提交中..." : "提交作业"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>

          {/* 作业详情卡片 */}
          <Card>
            <CardHeader>
              <CardTitle>作业详情</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">作业描述</p>
                <p className="text-base">{mockAssignment.description}</p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">满分</p>
                  <p className="text-2xl font-bold">{mockAssignment.maxScore}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">截止日期</p>
                  <p className={`text-lg font-semibold ${isOverdue ? "text-red-600" : "text-green-600"}`}>
                    {mockAssignment.dueDate?.toLocaleDateString("zh-CN")}
                  </p>
                  {isOverdue && (
                    <p className="text-xs text-red-600 mt-1">已超期</p>
                  )}
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">状态</p>
                  <p className="text-lg font-semibold">{mockAssignment.status || "进行中"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 学生提交列表（教师视图） */}
        {isTeacher && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                学生提交
              </CardTitle>
              <CardDescription>共 {submissions?.length || 0} 份提交</CardDescription>
            </CardHeader>
            <CardContent>
              {submissionsLoading ? (
                <div className="text-center py-8">加载中...</div>
              ) : (submissions as any)?.length > 0 ? (
                <div className="space-y-3">
                  {(submissions as any)?.map((sub: any) => (
                    <div
                      key={sub.id}
                      className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-medium">{sub.studentName}</p>
                          <p className="text-sm text-gray-500">{sub.studentEmail}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {sub.status === "graded" ? (
                            <div className="flex items-center gap-1 text-green-600">
                              <CheckCircle className="w-4 h-4" />
                              <span className="text-sm font-medium">{sub.score} 分</span>
                            </div>
                          ) : sub.status === "submitted" ? (
                            <div className="flex items-center gap-1 text-blue-600">
                              <Clock className="w-4 h-4" />
                              <span className="text-sm">待批改</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-gray-600">
                              <AlertCircle className="w-4 h-4" />
                              <span className="text-sm">未提交</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="bg-gray-50 p-3 rounded mb-3 max-h-32 overflow-y-auto">
                        <p className="text-sm text-gray-700">{sub.content}</p>
                      </div>

                      {sub.status !== "graded" && (
                        <Dialog open={openGrade} onOpenChange={setOpenGrade}>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline">
                              批改
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>批改作业</DialogTitle>
                              <DialogDescription>为 {sub.studentName} 的作业评分</DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <label className="text-sm font-medium">分数</label>
                              <input
                                type="number"
                                value={gradeData.score}
                                onChange={(e) =>
                                  setGradeData({
                                    ...gradeData,
                                    score: parseInt(e.target.value) || 0,
                                  })
                                }
                                max={mockAssignment.maxScore}
                                className="w-full px-3 py-2 border rounded-md"
                              />
                              </div>
                              <div>
                                <label className="text-sm font-medium">反馈</label>
                                <Textarea
                                  value={gradeData.feedback}
                                  onChange={(e) =>
                                    setGradeData({
                                      ...gradeData,
                                      feedback: e.target.value,
                                    })
                                  }
                                  placeholder="输入批改反馈..."
                                  rows={4}
                                />
                              </div>
                              <Button
                                onClick={() => handleGrade(sub.id)}
                                disabled={gradeMutation.isPending}
                                className="w-full"
                              >
                                {gradeMutation.isPending ? "批改中..." : "提交批改"}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}

                      {sub.feedback && (
                        <div className="mt-3 p-3 bg-blue-50 rounded border border-blue-200">
                          <p className="text-sm font-medium text-blue-900 mb-1">教师反馈</p>
                          <p className="text-sm text-blue-800">{sub.feedback}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  暂无学生提交
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
