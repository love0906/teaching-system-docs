import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Users, Plus, Trash2, ArrowLeft, BarChart3, FileText } from "lucide-react";
import { toast } from "sonner";
import { useLocation, useRoute } from "wouter";
import { useState } from "react";

export default function ClassDetail() {
  const { user } = useAuth();
  const [, params] = useRoute("/classes/:classId");
  const [, setLocation] = useLocation();
  const classId = parseInt(params?.classId || "1");

  const [openAddMember, setOpenAddMember] = useState(false);
  const [newMemberEmail, setNewMemberEmail] = useState("");

  // 获取班级详情
  const { data: classDetail, isLoading: classLoading } = trpc.classes.getById.useQuery(
    { id: classId },
    { enabled: !!classId }
  );

  // 获取班级成员
  const { data: members, isLoading: membersLoading, refetch: refetchMembers } = trpc.classMembers.listMembers.useQuery(
    { classId },
    { enabled: !!classId }
  );

  // 添加成员
  const addMemberMutation = trpc.classMembers.addMember.useMutation({
    onSuccess: () => {
      toast.success("成员添加成功");
      setNewMemberEmail("");
      setOpenAddMember(false);
      refetchMembers();
    },
    onError: (error: any) => {
      toast.error(error.message || "添加失败");
    },
  });

  // 移除成员
  const removeMemberMutation = trpc.classMembers.removeMember.useMutation({
    onSuccess: () => {
      toast.success("成员移除成功");
      refetchMembers();
    },
    onError: (error: any) => {
      toast.error(error.message || "移除失败");
    },
  });

  const handleAddMember = () => {
    if (!newMemberEmail) {
      toast.error("请输入学生邮箱");
      return;
    }
    addMemberMutation.mutate({
      classId,
      userId: user?.id || 1,
    } as any);
  };

  if (classLoading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-gray-200 rounded w-1/3"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        {/* 返回按钮 */}
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => setLocation("/classes")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回班级列表
        </Button>

        {/* 班级信息 */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">{classDetail?.name}</h1>
          <p className="text-muted-foreground">班级 ID: {classDetail?.id}</p>
        </div>

        {/* 班级统计 */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">班级人数</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{classDetail?.classSize || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">当前阶段</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold">{classDetail?.currentStage || "未设置"}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">已发布作业</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">0</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">平均成绩</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">0</div>
            </CardContent>
          </Card>
        </div>

        {/* 班级成员 */}
        <Card className="mb-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                班级成员
              </CardTitle>
              <CardDescription>共 {members?.length || 0} 名成员</CardDescription>
            </div>
            <Dialog open={openAddMember} onOpenChange={setOpenAddMember}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  添加成员
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>添加班级成员</DialogTitle>
                  <DialogDescription>输入学生邮箱地址</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="email">学生邮箱</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newMemberEmail}
                      onChange={(e) => setNewMemberEmail(e.target.value)}
                      placeholder="student@example.com"
                    />
                  </div>
                  <Button
                    onClick={handleAddMember}
                    disabled={addMemberMutation.isPending}
                    className="w-full"
                  >
                    {addMemberMutation.isPending ? "添加中..." : "添加成员"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {membersLoading ? (
              <div className="text-center py-8">加载中...</div>
            ) : (members as any)?.length > 0 ? (
              <div className="space-y-2">
                  {(members as any)?.map((member: any) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div>
                      <p className="font-medium">{member.studentName}</p>
                      <p className="text-sm text-gray-500">{member.studentEmail}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-1 rounded ${
                        member.status === "active"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}>
                        {member.status === "active" ? "活跃" : "未激活"}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          removeMemberMutation.mutate({
                            classId,
                            userId: member.userId,
                          } as any)
                        }
                        disabled={removeMemberMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                暂无班级成员
              </div>
            )}
          </CardContent>
        </Card>

        {/* 快速操作 */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                作业管理
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                查看和管理该班级的所有作业
              </p>
              <Button variant="outline" className="w-full">
                查看作业
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                班级分析
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                查看班级的学习数据和分析报告
              </p>
              <Button variant="outline" className="w-full">
                查看分析
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
