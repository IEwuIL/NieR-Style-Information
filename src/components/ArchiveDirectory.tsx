import { useMemo, useState } from 'react';
import { Copy, Edit3, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { DossierCategory, DossierProfile } from '../types/dossier';
import { YorhaPortrait } from './YorhaPortrait';

interface ArchiveDirectoryProps {
  dossiers: DossierProfile[];
  activeId: string;
  onSelectPreview: (id: string) => void;
  onSelectEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onCreateNew: () => void;
}

export function ArchiveDirectory({
  dossiers,
  activeId,
  onSelectPreview,
  onSelectEdit,
  onDuplicate,
  onDelete,
  onCreateNew,
}: ArchiveDirectoryProps) {
  const [filter, setFilter] = useState<'all' | DossierCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dossiers.filter((d) => {
      if (filter !== 'all' && d.category !== filter) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.unitId.toLowerCase().includes(q) ||
        d.role.toLowerCase().includes(q) ||
        d.affiliation.toLowerCase().includes(q)
      );
    });
  }, [dossiers, filter, query]);

  return (
    <div className="space-y-8">
      {/* Intro Hero Band */}
      <section className="yorha-frame p-6 md:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-2.5">
          <div className="flex items-center gap-2 text-xs text-[#706b5d]">
            <span>YoRHa 档案库</span>
            <span aria-hidden="true">·</span>
            <span>本地自动保存</span>
            <span aria-hidden="true">·</span>
            <span>支持导出 PDF 与 JSON</span>
          </div>
          <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#2c2a24] text-balance">
            制作属于你的尼尔风格人物档案与个人简历
          </h1>
          <p className="text-sm leading-relaxed text-[#4a473e]">
            点击任意示例档案即可直接修改文字、上传个人头像、调整能力矩阵并实时预览效果；也可以新建空白档案，将你的真实简历或原创角色设定整理为高辨识度的寄叶战术档案。
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="yorha-btn inline-flex items-center justify-center gap-2 border border-[#2c2a24] bg-[#4a473e] px-5 py-2.5 text-sm font-medium text-[#dad4bb] hover:bg-[#2c2a24] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2c2a24]"
        >
          <Plus className="w-4 h-4" />
          <span>新建空白简历</span>
        </button>
      </section>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#4a473e]/25 pb-4">
        <div className="flex items-center gap-1.5 bg-[#d4ceb3] p-1 border border-[#4a473e]/25 w-fit">
          {[
            { id: 'all' as const, label: '全部档案' },
            { id: 'resume' as const, label: '个人简历' },
            { id: 'character' as const, label: '角色设定' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#4a473e] text-[#dad4bb]'
                  : 'text-[#4a473e] hover:bg-[#4a473e]/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#706b5d] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索姓名、编号或职位..."
            className="w-full border border-[#4a473e]/35 bg-[#e3dec8] pl-9 pr-3 py-2 text-xs text-[#2c2a24] placeholder:text-[#706b5d] focus:border-[#2c2a24] focus:outline-none"
          />
        </div>
      </div>

      {/* 3-Column Directory Grid */}
      {filtered.length === 0 ? (
        <div className="yorha-panel p-10 text-center space-y-3">
          <p className="text-sm text-[#4a473e]">没有找到符合条件的人物档案。</p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
            className="yorha-btn inline-flex items-center border border-[#4a473e]/50 bg-[#e3dec8] px-4 py-2 text-xs font-medium text-[#2c2a24] hover:bg-[#4a473e] hover:text-[#dad4bb] cursor-pointer"
          >
            重置筛选条件
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const isActive = item.id === activeId;
            return (
              <article
                key={item.id}
                className={`yorha-frame p-5 flex flex-col justify-between gap-5 transition-transform duration-150 ${
                  isActive ? 'ring-1 ring-[#2c2a24]' : ''
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-[#4a473e]/20 pb-2.5 text-xs">
                    <span className="font-mono-tabular font-medium text-[#2c2a24] truncate">
                      {item.unitId || 'UNIT-00'}
                    </span>
                    <span className="text-[#706b5d] shrink-0">
                      {item.category === 'resume' ? '个人简历' : '角色设定'}
                      {isActive ? ' · 当前选中' : ''}
                    </span>
                  </div>

                  <div className="flex items-start gap-4">
                    <YorhaPortrait
                      src={item.portraitUrl}
                      alt={item.name}
                      unitId={item.unitId}
                      monochrome={item.applyMonochromeFilter}
                      className="w-24 h-24 shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <h2 className="font-display text-lg font-bold text-[#2c2a24] truncate">
                        {item.name}
                      </h2>
                      <p className="text-xs font-medium text-[#4a473e] line-clamp-2">
                        {item.role}
                      </p>
                      <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#706b5d]">
                        <span className="truncate">{item.location || '未填写坐标'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {item.chips.length} 项技能
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-[#4a473e] line-clamp-3">
                    {item.bio || '暂无简介内容。'}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#4a473e]/20 pt-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectPreview(item.id)}
                      className="yorha-btn inline-flex items-center gap-1.5 border border-[#2c2a24] bg-[#4a473e] px-3 py-1.5 text-xs font-medium text-[#dad4bb] hover:bg-[#2c2a24] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>查看</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectEdit(item.id)}
                      className="yorha-btn inline-flex items-center gap-1.5 border border-[#4a473e]/50 bg-[#e3dec8] px-3 py-1.5 text-xs font-medium text-[#2c2a24] hover:bg-[#4a473e] hover:text-[#dad4bb] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>编辑</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onDuplicate(item.id)}
                      title="复制一份作为新模板"
                      aria-label={`复制 ${item.name} 档案`}
                      className="p-2 text-[#4a473e] hover:bg-[#4a473e] hover:text-[#dad4bb] transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {dossiers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        title="删除此档案"
                        aria-label={`删除 ${item.name} 档案`}
                        className="p-2 text-[#9e3b33] hover:bg-[#9e3b33] hover:text-[#dad4bb] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
