import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ThumbsUp, ThumbsDown, BookOpen, Video, FileText, Zap } from 'lucide-react';

interface Resource {
  id: string;
  type: 'question' | 'document' | 'video' | 'learning_path';
  title: string;
  description: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  relevanceScore: number;
  knowledgePoints: string[];
  estimatedTime?: number;
}

interface RecommendationPushProps {
  resources: Resource[];
  onFeedback?: (resourceId: string, feedback: 'helpful' | 'not_helpful') => void;
  onResourceClick?: (resource: Resource) => void;
}

const getResourceIcon = (type: string) => {
  switch (type) {
    case 'question':
      return <Zap className="w-4 h-4" />;
    case 'video':
      return <Video className="w-4 h-4" />;
    case 'document':
      return <FileText className="w-4 h-4" />;
    case 'learning_path':
      return <BookOpen className="w-4 h-4" />;
    default:
      return <BookOpen className="w-4 h-4" />;
  }
};

const getResourceTypeLabel = (type: string) => {
  switch (type) {
    case 'question':
      return '练习题';
    case 'video':
      return '视频';
    case 'document':
      return '文档';
    case 'learning_path':
      return '学习路径';
    default:
      return '资料';
  }
};

const getDifficultyColor = (difficulty?: string) => {
  switch (difficulty) {
    case 'easy':
      return 'bg-green-100 text-green-800';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800';
    case 'hard':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getDifficultyLabel = (difficulty?: string) => {
  switch (difficulty) {
    case 'easy':
      return '简单';
    case 'medium':
      return '中等';
    case 'hard':
      return '困难';
    default:
      return '';
  }
};

export const RecommendationPush: React.FC<RecommendationPushProps> = ({
  resources,
  onFeedback,
  onResourceClick,
}) => {
  const [feedbackGiven, setFeedbackGiven] = useState<Set<string>>(new Set());

  const handleFeedback = (resourceId: string, feedback: 'helpful' | 'not_helpful') => {
    setFeedbackGiven(new Set(feedbackGiven).add(resourceId));
    onFeedback?.(resourceId, feedback);
  };

  if (resources.length === 0) {
    return (
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <p className="text-sm text-gray-600">暂无推荐资料</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-3">
        <Zap className="w-4 h-4 text-blue-600" />
        <span className="text-sm font-semibold text-gray-700">
          根据您的提问，为您推荐以下学习资料
        </span>
      </div>

      {resources.map((resource) => (
        <Card
          key={resource.id}
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => onResourceClick?.(resource)}
        >
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 flex-1">
                <div className="mt-1 text-blue-600">
                  {getResourceIcon(resource.type)}
                </div>
                <div className="flex-1">
                  <CardTitle className="text-sm">{resource.title}</CardTitle>
                  <CardDescription className="text-xs mt-1">
                    {resource.description}
                  </CardDescription>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-semibold text-blue-600">
                  {(resource.relevanceScore * 100).toFixed(0)}% 匹配度
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pb-3">
            <div className="space-y-2">
              {/* 标签 */}
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="text-xs">
                  {getResourceTypeLabel(resource.type)}
                </Badge>
                {resource.difficulty && (
                  <Badge className={`text-xs ${getDifficultyColor(resource.difficulty)}`}>
                    {getDifficultyLabel(resource.difficulty)}
                  </Badge>
                )}
                {resource.estimatedTime && (
                  <Badge variant="outline" className="text-xs">
                    {resource.estimatedTime} 分钟
                  </Badge>
                )}
              </div>

              {/* 知识点 */}
              {resource.knowledgePoints.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {resource.knowledgePoints.slice(0, 3).map((point) => (
                    <span
                      key={point}
                      className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
                    >
                      {point}
                    </span>
                  ))}
                </div>
              )}

              {/* 反馈按钮 */}
              {!feedbackGiven.has(resource.id) && (
                <div className="flex gap-2 pt-2 border-t">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="flex-1 h-8 text-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFeedback(resource.id, 'helpful');
                    }}
                  >
                    <ThumbsUp className="w-3 h-3 mr-1" />
                    有用
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="flex-1 h-8 text-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFeedback(resource.id, 'not_helpful');
                    }}
                  >
                    <ThumbsDown className="w-3 h-3 mr-1" />
                    没用
                  </Button>
                </div>
              )}
              {feedbackGiven.has(resource.id) && (
                <div className="text-xs text-green-600 pt-2 border-t">
                  ✓ 感谢您的反馈
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default RecommendationPush;
