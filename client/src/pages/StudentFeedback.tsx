import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Star, MessageSquare, AlertCircle } from "lucide-react";
import { useRoute } from "wouter";

export default function StudentFeedback() {
  const { user } = useAuth();
  const [route, params] = useRoute("/feedback/:classId");
  const classId = params?.classId ? parseInt(params.classId) : 0;

  const [feedbackType, setFeedbackType] = useState<"knowledge_point" | "teaching" | "question" | "llm_explanation">(
    "knowledge_point"
  );
  const [rating, setRating] = useState(3);
  const [comment, setComment] = useState("");
  const [hoveredRating, setHoveredRating] = useState(0);

  const submitFeedback = trpc.feedback.submitStudentFeedback.useMutation();
  const feedbackHistory = trpc.feedback.getStudentFeedbackHistory.useQuery(
    { studentId: user?.id || 0, classId, limit: 10 },
    { enabled: !!user?.id && classId > 0 }
  );

  const handleSubmit = async () => {
    if (!user) return;

    try {
      await submitFeedback.mutateAsync({
        classId,
        type: feedbackType,
        rating,
        comment,
      });

      setComment("");
      setRating(3);
      feedbackHistory.refetch();
    } catch (error) {
      console.error("Failed to submit feedback:", error);
    }
  };

  const feedbackTypeLabels = {
    knowledge_point: "知识点评价",
    teaching: "讲解质量",
    question: "题目难度",
    llm_explanation: "AI 解析质量",
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">学习反馈</h1>
          <p className="text-muted-foreground mt-2">
            您的反馈对我们改进教学质量很重要，请认真填写
          </p>
        </div>

        {/* Feedback Form */}
        <Card>
          <CardHeader>
            <CardTitle>提交反馈</CardTitle>
            <CardDescription>帮助我们了解您的学习体验</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Feedback Type Selection */}
            <div>
              <label className="text-sm font-medium text-foreground mb-3 block">反馈类型</label>
              <div className="grid grid-cols-2 gap-3">
                {(Object.entries(feedbackTypeLabels) as Array<[typeof feedbackType, string]>).map(
                  ([type, label]) => (
                    <button
                      key={type}
                      onClick={() => setFeedbackType(type)}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        feedbackType === type
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
                          : "border-border hover:border-blue-300"
                      }`}
                    >
                      <div className="text-sm font-medium text-foreground">{label}</div>
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Rating */}
            <div>
              <label className="text-sm font-medium text-foreground mb-3 block">评分（1-5 星）</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      size={32}
                      className={`${
                        star <= (hoveredRating || rating)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {rating === 1 && "很差"}
                {rating === 2 && "一般"}
                {rating === 3 && "中等"}
                {rating === 4 && "很好"}
                {rating === 5 && "非常好"}
              </p>
            </div>

            {/* Comment */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">详细意见（可选）</label>
              <Textarea
                placeholder="请输入您的详细反馈或建议..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="min-h-32"
              />
            </div>

            {/* Submit Button */}
            <Button
              onClick={handleSubmit}
              disabled={submitFeedback.isPending}
              className="w-full"
            >
              {submitFeedback.isPending ? "提交中..." : "提交反馈"}
            </Button>
          </CardContent>
        </Card>

        {/* Feedback History */}
        <Card>
          <CardHeader>
            <CardTitle>反馈历史</CardTitle>
            <CardDescription>您最近提交的反馈记录</CardDescription>
          </CardHeader>
          <CardContent>
            {feedbackHistory.isLoading ? (
              <div className="text-center py-8 text-muted-foreground">加载中...</div>
            ) : feedbackHistory.data && feedbackHistory.data.length > 0 ? (
              <div className="space-y-4">
                {(feedbackHistory.data as any[]).map((feedback: any) => (
                  <div
                    key={feedback.id}
                    className="p-4 rounded-lg border border-border bg-card hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <MessageSquare size={16} className="text-blue-500" />
                        <span className="font-medium text-foreground">
                          {feedbackTypeLabels[feedback.type as keyof typeof feedbackTypeLabels]}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={14}
                            className={
                              star <= feedback.rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }
                          />
                        ))}
                      </div>
                    </div>
                    {feedback.comment && (
                      <p className="text-sm text-muted-foreground mb-2">{feedback.comment}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {new Date(feedback.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="mx-auto mb-2" size={32} />
                <p>暂无反馈记录</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
