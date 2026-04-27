import { architectureLayers } from "@/lib/docData";

export default function ArchitectureLayers() {
  return (
    <div className="space-y-4">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-foreground mb-2">系统架构层级</h3>
        <p className="text-muted-foreground">微服务架构设计，从上到下的完整系统栈</p>
      </div>

      <div className="space-y-3">
        {architectureLayers.map((layer, idx) => (
          <div
            key={idx}
            className={`relative overflow-hidden rounded-lg border border-border p-6 bg-gradient-to-r ${layer.color} bg-opacity-5 hover:shadow-lg transition-all duration-300 group`}
          >
            {/* Gradient background */}
            <div
              className={`absolute inset-0 bg-gradient-to-r ${layer.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
            />

            {/* Content */}
            <div className="relative z-10">
              <div className="flex items-start gap-4">
                <div
                  className={`flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br ${layer.color} flex items-center justify-center text-white font-bold text-lg`}
                >
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-lg text-foreground mb-1">{layer.name}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {layer.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Connection line */}
            {idx < architectureLayers.length - 1 && (
              <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0.5 h-6 bg-gradient-to-b from-border to-transparent" />
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 p-6 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
        <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">架构特点</h4>
        <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
          <li>✓ 微服务架构提高系统可扩展性和容错性</li>
          <li>✓ API-first设计便于模块间通信</li>
          <li>✓ 多层次数据存储满足不同数据需求</li>
          <li>✓ 完善的基础设施支持系统稳定运行</li>
        </ul>
      </div>
    </div>
  );
}
