import { useState, useCallback, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Search, X } from 'lucide-react';
import { debounce } from 'lodash-es';

interface SearchFilters {
  difficulty?: 'easy' | 'medium' | 'hard';
  type?: 'single_choice' | 'multiple_choice' | 'short_answer' | 'essay';
  knowledgePointId?: number;
}

interface QuestionSearchProps {
  courseId?: number;
  onQuestionSelect?: (questionId: number) => void;
}

export function QuestionSearch({ courseId, onQuestionSelect }: QuestionSearchProps) {
  const [keyword, setKeyword] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({});
  const [page, setPage] = useState(1);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // 搜索问题
  const { data: searchResults, isLoading: isSearching } = trpc.questionSearch.searchQuestions.useQuery(
    {
      keyword,
      courseId,
      difficulty: filters.difficulty,
      type: filters.type,
      knowledgePointId: filters.knowledgePointId,
      page,
      limit: 10,
      sortBy: 'relevance',
    },
    { enabled: keyword.length > 0 }
  );

  // 获取搜索建议
  const { data: suggestions, isLoading: isLoadingSuggestions } = trpc.questionSearch.getSearchSuggestions.useQuery(
    { keyword, courseId, limit: 5 },
    { enabled: keyword.length > 0 && showSuggestions }
  );

  // 获取搜索过滤器
  const { data: availableFilters } = trpc.questionSearch.getSearchFilters.useQuery(
    { courseId },
    { enabled: !!courseId }
  );

  // 获取热门搜索关键词
  const { data: popularKeywords } = trpc.questionSearch.getPopularSearchKeywords.useQuery(
    { courseId, limit: 5 }
  );

  // 防抖搜索
  const debouncedSearch = useCallback(
    debounce((value: string) => {
      setKeyword(value);
      setPage(1);
    }, 300),
    []
  );

  const handleKeywordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    debouncedSearch(value);
    setShowSuggestions(true);
  };

  const handleClearSearch = () => {
    setKeyword('');
    setFilters({});
    setPage(1);
    setShowSuggestions(false);
  };

  const handleSuggestionClick = (text: string) => {
    setKeyword(text);
    setShowSuggestions(false);
    setPage(1);
  };

  const handlePopularKeywordClick = (keyword: string) => {
    setKeyword(keyword);
    setPage(1);
  };

  const handleFilterChange = (filterType: keyof SearchFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: prev[filterType] === value ? undefined : value
    }));
    setPage(1);
  };

  const difficultyLabels: Record<string, string> = {
    easy: '简单',
    medium: '中等',
    hard: '困难',
  };

  const typeLabels: Record<string, string> = {
    single_choice: '单选题',
    multiple_choice: '多选题',
    short_answer: '简答题',
    essay: '论述题',
  };

  return (
    <div className="w-full space-y-4">
      {/* 搜索输入框 */}
      <div className="relative">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="搜索题目、知识点..."
              className="pl-10"
              onChange={handleKeywordChange}
              onFocus={() => setShowSuggestions(true)}
              value={keyword}
            />
            {keyword && (
              <button
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>
        </div>

        {/* 搜索建议下拉菜单 */}
        {showSuggestions && keyword && suggestions && (
          <Card className="absolute top-full left-0 right-0 mt-1 z-10">
            <CardContent className="p-2">
              {isLoadingSuggestions ? (
                <div className="flex items-center justify-center py-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
              ) : (
                <div className="space-y-1">
                  {suggestions.questions.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground px-2 py-1">题目</p>
                      {suggestions.questions.map(q => (
                        <button
                          key={q.id}
                          onClick={() => handleSuggestionClick(q.text)}
                          className="w-full text-left px-2 py-1 text-sm hover:bg-accent rounded"
                        >
                          {q.text}
                        </button>
                      ))}
                    </div>
                  )}
                  {suggestions.knowledgePoints.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground px-2 py-1">知识点</p>
                      {suggestions.knowledgePoints.map(kp => (
                        <button
                          key={kp.id}
                          onClick={() => handleSuggestionClick(kp.text)}
                          className="w-full text-left px-2 py-1 text-sm hover:bg-accent rounded"
                        >
                          {kp.text}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* 热门搜索关键词 */}
      {!keyword && popularKeywords && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-muted-foreground">热门搜索</p>
          <div className="flex flex-wrap gap-2">
            {popularKeywords.map(item => (
              <button
                key={item.keyword}
                onClick={() => handlePopularKeywordClick(item.keyword)}
                className="px-3 py-1 text-sm bg-muted hover:bg-muted/80 rounded-full transition"
              >
                {item.keyword}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 过滤器 */}
      {availableFilters && keyword && (
        <div className="space-y-2">
          <p className="text-sm font-semibold">过滤条件</p>
          <div className="flex flex-wrap gap-2">
            {/* 难度过滤 */}
            {availableFilters.difficulties.map(d => (
              <button
                key={d.value}
                onClick={() => handleFilterChange('difficulty', d.value)}
                className={`px-3 py-1 text-sm rounded-full transition ${
                  filters.difficulty === d.value
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                }`}
              >
                {d.label}
              </button>
            ))}

            {/* 题型过滤 */}
            {availableFilters.types.map(t => (
              <button
                key={t.value}
                onClick={() => handleFilterChange('type', t.value)}
                className={`px-3 py-1 text-sm rounded-full transition ${
                  filters.type === t.value
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 搜索结果 */}
      {keyword && (
        <div className="space-y-2">
          {isSearching ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          ) : searchResults?.data && searchResults.data.length > 0 ? (
            <>
              <p className="text-sm text-muted-foreground">
                找到 {searchResults.pagination.total} 个结果
              </p>
              <div className="space-y-2">
                {searchResults.data.map(question => (
                  <Card
                    key={question.id}
                    className="cursor-pointer hover:bg-accent transition"
                    onClick={() => onQuestionSelect?.(question.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm line-clamp-2">{question.title}</h4>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                            {question.content}
                          </p>
                        </div>
                        <div className="flex gap-1 flex-shrink-0">
                          <Badge variant="outline" className="text-xs">
                            {typeLabels[question.type] || question.type}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={`text-xs ${
                              question.difficulty === 'easy'
                                ? 'bg-green-50 text-green-700'
                                : question.difficulty === 'medium'
                                ? 'bg-yellow-50 text-yellow-700'
                                : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {difficultyLabels[question.difficulty as string] || question.difficulty}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* 分页 */}
              {searchResults.pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    上一页
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    第 {page} / {searchResults.pagination.totalPages} 页
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.min(searchResults.pagination.totalPages, p + 1))}
                    disabled={!searchResults.pagination.hasMore}
                  >
                    下一页
                  </Button>
                </div>
              )}
            </>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">未找到相关题目</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
