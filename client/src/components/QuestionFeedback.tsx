import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Star, MessageCircle, ThumbsUp } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface QuestionFeedbackProps {
  questionId: number;
  classId: number;
  onFeedbackSubmitted?: () => void;
}

export default function QuestionFeedback({
  questionId,
  classId,
  onFeedbackSubmitted,
}: QuestionFeedbackProps) {
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [hoverRating, setHoverRating] = useState(0);

  // API calls
  const submitFeedbackMutation = trpc.questionFeedback.submitFeedback.useMutation();
  const { data: feedbackData } = trpc.questionFeedback.getQuestionFeedback.useQuery({
    questionId,
    classId,
    page: 1,
    limit: 5,
  });
  const { data: statsData } = trpc.questionFeedback.getFeedbackStats.useQuery({
    questionId,
    classId,
  });

  const handleSubmitFeedback = async () => {
    if (rating === 0) {
      alert("请选择评分");
      return;
    }

    try {
      await submitFeedbackMutation.mutateAsync({
        questionId,
        classId,
        rating,
        comment: comment || undefined,
      });

      setRating(5);
      setComment("");
      setShowForm(false);
      onFeedbackSubmitted?.();
    } catch (error) {
      console.error("Failed to submit feedback:", error);
      alert("提交反馈失败，请重试");
    }
  };

  const stats = statsData || {
    totalFeedback: 0,
    averageRating: 0,
    ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  };

  const feedbacks = feedbackData?.data || [];

  return (
    <div className="space-y-4">
      {/* Feedback Statistics */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">题目反馈</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "取消" : "提交反馈"}
          </Button>
        </div>

        {/* Stats Display */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <div className="text-2xl font-bold text-blue-600">
              {stats.averageRating.toFixed(1)}
            </div>
            <div className="text-sm text-gray-600">平均评分</div>
            <div className="flex gap-1 mt-1">
              {[1, 2, 3, 4, 5].map(i => (
                <Star
                  key={i}
                  size={16}
                  className={
                    i <= Math.round(stats.averageRating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                  }
                />
              ))}
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">
              {stats.totalFeedback}
            </div>
            <div className="text-sm text-gray-600">总反馈数</div>
          </div>
        </div>

        {/* Rating Distribution */}
        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map(rating => {
            const count =
              (stats.ratingDistribution as Record<number, number>)[rating] || 0;
            const percentage =
              stats.totalFeedback > 0
                ? (count / stats.totalFeedback) * 100
                : 0;
            return (
              <div key={rating} className="flex items-center gap-2">
                <span className="text-sm w-8">{rating}★</span>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-yellow-400 h-2 rounded-full transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-sm text-gray-600 w-8">{count}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Feedback Form */}
      {showForm && (
        <Card className="p-4">
          <h4 className="font-semibold mb-4">提交反馈</h4>

          {/* Rating Selection */}
          <div className="mb-4">
            <label className="text-sm font-medium mb-2 block">评分</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(r => (
                <button
                  key={r}
                  onClick={() => setRating(r)}
                  onMouseEnter={() => setHoverRating(r)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    size={32}
                    className={
                      r <= (hoverRating || rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Comment */}
          <div className="mb-4">
            <label className="text-sm font-medium mb-2 block">评论（可选）</label>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="请输入你的反馈意见..."
              maxLength={1000}
              className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
            <div className="text-xs text-gray-500 mt-1">
              {comment.length}/1000
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-2">
            <Button
              onClick={handleSubmitFeedback}
              disabled={submitFeedbackMutation.isPending}
            >
              {submitFeedbackMutation.isPending ? "提交中..." : "提交反馈"}
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowForm(false)}
              disabled={submitFeedbackMutation.isPending}
            >
              取消
            </Button>
          </div>
        </Card>
      )}

      {/* Feedback List */}
      {feedbacks.length > 0 && (
        <Card className="p-4">
          <h4 className="font-semibold mb-4">最近反馈</h4>
          <div className="space-y-3">
            {feedbacks.map(feedback => (
              <div
                key={feedback.id}
                className="pb-3 border-b last:border-b-0 last:pb-0"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(i => (
                      <Star
                        key={i}
                        size={16}
                        className={
                          i <= (feedback.rating || 0)
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }
                      />
                    ))}
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(feedback.createdAt).toLocaleDateString()}
                  </span>
                </div>
                {feedback.comment && (
                  <p className="text-sm text-gray-700">{feedback.comment}</p>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
