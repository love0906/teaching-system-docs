import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, BookOpen, Zap } from "lucide-react";
import { toast } from "sonner";

export default function Questions() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    type: "single_choice",
    difficulty: "medium",
    answer: "",
  });

  const isTeacher = user?.role === "teacher" || user?.role === "admin";

  const handleCreate = () => {
    if (!formData.title || !formData.content) {
      toast.error("请填写题目标题和内容");
      return;
    }
    toast.success("题目已添加到题库");
    setFormData({ title: "", content: "", type: "single_choice", difficulty: "medium", answer: "" });
    setOpen(false);
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">题库管理</h1>
            <p className="text-muted-foreground">
              {isTeacher ? "创建和管理题目" : "浏览题库"}
            </p>
          </div>
          {isTeacher && (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  添加题目
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>添加新题目</DialogTitle>
                  <DialogDescription>创建一道新的题目</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">题目标题</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="如：Python 中的列表是什么？"
                    />
                  </div>
                  <div>
                    <Label htmlFor="content">题目内容</Label>
                    <Textarea
                      id="content"
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      placeholder="题目详细描述"
                      rows={4}
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="type">题目类型</Label>
                      <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value as any })}>
                        <SelectTrigger id="type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="single_choice">单选题</SelectItem>
                          <SelectItem value="multiple_choice">多选题</SelectItem>
                          <SelectItem value="short_answer">简答题</SelectItem>
                          <SelectItem value="essay">论述题</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="difficulty">难度</Label>
                      <Select value={formData.difficulty} onValueChange={(value) => setFormData({ ...formData, difficulty: value as any })}>
                        <SelectTrigger id="difficulty">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy">简单</SelectItem>
                          <SelectItem value="medium">中等</SelectItem>
                          <SelectItem value="hard">困难</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="answer">标准答案</Label>
                    <Textarea
                      id="answer"
                      value={formData.answer}
                      onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                      placeholder="标准答案"
                      rows={3}
                    />
                  </div>
                  <Button onClick={handleCreate} className="w-full">
                    添加题目
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* 示例题目卡片 */}
          {[
            { id: 1, title: "Python 基础", difficulty: "easy", type: "single_choice" },
            { id: 2, title: "数据结构", difficulty: "medium", type: "multiple_choice" },
            { id: 3, title: "算法设计", difficulty: "hard", type: "essay" },
          ].map((q) => (
            <Card key={q.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  {q.title}
                </CardTitle>
                <CardDescription>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      q.difficulty === "easy" ? "bg-green-100 text-green-800" :
                      q.difficulty === "medium" ? "bg-yellow-100 text-yellow-800" :
                      "bg-red-100 text-red-800"
                    }`}>
                      {q.difficulty === "easy" ? "简单" : q.difficulty === "medium" ? "中等" : "困难"}
                    </span>
                    <span className="text-xs">{q.type}</span>
                  </div>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-x-2">
                  <Button size="sm" variant="outline">
                    查看
                  </Button>
                  {isTeacher && (
                    <>
                      <Button size="sm" variant="outline">
                        编辑
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600">
                        删除
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
