import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";

export default function StudentQuiz() {
  const { user } = useAuth();
  const [selectedBank, setSelectedBank] = useState<number | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const { data: banks } = trpc.questions.getPublishedBanks.useQuery(
    { studentId: user?.id || 0, limit: 20 },
    { enabled: !!user }
  );

  const { data: bankDetails } = trpc.questions.getQuestionBankDetails.useQuery(
    { bankId: selectedBank || 0, studentId: user?.id },
    { enabled: !!selectedBank }
  );

  const submitMutation = trpc.questions.submitAnswers.useMutation({
    onSuccess: () => {
      toast.success("答题提交成功！");
      setSubmitted(true);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = () => {
    if (!selectedBank || !user) return;
    const answerList = bankDetails?.questions?.map((q: any, idx: number) => ({
      questionId: q.id,
      answer: answers[idx] || "",
    })) || [];
    submitMutation.mutate({
      bankId: selectedBank,
      studentId: user.id,
      answers: answerList,
    });
  };

  if (!selectedBank) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">我的练习题库</h1>
            <p className="text-gray-600">选择题库开始答题</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {banks?.map((bank: any) => (
              <Card
                key={bank.id}
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedBank(bank.id)}
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                    {bank.name}
                  </CardTitle>
                  <CardDescription>{bank.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">题目数量:</span>
                      <span className="font-semibold">{bank.questionCount} 道</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">难度:</span>
                      <span className="font-semibold">
                        {bank.difficulty === "easy" ? "简单" : bank.difficulty === "medium" ? "中等" : "困难"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-orange-600">
                      <Clock className="w-4 h-4" />
                      <span>截止时间: {new Date(bank.dueDate).toLocaleDateString()}</span>
                    </div>
                    <Button className="w-full mt-4">开始答题</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!bankDetails) {
    return <div className="p-8">加载中...</div>;
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-8">
        <Card className="max-w-md">
          <CardHeader className="text-center">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <CardTitle>提交成功！</CardTitle>
            <CardDescription>您的答题已成功提交，请等待教师批改</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              className="w-full"
              onClick={() => {
                setSelectedBank(null);
                setAnswers({});
                setSubmitted(false);
                setCurrentQuestion(0);
              }}
            >
              返回题库列表
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const question = bankDetails.questions?.[currentQuestion];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{bankDetails.name}</h1>
          <div className="flex justify-between text-sm text-gray-600">
            <span>第 {currentQuestion + 1} / {bankDetails.totalQuestions} 题</span>
            <span>截止: {new Date(bankDetails.dueDate).toLocaleDateString()}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${((currentQuestion + 1) / bankDetails.totalQuestions) * 100}%` }}
            ></div>
          </div>
        </div>

        {question && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">{question.title}</CardTitle>
            </CardHeader>
            <CardContent>
              {question.type === "multiple_choice" ? (
                <RadioGroup
                  value={answers[currentQuestion] || ""}
                  onValueChange={(value) => setAnswers({ ...answers, [currentQuestion]: value })}
                >
                  <div className="space-y-3">
                    {question.options?.map((option: string, idx: number) => (
                      <div key={idx} className="flex items-center space-x-2">
                        <RadioGroupItem value={option} id={`option-${idx}`} />
                        <Label htmlFor={`option-${idx}`} className="cursor-pointer">
                          {option}
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              ) : (
                <Textarea
                  placeholder="请输入您的答案..."
                  value={answers[currentQuestion] || ""}
                  onChange={(e) => setAnswers({ ...answers, [currentQuestion]: e.target.value })}
                  rows={6}
                />
              )}
            </CardContent>
          </Card>
        )}

        <div className="flex justify-between gap-4">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
          >
            上一题
          </Button>
          {currentQuestion < bankDetails.totalQuestions - 1 ? (
            <Button onClick={() => setCurrentQuestion(currentQuestion + 1)}>下一题</Button>
          ) : (
            <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
              提交答题
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
