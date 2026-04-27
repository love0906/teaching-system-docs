import { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { QuestionSearch } from '@/components/QuestionSearch';
import { BookOpen, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function QuestionBank() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('search');

  // 题库统计数据
  const stats = {
    totalQuestions: 150,
    easyCount: 50,
    mediumCount: 60,
    hardCount: 40,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* 页面头部 */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900">题库管理</h1>
                <p className="text-gray-600 mt-1">搜索、浏览和管理教学题库</p>
              </div>
            </div>
            {user?.role === 'admin' && (
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                创建题库
              </Button>
            )}
          </div>
        </div>

        {/* 统计卡片 */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">{stats.totalQuestions}</p>
                <p className="text-sm text-gray-600 mt-2">总题数</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">{stats.easyCount}</p>
                <p className="text-sm text-gray-600 mt-2">简单题</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-yellow-600">{stats.mediumCount}</p>
                <p className="text-sm text-gray-600 mt-2">中等题</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-red-600">{stats.hardCount}</p>
                <p className="text-sm text-gray-600 mt-2">困难题</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 标签页 */}
        <Card>
          <CardHeader>
            <CardTitle>题库浏览</CardTitle>
            <CardDescription>搜索、过滤和查看题库中的题目</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="search">搜索题目</TabsTrigger>
                <TabsTrigger value="browse">浏览题库</TabsTrigger>
              </TabsList>

              {/* 搜索标签页 */}
              <TabsContent value="search" className="mt-6">
                <QuestionSearch courseId={1} />
              </TabsContent>

              {/* 浏览标签页 */}
              <TabsContent value="browse" className="mt-6">
                <div className="text-center py-12">
                  <p className="text-gray-600">浏览功能开发中...</p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
