import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Save } from "lucide-react";
import { toast } from "sonner";

export default function StudentProfile() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    education: "",
    learningAbilityScore: 7,
    employmentCity: "",
    employmentCompany: "",
    employmentSalary: "",
    employmentIndustry: "",
  });

  const handleSave = () => {
    toast.success("档案已保存");
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">个人档案</h1>
          <p className="text-muted-foreground">管理您的学习和就业信息</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">学习能力评分</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{formData.learningAbilityScore}</div>
              <p className="text-xs text-muted-foreground mt-1">满分 10 分</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">就业城市</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold">{formData.employmentCity || "未填写"}</div>
              <p className="text-xs text-muted-foreground mt-1">目标城市</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">就业公司</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold">{formData.employmentCompany || "未填写"}</div>
              <p className="text-xs text-muted-foreground mt-1">目标公司</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>基本信息</CardTitle>
            <CardDescription>更新您的学习和就业信息</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="education">教育背景</Label>
              <Input
                id="education"
                value={formData.education}
                onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                placeholder="如：本科，计算机科学与技术"
              />
            </div>

            <div>
              <Label htmlFor="score">学习能力评分: {formData.learningAbilityScore}</Label>
              <Slider
                value={[formData.learningAbilityScore]}
                onValueChange={(value) => setFormData({ ...formData, learningAbilityScore: value[0] })}
                min={0}
                max={10}
                step={0.5}
                className="mt-2"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">就业城市</Label>
                <Input
                  id="city"
                  value={formData.employmentCity}
                  onChange={(e) => setFormData({ ...formData, employmentCity: e.target.value })}
                  placeholder="如：北京、上海、深圳"
                />
              </div>

              <div>
                <Label htmlFor="industry">所属行业</Label>
                <Select value={formData.employmentIndustry} onValueChange={(value) => setFormData({ ...formData, employmentIndustry: value })}>
                  <SelectTrigger id="industry">
                    <SelectValue placeholder="选择行业" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tech">互联网/科技</SelectItem>
                    <SelectItem value="finance">金融</SelectItem>
                    <SelectItem value="education">教育</SelectItem>
                    <SelectItem value="healthcare">医疗健康</SelectItem>
                    <SelectItem value="other">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="company">就业公司</Label>
                <Input
                  id="company"
                  value={formData.employmentCompany}
                  onChange={(e) => setFormData({ ...formData, employmentCompany: e.target.value })}
                  placeholder="目标公司名称"
                />
              </div>

              <div>
                <Label htmlFor="salary">薪资待遇</Label>
                <Input
                  id="salary"
                  value={formData.employmentSalary}
                  onChange={(e) => setFormData({ ...formData, employmentSalary: e.target.value })}
                  placeholder="如：15k-20k"
                />
              </div>
            </div>

            <Button onClick={handleSave} className="w-full">
              <Save className="w-4 h-4 mr-2" />
              保存档案
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
