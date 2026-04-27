import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Users, Calendar, BookOpen } from "lucide-react";
import { toast } from "sonner";

export default function Classes() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", description: "", classSize: 0 });

  const { data: classes, isLoading, refetch } = trpc.classes.getTeacherClasses.useQuery(
    undefined,
    { enabled: user?.role === "teacher" || user?.role === "admin" }
  );

  const createMutation = trpc.classes.create.useMutation({
    onSuccess: () => {
      toast.success("班级创建成功");
      setFormData({ name: "", description: "", classSize: 0 });
      setOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleCreate = () => {
    if (!formData.name) {
      toast.error("请输入班级名称");
      return;
    }
    createMutation.mutate({
      name: formData.name,
      description: formData.description,
      classSize: formData.classSize,
    });
  };

  if (isLoading) {
    return <div className="p-8">加载中...</div>;
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">班级管理</h1>
            <p className="text-muted-foreground">管理您的所有班级</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                创建班级
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>创建新班级</DialogTitle>
                <DialogDescription>填写班级信息</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">班级名称</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="如：Python 基础班 2026-01"
                  />
                </div>
                <div>
                  <Label htmlFor="description">班级描述</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="班级简介"
                  />
                </div>
                <div>
                  <Label htmlFor="classSize">班级人数</Label>
                  <Input
                    id="classSize"
                    type="number"
                    value={formData.classSize}
                    onChange={(e) => setFormData({ ...formData, classSize: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <Button onClick={handleCreate} disabled={createMutation.isPending} className="w-full">
                  {createMutation.isPending ? "创建中..." : "创建班级"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {classes && classes.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((cls) => (
              <Card key={cls.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5" />
                    {cls.name}
                  </CardTitle>
                  <CardDescription>{cls.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="w-4 h-4" />
                      <span>班级人数: {cls.classSize}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4" />
                      <span>阶段: {cls.currentStage}</span>
                    </div>
                    <div className="pt-4 space-x-2">
                      <Button size="sm" variant="outline">
                        查看详情
                      </Button>
                      <Button size="sm" variant="outline">
                        编辑
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">暂无班级，点击上方按钮创建新班级</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
