import { useState, useEffect } from 'react';
import { X, FileText, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface DiplomaPreviewProps {
  file: File | null;
  onClear?: () => void;
}

interface FileInfo {
  name: string;
  size: string;
  type: string;
  dimensions?: {
    width: number;
    height: number;
  };
}

/**
 * 图片预览组件
 */
function ImagePreview({ file }: { file: File }) {
  const [preview, setPreview] = useState<string>('');
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPreview(result);

      // 获取图片尺寸
      const img = new Image();
      img.onload = () => {
        setDimensions({ width: img.width, height: img.height });
      };
      img.onerror = () => {
        setError('无法读取图片信息');
      };
      img.src = result;
    };
    reader.onerror = () => {
      setError('文件读取失败');
    };
    reader.readAsDataURL(file);
  }, [file]);

  if (error) {
    return (
      <Alert className="bg-red-50 border-red-200">
        <AlertCircle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-3">
      {preview && (
        <div className="relative inline-block">
          <img
            src={preview}
            alt="预览"
            className="max-w-md h-auto rounded-lg border border-gray-200 shadow-sm"
          />
          {dimensions && (
            <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
              {dimensions.width} × {dimensions.height}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * PDF 预览组件
 */
function PDFPreview({ file }: { file: File }) {
  const [preview, setPreview] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPreview(result);
    };
    reader.onerror = () => {
      setError('PDF 文件读取失败');
    };
    reader.readAsDataURL(file);
  }, [file]);

  if (error) {
    return (
      <Alert className="bg-red-50 border-red-200">
        <AlertCircle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-3">
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="flex items-center gap-3 mb-3">
          <FileText className="w-8 h-8 text-red-600" />
          <div>
            <p className="font-medium text-sm">PDF 文档</p>
            <p className="text-xs text-gray-600">点击下方预览或下载查看完整内容</p>
          </div>
        </div>
        {preview && (
          <iframe
            src={preview}
            className="w-full h-96 rounded border border-gray-200"
            title="PDF 预览"
          />
        )}
      </div>
    </div>
  );
}

/**
 * 文件信息组件
 */
function FileInfo({ file }: { file: File }) {
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileTypeLabel = (type: string): string => {
    if (type.startsWith('image/')) {
      return '图片文件';
    } else if (type === 'application/pdf') {
      return 'PDF 文档';
    }
    return '文件';
  };

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-2">
      <div className="flex items-center gap-2">
        {file.type.startsWith('image/') ? (
          <ImageIcon className="w-4 h-4 text-blue-600" />
        ) : (
          <FileText className="w-4 h-4 text-blue-600" />
        )}
        <span className="text-sm font-medium text-blue-900">文件信息</span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs text-blue-800">
        <div>
          <p className="text-blue-600 font-medium">文件名</p>
          <p className="truncate">{file.name}</p>
        </div>
        <div>
          <p className="text-blue-600 font-medium">文件大小</p>
          <p>{formatFileSize(file.size)}</p>
        </div>
        <div>
          <p className="text-blue-600 font-medium">文件类型</p>
          <p>{getFileTypeLabel(file.type)}</p>
        </div>
        <div>
          <p className="text-blue-600 font-medium">修改时间</p>
          <p>{new Date(file.lastModified).toLocaleDateString('zh-CN')}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * 毕业证预览主组件
 */
export function DiplomaPreview({ file, onClear }: DiplomaPreviewProps) {
  if (!file) {
    return null;
  }

  const isImage = file.type.startsWith('image/');
  const isPDF = file.type === 'application/pdf';

  if (!isImage && !isPDF) {
    return (
      <Alert className="bg-yellow-50 border-yellow-200">
        <AlertCircle className="h-4 w-4 text-yellow-600" />
        <AlertDescription className="text-yellow-800">
          不支持的文件类型。请选择图片（JPG、PNG）或 PDF 文件。
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
      {/* 预览标题和清除按钮 */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">文件预览</h3>
        {onClear && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-4 h-4 mr-1" />
            清除
          </Button>
        )}
      </div>

      {/* 文件信息 */}
      <FileInfo file={file} />

      {/* 预览内容 */}
      <div className="bg-white rounded-lg p-4 border border-gray-200">
        {isImage && <ImagePreview file={file} />}
        {isPDF && <PDFPreview file={file} />}
      </div>

      {/* 文件大小警告 */}
      {file.size > 5 * 1024 * 1024 && (
        <Alert className="bg-yellow-50 border-yellow-200">
          <AlertCircle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            文件较大（{Math.round(file.size / 1024 / 1024 * 100) / 100} MB），上传可能需要较长时间。
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

export default DiplomaPreview;
