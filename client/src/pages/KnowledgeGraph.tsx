import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Network, BookMarked } from "lucide-react";
import { toast } from "sonner";

export default function KnowledgeGraph() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });

  const isTeacher = user?.role === "teacher" || user?.role === "admin";

  const handleCreate = () => {
    if (!formData.title) {
      toast.error("请填写知识点标题");
      return;
    }
    toast.success("知识点已添加");
    setFormData({ title: "", description: "" });
    setOpen(false);
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              <Network className="w-8 h-8 text-blue-600" />
              知识图谱
            </h1>
            <p className="text-muted-foreground">
              {isTeacher ? "构建和管理知识体系" : "浏览知识图谱"}
            </p>
          </div>
          {isTeacher && (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  添加知识点
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>添加新知识点</DialogTitle>
                  <DialogDescription>创建一个新的知识点</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">知识点标题</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="如：Python 数据结构"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">描述</Label>
                    <Input
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="知识点详细描述"
                    />
                  </div>
                  <Button onClick={handleCreate} className="w-full">
                    添加知识点
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* 示例知识点卡片 */}
          {[
            { id: 1, title: "Python 基础", subtopics: 5, students: 120 },
            { id: 2, title: "数据结构", subtopics: 8, students: 95 },
            { id: 3, title: "算法设计", subtopics: 6, students: 87 },
            { id: 4, title: "Web 开发", subtopics: 10, students: 150 },
            { id: 5, title: "数据库设计", subtopics: 7, students: 102 },
            { id: 6, title: "系统设计", subtopics: 9, students: 78 },
          ].map((kp) => (
            <Card key={kp.id} className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookMarked className="w-5 h-5 text-blue-600" />
                  {kp.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">子知识点</span>
                    <span className="font-semibold">{kp.subtopics}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">学习学生数</span>
                    <span className="font-semibold">{kp.students}</span>
                  </div>
                </div>
                <div className="space-x-2">
                  <Button size="sm" variant="outline">
                    查看
                  </Button>
                  {isTeacher && (
                    <>
                      <Button size="sm" variant="outline">
                        编辑
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-12 p-8 bg-card rounded-lg border border-border">
          <h2 className="text-2xl font-bold mb-4">知识图谱统计</h2>
          <div className="grid md:grid-cols-4 gap-4">
            <Card className="border-0 bg-background">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-blue-600">24</div>
                <p className="text-sm text-muted-foreground mt-2">总知识点</p>
              </CardContent>
            </Card>
            <Card className="border-0 bg-background">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-green-600">156</div>
                <p className="text-sm text-muted-foreground mt-2">子知识点</p>
              </CardContent>
            </Card>
            <Card className="border-0 bg-background">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-purple-600">834</div>
                <p className="text-sm text-muted-foreground mt-2">学习学生</p>
              </CardContent>
            </Card>
            <Card className="border-0 bg-background">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-orange-600">92%</div>
                <p className="text-sm text-muted-foreground mt-2">掌握率</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
