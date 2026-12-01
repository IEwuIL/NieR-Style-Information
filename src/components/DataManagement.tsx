import { ChangeEvent, useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { DossierProfile } from '../types/dossier';

interface DataManagementProps {
  activeDossier: DossierProfile;
  allDossiers: DossierProfile[];
  onImportDossiers: (imported: DossierProfile[]) => void;
  onResetPresets: () => void;
}

export function DataManagement({
  activeDossier,
  allDossiers,
  onImportDossiers,
  onResetPresets,
}: DataManagementProps) {
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const downloadJson = (data: unknown, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const items: DossierProfile[] = Array.isArray(parsed)
          ? parsed
          : [parsed];
        const valid = items.filter(
          (item) =>
            item &&
            typeof item === 'object' &&
            typeof item.name === 'string' &&
            Array.isArray(item.attributes)
        );
        if (valid.length === 0) {
          setFeedback({
            type: 'error',
            message: '未能识别有效的档案 JSON 结构，请检查文件内容。',
          });
          return;
        }
        const normalized = valid.map((item, idx) => ({
          ...item,
          id: `${item.id || 'imported'}-${Date.now()}-${idx}`,
        }));
        onImportDossiers(normalized);
        setFeedback({
          type: 'success',
          message: `已成功导入 ${normalized.length} 份档案并保存至本地档案库。`,
        });
      } catch {
        setFeedback({
          type: 'error',
          message: 'JSON 解析失败，请确认选择的是有效的档案备份文件。',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <section className="yorha-frame p-6 md:p-8 space-y-3">
        <h1 className="font-display text-2xl font-bold text-[#2c2a24]">
          档案数据导入与导出
        </h1>
        <p className="text-sm leading-relaxed text-[#4a473e]">
          你的所有档案都安全存储在当前浏览器的本地存储中。你可以将单份简历或整个档案库导出为 JSON 文件进行备份、分享给他人，或在另一台设备上重新导入继续编辑。
        </p>

        {feedback && (
          <div
            role="status"
            className={`mt-4 border px-4 py-3 text-xs font-medium ${
              feedback.type === 'success'
                ? 'border-[#4a473e] bg-[#d4ceb3] text-[#2c2a24]'
                : 'border-[#9e3b33] bg-[#9e3b33]/10 text-[#9e3b33]'
            }`}
          >
            {feedback.message}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="yorha-frame p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-[#2c2a24]">
              01. 导出档案数据
            </h2>
            <p className="text-xs leading-relaxed text-[#4a473e]">
              导出为结构化 JSON 文件。当前正在编辑或查看的档案为「{activeDossier.name}」。
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                downloadJson(
                  activeDossier,
                  `yorha-dossier-${activeDossier.unitId || activeDossier.name}.json`
                )
              }
              className="yorha-btn inline-flex items-center gap-2 border border-[#2c2a24] bg-[#4a473e] px-4 py-2 text-xs font-medium text-[#dad4bb] hover:bg-[#2c2a24] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出当前档案</span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadJson(allDossiers, 'yorha-archive-all.json')
              }
              className="yorha-btn inline-flex items-center gap-2 border border-[#4a473e]/50 bg-[#e3dec8] px-4 py-2 text-xs font-medium text-[#2c2a24] hover:bg-[#4a473e] hover:text-[#dad4bb] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出全部档案库（{allDossiers.length}）</span>
            </button>
          </div>
        </section>

        <section className="yorha-frame p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-[#2c2a24]">
              02. 导入档案 JSON
            </h2>
            <p className="text-xs leading-relaxed text-[#4a473e]">
              选择此前导出的单份或批量档案 `.json` 文件，系统将自动追加至你的本地档案库中而不会覆盖原有记录。
            </p>
          </div>
          <div>
            <label className="yorha-btn inline-flex items-center gap-2 border border-[#2c2a24] bg-[#4a473e] px-4 py-2 text-xs font-medium text-[#dad4bb] hover:bg-[#2c2a24] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>选择 JSON 文件导入</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="sr-only"
              />
            </label>
          </div>
        </section>
      </div>

      <section className="yorha-panel p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-sm font-bold text-[#2c2a24]">
            恢复初始示例档案
          </h2>
          <p className="text-xs text-[#706b5d]">
            将当前本地档案库重置为默认自带的「个人简历模板」「2B」「9S」三份预设档案。
          </p>
        </div>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="yorha-btn inline-flex items-center gap-2 border border-[#9e3b33] px-4 py-2 text-xs font-medium text-[#9e3b33] hover:bg-[#9e3b33] hover:text-[#dad4bb] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>恢复默认预设</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetPresets();
                setConfirmReset(false);
                setFeedback({
                  type: 'success',
                  message: '已恢复初始示例档案库。',
                });
              }}
              className="yorha-btn border border-[#9e3b33] bg-[#9e3b33] px-3.5 py-2 text-xs font-medium text-[#dad4bb] cursor-pointer"
            >
              确认重置
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="yorha-btn border border-[#4a473e]/50 bg-[#e3dec8] px-3.5 py-2 text-xs font-medium text-[#2c2a24] cursor-pointer"
            >
              取消
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
