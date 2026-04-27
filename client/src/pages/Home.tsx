import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import Sidebar from "@/components/Sidebar";
import FeatureCard from "@/components/FeatureCard";
import DatabaseTable from "@/components/DatabaseTable";
import ArchitectureLayers from "@/components/ArchitectureLayers";
import { docSections, databaseTables, features } from "@/lib/docData";
import { Button } from "@/components/ui/button";
import { ExternalLink, BookOpen } from "lucide-react";

export default function Home() {
  const { user, loading, error, isAuthenticated, logout } = useAuth();
  const [activeSection, setActiveSection] = useState("introduction");

  // 构建导航项目
  const navItems = [
    { id: "introduction", label: "1. 引言" },
    { id: "objectives", label: "2. 系统目标" },
    { id: "architecture", label: "3. 系统架构" },
    { id: "features", label: "4. 功能模块" },
    { id: "database", label: "5. 数据库设计" },
    { id: "api", label: "6. API设计" },
    { id: "technology", label: "8. 技术选型" },
    { id: "security", label: "9. 安全性考虑" },
    { id: "deployment", label: "10. 部署与运维" }
  ];

  // 获取当前章节内容
  const getCurrentSection = () => {
    return docSections.find(s => s.id === activeSection);
  };

  // 滚动到顶部
  useEffect(() => {
    const mainContent = document.getElementById("main-content");
    if (mainContent) {
      mainContent.scrollTo(0, 0);
    }
  }, [activeSection]);

  const currentSection = getCurrentSection();

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <Sidebar navItems={navItems} activeSection={activeSection} onNavigate={setActiveSection} />

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 overflow-hidden flex flex-col">
        {/* Header */}
        <header className="border-b border-border bg-card shadow-sm sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  教学辅助系统
                </h1>
                <p className="text-xs text-muted-foreground">
                  {isAuthenticated ? `欢迎, ${user?.name}` : "互动式设计文档"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" className="gap-2">
                <ExternalLink className="w-4 h-4" />
                下载文档
              </Button>
              {isAuthenticated && (
                <Button variant="outline" size="sm" onClick={logout}>
                  退出登录
                </Button>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div id="main-content" className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
            {/* Section Content */}
            {currentSection && (
              <div className="space-y-8">
                {/* Title */}
                <div>
                  <h2 className="text-4xl font-bold text-foreground mb-4">{currentSection.title}</h2>
                  <p className="text-lg text-muted-foreground leading-relaxed">{currentSection.content}</p>
                </div>

                {/* Introduction Section */}
                {activeSection === "introduction" && (
                  <div className="grid md:grid-cols-2 gap-6 mt-8">
                    <div className="p-6 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                      <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">系统定位</h3>
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        一个全面的教学辅助平台，集作业管理、智能批改、个性化学习于一体。
                      </p>
                    </div>
                    <div className="p-6 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800">
                      <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">核心价值</h3>
                      <p className="text-sm text-purple-800 dark:text-purple-200">
                        通过AI和数据驱动，提升教学效率和学生学习效果。
                      </p>
                    </div>
                  </div>
                )}

                {/* Objectives Section */}
                {activeSection === "objectives" && currentSection.subsections && (
                  <div className="grid md:grid-cols-2 gap-4">
                    {currentSection.subsections.map((sub, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-lg border border-border bg-card hover:shadow-md transition-shadow"
                      >
                        <h4 className="font-semibold text-foreground mb-2">{sub.title}</h4>
                        <p className="text-sm text-muted-foreground">{sub.description}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Architecture Section */}
                {activeSection === "architecture" && (
                  <div>
                    <ArchitectureLayers />
                  </div>
                )}

                {/* Features Section */}
                {activeSection === "features" && (
                  <div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                      {features.map((feature, idx) => (
                        <FeatureCard
                          key={idx}
                          icon={feature.icon}
                          title={feature.title}
                          description={feature.description}
                        />
                      ))}
                    </div>
                    {currentSection.subsections && (
                      <div className="space-y-4">
                        <h3 className="text-xl font-bold text-foreground">详细功能模块</h3>
                        {currentSection.subsections.map((sub, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-lg border border-border bg-card hover:shadow-md transition-shadow"
                          >
                            <h4 className="font-semibold text-foreground mb-2">{sub.title}</h4>
                            <p className="text-sm text-muted-foreground">{sub.description}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Database Section */}
                {activeSection === "database" && (
                  <div className="space-y-4">
                    <p className="text-muted-foreground mb-6">
                      点击表名称展开查看详细的字段结构和说明
                    </p>
                    {databaseTables.map((table, idx) => (
                      <DatabaseTable
                        key={idx}
                        name={table.name}
                        description={table.description}
                        fields={table.fields}
                      />
                    ))}
                  </div>
                )}

                {/* API Section */}
                {activeSection === "api" && (
                  <div className="space-y-6">
                    <div className="p-6 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
                      <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-3">
                        API 设计原则
                      </h3>
                      <ul className="text-sm text-amber-800 dark:text-amber-200 space-y-2">
                        <li>✓ RESTful 架构设计</li>
                        <li>✓ 统一的请求/响应格式</li>
                        <li>✓ 完善的错误处理和状态码</li>
                        <li>✓ API 版本管理和向后兼容性</li>
                        <li>✓ 速率限制和安全认证</li>
                      </ul>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg border border-border bg-card">
                        <h4 className="font-semibold text-foreground mb-3">用户认证与授权</h4>
                        <code className="text-xs bg-muted p-3 rounded block space-y-1 font-mono text-muted-foreground">
                          <div>POST /api/auth/register</div>
                          <div>POST /api/auth/login</div>
                          <div>GET /api/users/{'{id}'}</div>
                          <div>PUT /api/users/{'{id}'}/profile</div>
                        </code>
                      </div>
                      <div className="p-4 rounded-lg border border-border bg-card">
                        <h4 className="font-semibold text-foreground mb-3">课程与班级</h4>
                        <code className="text-xs bg-muted p-3 rounded block space-y-1 font-mono text-muted-foreground">
                          <div>POST /api/courses</div>
                          <div>POST /api/classes</div>
                          <div>GET /api/classes/{'{id}'}</div>
                          <div>PUT /api/classes/{'{id}'}</div>
                        </code>
                      </div>
                    </div>
                  </div>
                )}

                {/* Technology Section */}
                {activeSection === "technology" && (
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-lg border border-border bg-card">
                      <h4 className="font-semibold text-foreground mb-3">后端技术</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Spring Boot / Django</li>
                        <li>• Node.js / Express</li>
                        <li>• RESTful API</li>
                        <li>• WebSocket</li>
                      </ul>
                    </div>
                    <div className="p-4 rounded-lg border border-border bg-card">
                      <h4 className="font-semibold text-foreground mb-3">前端技术</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• React / Vue.js</li>
                        <li>• TypeScript</li>
                        <li>• TailwindCSS</li>
                        <li>• Responsive Design</li>
                      </ul>
                    </div>
                    <div className="p-4 rounded-lg border border-border bg-card">
                      <h4 className="font-semibold text-foreground mb-3">数据库</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• MySQL / PostgreSQL</li>
                        <li>• MongoDB</li>
                        <li>• Neo4j (图数据库)</li>
                        <li>• Milvus (向量数据库)</li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* Security Section */}
                {activeSection === "security" && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30">
                      <h4 className="font-semibold text-red-900 dark:text-red-100 mb-2">数据安全</h4>
                      <p className="text-sm text-red-800 dark:text-red-200">
                        采用 AES-256 加密存储敏感数据，支持 HTTPS 传输，定期安全审计。
                      </p>
                    </div>
                    <div className="p-4 rounded-lg border border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/30">
                      <h4 className="font-semibold text-orange-900 dark:text-orange-100 mb-2">
                        身份认证
                      </h4>
                      <p className="text-sm text-orange-800 dark:text-orange-200">
                        JWT 令牌认证，支持多因素认证 (MFA)，会话管理。
                      </p>
                    </div>
                    <div className="p-4 rounded-lg border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30">
                      <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">
                        沙箱安全
                      </h4>
                      <p className="text-sm text-green-800 dark:text-green-200">
                        隔离的代码执行环境，资源限制，恶意代码检测。
                      </p>
                    </div>
                  </div>
                )}

                {/* Deployment Section */}
                {activeSection === "deployment" && (
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg border border-border bg-card">
                        <h4 className="font-semibold text-foreground mb-3">容器化部署</h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          <li>✓ Docker 容器化</li>
                          <li>✓ Kubernetes 编排</li>
                          <li>✓ 自动扩展</li>
                          <li>✓ 负载均衡</li>
                        </ul>
                      </div>
                      <div className="p-4 rounded-lg border border-border bg-card">
                        <h4 className="font-semibold text-foreground mb-3">监控与日志</h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          <li>✓ Prometheus 监控</li>
                          <li>✓ Grafana 可视化</li>
                          <li>✓ ELK Stack 日志</li>
                          <li>✓ 告警系统</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Footer */}
            <div className="mt-16 pt-8 border-t border-border text-center text-muted-foreground">
              <p className="text-sm">
                © 2026 教学辅助系统设计文档 | 版本 1.0
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
