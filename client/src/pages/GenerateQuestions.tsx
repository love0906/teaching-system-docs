import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, Sparkles, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function GenerateQuestions() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    knowledgeTitle: "Python 数据结构",
    knowledgeDescription: "学习 Python 中的列表、字典、集合等基本数据结构",
    questionCount: 5,
    difficulty: "medium",
    questionType: "single_choice",
  });

  const handleGenerate = async () => {
    if (!formData.knowledgeTitle || !formData.knowledgeDescription) {
      toast.error("请填写知识点信息");
      return;
    }

    setIsLoading(true);
    try {
      // 模拟 LLM 调用
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockQuestions = [
        {
          title: "Python 列表的创建方式",
          content: "以下哪种方式可以创建一个 Python 列表？",
          options: ["list = {1, 2, 3}", "list = [1, 2, 3]", "list = (1, 2, 3)", "list = 1, 2, 3"],
          answer: "list = [1, 2, 3]",
          explanation: "Python 列表使用方括号 [] 创建，而 {} 创建集合，() 创建元组。"
        },
        {
          title: "列表的索引访问",
          content: "对于列表 lst = [10, 20, 30, 40, 50]，lst[-1] 的值是？",
          options: ["10", "20", "40", "50"],
          answer: "50",
          explanation: "负索引从列表末尾开始计数，-1 表示最后一个元素。"
        },
        {
          title: "字典的键值对",
          content: "创建一个字典，其中键为 'name'，值为 'Alice'，正确的方式是？",
          options: ["{'name': 'Alice'}", "{'name' = 'Alice'}", "{name: 'Alice'}", "['name', 'Alice']"],
          answer: "{'name': 'Alice'}",
          explanation: "Python 字典使用冒号分隔键和值，使用花括号包围。"
        },
        {
          title: "集合的特性",
          content: "关于 Python 集合（set），以下说法正确的是？",
          options: ["集合中可以有重复元素", "集合是有序的", "集合中的元素是唯一的", "集合可以包含列表"],
          answer: "集合中的元素是唯一的",
          explanation: "集合是无序的，不允许重复元素，且元素必须是不可变类型。"
        },
        {
          title: "列表方法",
          content: "使用哪个方法可以向列表末尾添加一个元素？",
          options: ["add()", "append()", "insert()", "extend()"],
          answer: "append()",
          explanation: "append() 方法向列表末尾添加单个元素，而 extend() 添加可迭代对象的所有元素。"
        },
      ];

      setGeneratedQuestions(mockQuestions);
      setShowPreview(true);
      toast.success(`成功生成 ${mockQuestions.length} 道题目！`);
    } catch (error) {
      toast.error("生成题目失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = () => {
    toast.success("题目已保存到题库");
    setShowPreview(false);
    setGeneratedQuestions([]);
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-blue-600" />
            AI 自动生成题库
          </h1>
          <p className="text-muted-foreground">
            使用大模型智能生成符合知识点的高质量题目
          </p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>题目生成配置</CardTitle>
            <CardDescription>填写知识点信息和生成参数</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 知识点信息 */}
            <div className="space-y-4">
              <h3 className="font-semibold">知识点信息</h3>
              <div>
                <Label htmlFor="title">知识点标题</Label>
                <Input
                  id="title"
                  value={formData.knowledgeTitle}
                  onChange={(e) => setFormData({ ...formData, knowledgeTitle: e.target.value })}
                  placeholder="如：Python 数据结构"
                />
              </div>
              <div>
                <Label htmlFor="description">知识点描述</Label>
                <Textarea
                  id="description"
                  value={formData.knowledgeDescription}
                  onChange={(e) => setFormData({ ...formData, knowledgeDescription: e.target.value })}
                  placeholder="详细描述该知识点的内容"
                  rows={4}
                />
              </div>
            </div>

            {/* 生成参数 */}
            <div className="space-y-4">
              <h3 className="font-semibold">生成参数</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="count">题目数量</Label>
                  <Select value={String(formData.questionCount)} onValueChange={(v) => setFormData({ ...formData, questionCount: parseInt(v) })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 5, 10].map(n => (
                        <SelectItem key={n} value={String(n)}>{n} 道</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="difficulty">难度</Label>
                  <Select value={formData.difficulty} onValueChange={(v) => setFormData({ ...formData, difficulty: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">简单</SelectItem>
                      <SelectItem value="medium">中等</SelectItem>
                      <SelectItem value="hard">困难</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="type">题型</Label>
                  <Select value={formData.questionType} onValueChange={(v) => setFormData({ ...formData, questionType: v })}>
                    <SelectTrigger>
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
              </div>
            </div>

            <Button 
              onClick={handleGenerate} 
              disabled={isLoading}
              className="w-full"
              size="lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  生成中...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  生成题目
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* 生成结果预览 */}
        {showPreview && (
          <Dialog open={showPreview} onOpenChange={setShowPreview}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  生成结果预览
                </DialogTitle>
                <DialogDescription>
                  共生成 {generatedQuestions.length} 道题目，请检查后保存
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {generatedQuestions.map((q, idx) => (
                  <Card key={idx} className="border-l-4 border-l-blue-600">
                    <CardContent className="pt-6">
                      <div className="mb-3">
                        <p className="font-semibold text-sm text-muted-foreground">题目 {idx + 1}</p>
                        <p className="font-semibold">{q.title}</p>
                      </div>
                      <p className="text-sm mb-3">{q.content}</p>
                      
                      {q.options && (
                        <div className="space-y-2 mb-3">
                          {q.options.map((opt: string, i: number) => (
                            <div key={i} className="text-sm p-2 bg-muted rounded">
                              {String.fromCharCode(65 + i)}. {opt}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="p-3 bg-green-50 dark:bg-green-950/30 rounded border border-green-200 dark:border-green-800">
                        <p className="text-sm font-semibold text-green-900 dark:text-green-100 mb-1">答案：{q.answer}</p>
                        <p className="text-sm text-green-800 dark:text-green-200">{q.explanation}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="flex gap-3 justify-end mt-6">
                <Button variant="outline" onClick={() => setShowPreview(false)}>
                  取消
                </Button>
                <Button onClick={handleSave}>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  保存题目
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* 历史生成记录 */}
        <Card>
          <CardHeader>
            <CardTitle>最近生成的题库</CardTitle>
            <CardDescription>查看之前生成的题目</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { id: 1, title: "Python 基础", count: 5, date: "2026-04-27", status: "已保存" },
                { id: 2, title: "数据结构", count: 8, date: "2026-04-26", status: "已保存" },
                { id: 3, title: "算法设计", count: 10, date: "2026-04-25", status: "已保存" },
              ].map(item => (
                <div key={item.id} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.count} 道题目 · {item.date}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                      {item.status}
                    </span>
                    <Button size="sm" variant="outline">查看</Button>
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
