import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Send, BookOpen } from "lucide-react";
import { toast } from "sonner";

export default function PublishQuestionBank() {
  const { user } = useAuth();
  const [selectedBank, setSelectedBank] = useState<number | null>(null);
  const [selectedClasses, setSelectedClasses] = useState<number[]>([]);
  const [dueDate, setDueDate] = useState("");
  const [open, setOpen] = useState(false);

  const publishMutation = trpc.questions.publishQuestionBank.useMutation({
    onSuccess: () => {
      toast.success("题库发布成功！");
      setSelectedBank(null);
      setSelectedClasses([]);
      setDueDate("");
      setOpen(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handlePublish = () => {
    if (!selectedBank) {
      toast.error("请选择题库");
      return;
    }
    if (selectedClasses.length === 0) {
      toast.error("请选择至少一个班级");
      return;
    }
    publishMutation.mutate({
      bankId: selectedBank,
      classId: selectedClasses[0] || 1,
      studentIds: [],
      dueDate: dueDate ? new Date(dueDate) : undefined,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">发布题库</h1>
          <p className="text-gray-600">选择题库并发布给班级</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* 题库列表 */}
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>可用题库</CardTitle>
                <CardDescription>选择要发布的题库</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { id: 1, name: "Python 基础练习题库", questions: 20, difficulty: "easy" },
                  { id: 2, name: "函数和模块进阶题库", questions: 15, difficulty: "medium" },
                  { id: 3, name: "面向对象编程题库", questions: 18, difficulty: "hard" },
                ].map((bank) => (
                  <Card
                    key={bank.id}
                    className={`cursor-pointer transition-all ${
                      selectedBank === bank.id ? "border-blue-500 bg-blue-50" : ""
                    }`}
                    onClick={() => setSelectedBank(bank.id)}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <BookOpen className="w-5 h-5 text-blue-600" />
                          <div>
                            <h3 className="font-semibold">{bank.name}</h3>
                            <p className="text-sm text-gray-600">
                              {bank.questions} 道题 • {bank.difficulty === "easy" ? "简单" : bank.difficulty === "medium" ? "中等" : "困难"}
                            </p>
                          </div>
                        </div>
                        <Checkbox checked={selectedBank === bank.id} />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* 发布设置 */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>发布设置</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="dueDate">截止日期</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>

                <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full">选择班级</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>选择班级</DialogTitle>
                      <DialogDescription>选择要发布题库的班级</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {[
                        { id: 1, name: "Python 基础班 - 2026年春" },
                        { id: 2, name: "Web 开发班 - 2026年春" },
                        { id: 3, name: "数据分析班 - 2026年春" },
                        { id: 4, name: "AI 应用班 - 2026年春" },
                        { id: 5, name: "云计算班 - 2026年春" },
                      ].map((cls) => (
                        <div key={cls.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`class-${cls.id}`}
                            checked={selectedClasses.includes(cls.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedClasses([...selectedClasses, cls.id]);
                              } else {
                                setSelectedClasses(selectedClasses.filter((id) => id !== cls.id));
                              }
                            }}
                          />
                          <Label htmlFor={`class-${cls.id}`} className="cursor-pointer">
                            {cls.name}
                          </Label>
                        </div>
                      ))}
                    </div>
                    <Button onClick={() => setOpen(false)} className="w-full">
                      确定
                    </Button>
                  </DialogContent>
                </Dialog>

                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-600 mb-2">已选择班级: {selectedClasses.length}</p>
                  <Button
                    onClick={handlePublish}
                    disabled={publishMutation.isPending}
                    className="w-full gap-2"
                  >
                    <Send className="w-4 h-4" />
                    {publishMutation.isPending ? "发布中..." : "发布题库"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
