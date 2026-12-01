import { ChangeEvent, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, Plus, Trash2, Upload } from 'lucide-react';
import { BUILTIN_PORTRAITS } from '../data/presets';
import {
  ArchiveWork,
  AttributeStat,
  DossierCategory,
  DossierProfile,
  PluginChip,
  ServiceRecord,
} from '../types/dossier';
import { DossierPreview } from './DossierPreview';

interface DossierEditorProps {
  dossier: DossierProfile;
  onChange: (updated: DossierProfile) => void;
  onOpenFullPreview: () => void;
}

type EditorTab = 'identity' | 'skills' | 'records' | 'works';

export function DossierEditor({
  dossier,
  onChange,
  onOpenFullPreview,
}: DossierEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('identity');
  const [uploadError, setUploadError] = useState<string>('');

  const updateField = <K extends keyof DossierProfile>(
    key: K,
    value: DossierProfile[K]
  ) => {
    onChange({
      ...dossier,
      [key]: value,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      setUploadError('图片大小请控制在 2.5MB 以内，以确保本地存储稳定。');
      return;
    }
    setUploadError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('portraitUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Attribute handlers
  const addAttribute = () => {
    const next: AttributeStat = {
      id: `attr-${Date.now()}`,
      label: '新能力维度',
      value: 80,
    };
    updateField('attributes', [...dossier.attributes, next]);
  };

  const updateAttribute = (id: string, patch: Partial<AttributeStat>) => {
    updateField(
      'attributes',
      dossier.attributes.map((a) => (a.id === id ? { ...a, ...patch } : a))
    );
  };

  const removeAttribute = (id: string) => {
    updateField(
      'attributes',
      dossier.attributes.filter((a) => a.id !== id)
    );
  };

  // Chip handlers
  const addChip = () => {
    const next: PluginChip = {
      id: `chip-${Date.now()}`,
      name: '新技能 / 工具',
      group: '技术栈',
      cost: 4,
      level: '熟练',
    };
    updateField('chips', [...dossier.chips, next]);
  };

  const updateChip = (id: string, patch: Partial<PluginChip>) => {
    updateField(
      'chips',
      dossier.chips.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  };

  const removeChip = (id: string) => {
    updateField(
      'chips',
      dossier.chips.filter((c) => c.id !== id)
    );
  };

  // Record handlers
  const addRecord = () => {
    const next: ServiceRecord = {
      id: `rec-${Date.now()}`,
      period: '2024.01 — 至今',
      organization: '组织或公司名称',
      role: '担任职务',
      summary: '描述该阶段承担的核心职责与项目成果。',
    };
    updateField('records', [next, ...dossier.records]);
  };

  const updateRecord = (id: string, patch: Partial<ServiceRecord>) => {
    updateField(
      'records',
      dossier.records.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
  };

  const removeRecord = (id: string) => {
    updateField(
      'records',
      dossier.records.filter((r) => r.id !== id)
    );
  };

  const moveRecord = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= dossier.records.length) return;
    const copy = [...dossier.records];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    updateField('records', copy);
  };

  // Work handlers
  const addWork = () => {
    const next: ArchiveWork = {
      id: `work-${Date.now()}`,
      title: '作品 / 装备名称',
      category: '项目分类',
      year: String(new Date().getFullYear()),
      link: '',
      description: '简要介绍该项目解决的问题、核心技术或最终效果。',
    };
    updateField('works', [...dossier.works, next]);
  };

  const updateWork = (id: string, patch: Partial<ArchiveWork>) => {
    updateField(
      'works',
      dossier.works.map((w) => (w.id === id ? { ...w, ...patch } : w))
    );
  };

  const removeWork = (id: string) => {
    updateField(
      'works',
      dossier.works.filter((w) => w.id !== id)
    );
  };

  const inputClass =
    'w-full border border-[#4a473e]/35 bg-[#dad4bb]/65 px-3 py-2 text-xs text-[#2c2a24] placeholder:text-[#706b5d] focus:border-[#2c2a24] focus:bg-[#e3dec8] focus:outline-none';
  const labelClass = 'block text-xs font-medium text-[#4a473e] mb-1.5';

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[460px_1fr] gap-8 items-start">
      {/* Left Column: Structured Form */}
      <section className="yorha-frame p-5 md:p-6 space-y-6">
        <div className="flex items-center justify-between gap-3 border-b border-[#4a473e]/25 pb-4">
          <div>
            <h1 className="font-display text-lg font-bold text-[#2c2a24]">
              编辑档案内容
            </h1>
            <p className="text-xs text-[#706b5d] mt-0.5">
              修改内容将自动保存至本地并实时刷新右侧预览
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenFullPreview}
            className="yorha-btn inline-flex items-center gap-1.5 border border-[#2c2a24] bg-[#4a473e] px-3 py-1.5 text-xs font-medium text-[#dad4bb] hover:bg-[#2c2a24] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>全屏预览</span>
          </button>
        </div>

        {/* Editor Sub-tabs */}
        <div
          role="tablist"
          aria-label="档案编辑分区"
          className="grid grid-cols-4 gap-1 bg-[#d4ceb3] p-1 border border-[#4a473e]/25"
        >
          {[
            { id: 'identity' as const, label: '基本识别' },
            { id: 'skills' as const, label: '能力芯片' },
            { id: 'records' as const, label: '行动履历' },
            { id: 'works' as const, label: '作品自述' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-2 text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#4a473e] text-[#dad4bb]'
                  : 'text-[#4a473e] hover:bg-[#4a473e]/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Identity */}
        {activeTab === 'identity' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass} htmlFor="field-category">
                  档案类型
                </label>
                <select
                  id="field-category"
                  value={dossier.category}
                  onChange={(e) =>
                    updateField('category', e.target.value as DossierCategory)
                  }
                  className={inputClass}
                >
                  <option value="resume">个人简历</option>
                  <option value="character">角色设定</option>
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="field-unitId">
                  编号 / 代号 (Unit ID)
                </label>
                <input
                  id="field-unitId"
                  type="text"
                  value={dossier.unitId}
                  onChange={(e) => updateField('unitId', e.target.value)}
                  placeholder="例如：UNIT-07 / DEV"
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass} htmlFor="field-name">
                  姓名 / 角色名
                </label>
                <input
                  id="field-name"
                  type="text"
                  value={dossier.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="field-location">
                  所在城市 / 坐标
                </label>
                <input
                  id="field-location"
                  type="text"
                  value={dossier.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="field-role">
                职位头衔 / 身份定位
              </label>
              <input
                id="field-role"
                type="text"
                value={dossier.role}
                onChange={(e) => updateField('role', e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass} htmlFor="field-affiliation">
                  所属团队 / 组织
                </label>
                <input
                  id="field-affiliation"
                  type="text"
                  value={dossier.affiliation}
                  onChange={(e) => updateField('affiliation', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="field-availability">
                  当前状态 / 求职意向
                </label>
                <input
                  id="field-availability"
                  type="text"
                  value={dossier.availability}
                  onChange={(e) => updateField('availability', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass} htmlFor="field-email">
                  邮箱 / 联络方式
                </label>
                <input
                  id="field-email"
                  type="text"
                  value={dossier.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="field-website">
                  个人主页 / GitHub
                </label>
                <input
                  id="field-website"
                  type="text"
                  value={dossier.website}
                  onChange={(e) => updateField('website', e.target.value)}
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="field-motto">
                个人信条 / 档案格言
              </label>
              <input
                id="field-motto"
                type="text"
                value={dossier.motto}
                onChange={(e) => updateField('motto', e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Portrait Controls */}
            <div className="yorha-panel p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#2c2a24]">
                  档案头像设置
                </span>
                <label className="inline-flex items-center gap-2 text-xs text-[#4a473e] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dossier.applyMonochromeFilter}
                    onChange={(e) =>
                      updateField('applyMonochromeFilter', e.target.checked)
                    }
                    className="accent-[#4a473e]"
                  />
                  <span>应用尼尔怀旧黑白滤镜</span>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="yorha-btn inline-flex items-center gap-1.5 border border-[#4a473e]/50 bg-[#e3dec8] px-3 py-1.5 text-xs font-medium text-[#2c2a24] hover:bg-[#4a473e] hover:text-[#dad4bb] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>上传本地照片</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>

                {BUILTIN_PORTRAITS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => updateField('portraitUrl', preset.url)}
                    className={`border px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                      dossier.portraitUrl === preset.url
                        ? 'border-[#2c2a24] bg-[#4a473e] text-[#dad4bb]'
                        : 'border-[#4a473e]/35 bg-[#e3dec8] text-[#4a473e] hover:bg-[#4a473e]/10'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {uploadError && (
                <p className="text-xs text-[#9e3b33]">{uploadError}</p>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Attributes & Chips */}
        {activeTab === 'skills' && (
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-[#2c2a24]">
                  能力评估维度（0–100）
                </h2>
                <button
                  type="button"
                  onClick={addAttribute}
                  className="yorha-btn inline-flex items-center gap-1 border border-[#4a473e]/50 bg-[#e3dec8] px-2.5 py-1 text-xs font-medium text-[#2c2a24] hover:bg-[#4a473e] hover:text-[#dad4bb] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>添加维度</span>
                </button>
              </div>

              <div className="space-y-3">
                {dossier.attributes.map((attr) => (
                  <div key={attr.id} className="yorha-panel p-3 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={attr.label}
                        onChange={(e) =>
                          updateAttribute(attr.id, { label: e.target.value })
                        }
                        aria-label="能力维度名称"
                        className={inputClass}
                      />
                      <span className="font-mono-tabular text-xs font-medium text-[#2c2a24] w-10 text-right shrink-0">
                        {attr.value}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeAttribute(attr.id)}
                        aria-label={`删除 ${attr.label}`}
                        className="p-1.5 text-[#9e3b33] hover:bg-[#9e3b33] hover:text-[#dad4bb] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={attr.value}
                      onChange={(e) =>
                        updateAttribute(attr.id, {
                          value: Number(e.target.value),
                        })
                      }
                      className="yorha-range w-full"
                      aria-label={`${attr.label} 数值`}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t border-[#4a473e]/20 pt-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-[#2c2a24]">
                  技能芯片配置（技术栈 / 专长）
                </h2>
                <button
                  type="button"
                  onClick={addChip}
                  className="yorha-btn inline-flex items-center gap-1 border border-[#4a473e]/50 bg-[#e3dec8] px-2.5 py-1 text-xs font-medium text-[#2c2a24] hover:bg-[#4a473e] hover:text-[#dad4bb] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>添加芯片</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {dossier.chips.map((chip) => (
                  <div
                    key={chip.id}
                    className="yorha-panel p-3 grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-center"
                  >
                    <input
                      type="text"
                      value={chip.name}
                      onChange={(e) =>
                        updateChip(chip.id, { name: e.target.value })
                      }
                      placeholder="技能名称"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={chip.group}
                      onChange={(e) =>
                        updateChip(chip.id, { group: e.target.value })
                      }
                      placeholder="所属分类"
                      className={inputClass}
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={chip.level}
                        onChange={(e) =>
                          updateChip(chip.id, { level: e.target.value })
                        }
                        placeholder="熟练度"
                        className={`${inputClass} w-16`}
                      />
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={chip.cost}
                        onChange={(e) =>
                          updateChip(chip.id, {
                            cost: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        title="芯片占用容量"
                        className={`${inputClass} font-mono-tabular w-14`}
                      />
                      <button
                        type="button"
                        onClick={() => removeChip(chip.id)}
                        aria-label={`删除 ${chip.name}`}
                        className="p-1.5 text-[#9e3b33] hover:bg-[#9e3b33] hover:text-[#dad4bb] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Service Records */}
        {activeTab === 'records' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-[#2c2a24]">
                工作、教育或任务履历
              </h2>
              <button
                type="button"
                onClick={addRecord}
                className="yorha-btn inline-flex items-center gap-1 border border-[#4a473e]/50 bg-[#e3dec8] px-2.5 py-1 text-xs font-medium text-[#2c2a24] hover:bg-[#4a473e] hover:text-[#dad4bb] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>新增履历</span>
              </button>
            </div>

            <div className="space-y-4">
              {dossier.records.map((rec, index) => (
                <div key={rec.id} className="yorha-panel p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-xs font-semibold text-[#4a473e]">
                      履历 {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveRecord(index, -1)}
                        disabled={index === 0}
                        aria-label="上移"
                        className="p-1 text-[#4a473e] disabled:opacity-30 hover:bg-[#4a473e] hover:text-[#dad4bb] cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveRecord(index, 1)}
                        disabled={index === dossier.records.length - 1}
                        aria-label="下移"
                        className="p-1 text-[#4a473e] disabled:opacity-30 hover:bg-[#4a473e] hover:text-[#dad4bb] cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRecord(rec.id)}
                        aria-label="删除此条履历"
                        className="p-1 text-[#9e3b33] hover:bg-[#9e3b33] hover:text-[#dad4bb] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={rec.period}
                      onChange={(e) =>
                        updateRecord(rec.id, { period: e.target.value })
                      }
                      placeholder="时间段（如 2022.06 — 至今）"
                      className={`${inputClass} font-mono-tabular`}
                    />
                    <input
                      type="text"
                      value={rec.organization}
                      onChange={(e) =>
                        updateRecord(rec.id, { organization: e.target.value })
                      }
                      placeholder="公司 / 学校 / 部队"
                      className={inputClass}
                    />
                  </div>

                  <input
                    type="text"
                    value={rec.role}
                    onChange={(e) =>
                      updateRecord(rec.id, { role: e.target.value })
                    }
                    placeholder="担任职务 / 专业学位"
                    className={inputClass}
                  />

                  <textarea
                    rows={3}
                    value={rec.summary}
                    onChange={(e) =>
                      updateRecord(rec.id, { summary: e.target.value })
                    }
                    placeholder="工作职责、关键成就或任务描述..."
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Works & Bio */}
        {activeTab === 'works' && (
          <div className="space-y-6">
            <div>
              <label className={labelClass} htmlFor="field-bio">
                个人自述 / 档案背景说明
              </label>
              <textarea
                id="field-bio"
                rows={4}
                value={dossier.bio}
                onChange={(e) => updateField('bio', e.target.value)}
                placeholder="用几段简洁的话总结你的专业背景、核心优势或角色故事..."
                className={inputClass}
              />
            </div>

            <div className="space-y-3 border-t border-[#4a473e]/20 pt-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-[#2c2a24]">
                  代表作品 / 武器装备档案
                </h2>
                <button
                  type="button"
                  onClick={addWork}
                  className="yorha-btn inline-flex items-center gap-1 border border-[#4a473e]/50 bg-[#e3dec8] px-2.5 py-1 text-xs font-medium text-[#2c2a24] hover:bg-[#4a473e] hover:text-[#dad4bb] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>新增作品</span>
                </button>
              </div>

              <div className="space-y-4">
                {dossier.works.map((work) => (
                  <div key={work.id} className="yorha-panel p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={work.title}
                        onChange={(e) =>
                          updateWork(work.id, { title: e.target.value })
                        }
                        placeholder="项目或武器名称"
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={() => removeWork(work.id)}
                        aria-label={`删除 ${work.title}`}
                        className="p-1.5 text-[#9e3b33] hover:bg-[#9e3b33] hover:text-[#dad4bb] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={work.category}
                        onChange={(e) =>
                          updateWork(work.id, { category: e.target.value })
                        }
                        placeholder="项目分类"
                        className={inputClass}
                      />
                      <input
                        type="text"
                        value={work.year}
                        onChange={(e) =>
                          updateWork(work.id, { year: e.target.value })
                        }
                        placeholder="年份或等级"
                        className={`${inputClass} font-mono-tabular`}
                      />
                    </div>

                    <input
                      type="text"
                      value={work.link}
                      onChange={(e) =>
                        updateWork(work.id, { link: e.target.value })
                      }
                      placeholder="相关链接（可选）"
                      className={`${inputClass} font-mono-tabular`}
                    />

                    <textarea
                      rows={2}
                      value={work.description}
                      onChange={(e) =>
                        updateWork(work.id, { description: e.target.value })
                      }
                      placeholder="作品说明或备注..."
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Right Column: Live Interactive Dossier Preview */}
      <div className="xl:sticky xl:top-6 space-y-3">
        <div className="flex items-center justify-between text-xs text-[#706b5d] px-1">
          <span>实时档案预览</span>
          <span>正在编辑：{dossier.name}</span>
        </div>
        <DossierPreview dossier={dossier} compact />
      </div>
    </div>
  );
}
