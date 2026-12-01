import { ExternalLink, Printer, Edit3, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { DossierProfile } from '../types/dossier';
import { YorhaPortrait } from './YorhaPortrait';

interface DossierPreviewProps {
  dossier: DossierProfile;
  compact?: boolean;
  onEdit?: () => void;
  showToolbar?: boolean;
}

export function DossierPreview({
  dossier,
  compact = false,
  onEdit,
  showToolbar = false,
}: DossierPreviewProps) {
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyMarkdown = async () => {
    const lines = [
      `# ${dossier.name} (${dossier.unitId})`,
      `**${dossier.role}**`,
      `${dossier.affiliation} · ${dossier.location} · ${dossier.availability}`,
      dossier.motto ? `> "${dossier.motto}"` : '',
      '',
      '## 个人自述',
      dossier.bio,
      '',
      '## 核心能力评估',
      ...dossier.attributes.map((a) => `- ${a.label}: ${a.value}/100`),
      '',
      '## 技能芯片配置',
      ...dossier.chips.map((c) => `- ${c.name} (${c.group} · ${c.level})`),
      '',
      '## 行动履历',
      ...dossier.records.map(
        (r) => `### ${r.role} — ${r.organization} (${r.period})\n${r.summary}`
      ),
      '',
      '## 代表作品与档案',
      ...dossier.works.map(
        (w) =>
          `### ${w.title} (${w.category} · ${w.year})${w.link ? ` - ${w.link}` : ''}\n${w.description}`
      ),
    ]
      .filter((line) => line !== undefined)
      .join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedMarkdown(true);
      setTimeout(() => setCopiedMarkdown(false), 1800);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  const totalChipCost = dossier.chips.reduce((sum, chip) => sum + (Number(chip.cost) || 0), 0);

  return (
    <div className="print-only-full">
      {showToolbar && (
        <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#4a473e]/25 pb-4">
          <div className="flex items-center gap-3 text-xs text-[#706b5d]">
            <span className="font-mono-tabular text-[#2c2a24] font-medium">
              {dossier.unitId || '未编号'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{dossier.category === 'resume' ? '个人简历档案' : '角色设定档案'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">更新于 {dossier.updatedAt}</span>
          </div>

          <div className="flex items-center gap-3">
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="yorha-btn inline-flex items-center gap-2 border border-[#4a473e]/50 bg-[#e3dec8] px-4 py-2 text-xs font-medium text-[#2c2a24] hover:bg-[#4a473e] hover:text-[#dad4bb] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2c2a24]"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>编辑此档案</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="yorha-btn inline-flex items-center gap-2 border border-[#4a473e]/50 bg-[#e3dec8] px-4 py-2 text-xs font-medium text-[#2c2a24] hover:bg-[#4a473e] hover:text-[#dad4bb] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2c2a24]"
            >
              {copiedMarkdown ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>已复制文本</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>复制 Markdown</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="yorha-btn inline-flex items-center gap-2 border border-[#2c2a24] bg-[#4a473e] px-4 py-2 text-xs font-medium text-[#dad4bb] hover:bg-[#2c2a24] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2c2a24]"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>打印 / 导出 PDF</span>
            </button>
          </div>
        </div>
      )}

      {/* Main YoRHa Dossier Sheet */}
      <article
        className={`yorha-frame relative overflow-hidden ${
          compact ? 'p-5 md:p-6' : 'p-6 md:p-10'
        }`}
      >
        <div
          aria-hidden="true"
          className="yorha-scanlines pointer-events-none absolute inset-0 opacity-60"
        />

        <div className="relative z-10 space-y-8">
          {/* Top Identity Section */}
          <header className="border-b border-[#4a473e]/30 pb-7">
            <div className="flex items-center justify-between gap-4 border-b border-[#4a473e]/20 pb-3 mb-6">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-block w-2.5 h-2.5 bg-[#4a473e]"
                />
                <span className="font-mono-tabular text-xs font-medium tracking-wider text-[#4a473e]">
                  {dossier.unitId || 'UNIT-00'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#706b5d]">
                <span>{dossier.category === 'resume' ? '人员履历档案' : '战术单位记录'}</span>
                <span aria-hidden="true">/</span>
                <span className="font-mono-tabular">{dossier.updatedAt}</span>
              </div>
            </div>

            <div
              className={`grid gap-6 items-stretch ${
                compact ? 'grid-cols-1 sm:grid-cols-[140px_1fr]' : 'grid-cols-1 md:grid-cols-[184px_1fr]'
              }`}
            >
              <YorhaPortrait
                src={dossier.portraitUrl}
                alt={`${dossier.name} 档案头像`}
                unitId={dossier.unitId}
                monochrome={dossier.applyMonochromeFilter}
                className={compact ? 'w-[140px] h-[140px]' : 'w-44 h-44 md:w-full md:h-48'}
              />

              <div className="flex flex-col justify-between gap-4 min-w-0">
                <div>
                  <h1
                    className={`font-display font-bold tracking-tight text-[#2c2a24] text-balance ${
                      compact ? 'text-2xl' : 'text-3xl md:text-4xl'
                    }`}
                  >
                    {dossier.name || '未命名档案'}
                  </h1>
                  <p className="mt-1.5 text-base font-medium text-[#4a473e]">
                    {dossier.role || '职位头衔 / 身份定位'}
                  </p>
                  {dossier.motto && (
                    <p className="mt-3 border-y border-[#4a473e]/18 bg-[#d4ceb3]/55 px-3.5 py-2.5 text-sm leading-relaxed text-[#4a473e]">
                      “{dossier.motto}”
                    </p>
                  )}
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs pt-1">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <dt className="shrink-0 text-[#706b5d]">所属</dt>
                    <dd className="truncate font-medium text-[#2c2a24]">
                      {dossier.affiliation || '—'}
                    </dd>
                  </div>
                  <div className="flex items-baseline gap-2 min-w-0">
                    <dt className="shrink-0 text-[#706b5d]">状态</dt>
                    <dd className="truncate font-medium text-[#2c2a24]">
                      {dossier.availability || '—'}
                    </dd>
                  </div>
                  <div className="flex items-baseline gap-2 min-w-0">
                    <dt className="shrink-0 text-[#706b5d]">坐标</dt>
                    <dd className="truncate font-medium text-[#2c2a24]">
                      {dossier.location || '—'}
                    </dd>
                  </div>
                  <div className="flex items-baseline gap-2 min-w-0">
                    <dt className="shrink-0 text-[#706b5d]">联络</dt>
                    <dd className="truncate font-mono-tabular text-[#2c2a24]">
                      {dossier.email || dossier.website || '—'}
                    </dd>
                  </div>
                  {dossier.email && dossier.website && (
                    <div className="flex items-baseline gap-2 min-w-0 sm:col-span-2">
                      <dt className="shrink-0 text-[#706b5d]">主页</dt>
                      <dd className="truncate font-mono-tabular text-[#2c2a24]">
                        {dossier.website}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </header>

          {/* 01. Bio / Summary */}
          {dossier.bio && (
            <section aria-labelledby="section-bio">
              <div className="flex items-center gap-2.5 mb-3">
                <span aria-hidden="true" className="w-2 h-2 bg-[#4a473e]" />
                <h2 id="section-bio" className="font-display text-sm font-bold tracking-wide text-[#2c2a24]">
                  01. 档案概述与个人日志
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-[#4a473e] whitespace-pre-line">
                {dossier.bio}
              </p>
            </section>
          )}

          {/* 02. Core Attributes & Plug-in Chips */}
          <div className={`grid gap-8 ${compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
            <section aria-labelledby="section-attributes">
              <div className="flex items-center justify-between gap-2 mb-3.5 border-b border-[#4a473e]/20 pb-2">
                <div className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="w-2 h-2 bg-[#4a473e]" />
                  <h2 id="section-attributes" className="font-display text-sm font-bold tracking-wide text-[#2c2a24]">
                    02. 能力评估矩阵
                  </h2>
                </div>
                <span className="font-mono-tabular text-xs text-[#706b5d]">
                  {dossier.attributes.length} 项指标
                </span>
              </div>

              {dossier.attributes.length === 0 ? (
                <p className="text-xs text-[#706b5d] py-3">尚未添加能力指标。</p>
              ) : (
                <div className="space-y-3.5">
                  {dossier.attributes.map((attr) => {
                    const clamped = Math.max(0, Math.min(100, Number(attr.value) || 0));
                    const segments = 20;
                    const filledSegments = Math.round((clamped / 100) * segments);
                    return (
                      <div key={attr.id} className="space-y-1.5">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="font-medium text-[#2c2a24]">{attr.label}</span>
                          <span className="font-mono-tabular text-[#4a473e]">{clamped} / 100</span>
                        </div>
                        <div
                          className="grid grid-cols-20 gap-[2px] h-2.5 bg-[#cfc8ae] p-[2px] border border-[#4a473e]/25"
                          role="progressbar"
                          aria-valuenow={clamped}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={attr.label}
                        >
                          {Array.from({ length: segments }).map((_, idx) => (
                            <span
                              key={idx}
                              className={
                                idx < filledSegments
                                  ? 'bg-[#4a473e]'
                                  : 'bg-[#4a473e]/10'
                              }
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section aria-labelledby="section-chips">
              <div className="flex items-center justify-between gap-2 mb-3.5 border-b border-[#4a473e]/20 pb-2">
                <div className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="w-2 h-2 bg-[#4a473e]" />
                  <h2 id="section-chips" className="font-display text-sm font-bold tracking-wide text-[#2c2a24]">
                    03. 技能芯片配置
                  </h2>
                </div>
                <span className="font-mono-tabular text-xs text-[#706b5d]">
                  总容量 {totalChipCost}
                </span>
              </div>

              {dossier.chips.length === 0 ? (
                <p className="text-xs text-[#706b5d] py-3">尚未配置技能芯片。</p>
              ) : (
                <div className="divide-y divide-[#4a473e]/15 border border-[#4a473e]/25 bg-[#dad4bb]/50">
                  {dossier.chips.map((chip) => (
                    <div
                      key={chip.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-[#2c2a24] truncate">{chip.name}</div>
                        <div className="text-[#706b5d] truncate">{chip.group}</div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0 font-mono-tabular text-[#4a473e]">
                        <span>{chip.level}</span>
                        <span aria-hidden="true">·</span>
                        <span>[{chip.cost}]</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* 04. Service Record / Timeline */}
          <section aria-labelledby="section-records">
            <div className="flex items-center justify-between gap-2 mb-4 border-b border-[#4a473e]/20 pb-2">
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="w-2 h-2 bg-[#4a473e]" />
                <h2 id="section-records" className="font-display text-sm font-bold tracking-wide text-[#2c2a24]">
                  04. 行动与职业履历
                </h2>
              </div>
              <span className="font-mono-tabular text-xs text-[#706b5d]">
                {dossier.records.length} 条记录
              </span>
            </div>

            {dossier.records.length === 0 ? (
              <p className="text-xs text-[#706b5d] py-3">尚未记录履历条目。</p>
            ) : (
              <div className="space-y-4">
                {dossier.records.map((rec, index) => (
                  <div
                    key={rec.id}
                    className="yorha-panel p-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-1.5">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono-tabular text-xs text-[#706b5d]">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <h3 className="text-sm font-semibold text-[#2c2a24]">
                          {rec.role}
                        </h3>
                        <span aria-hidden="true" className="text-[#706b5d]">·</span>
                        <span className="text-sm text-[#4a473e]">{rec.organization}</span>
                      </div>
                      <span className="font-mono-tabular text-xs text-[#706b5d]">
                        {rec.period}
                      </span>
                    </div>
                    <p className="text-xs md:text-sm leading-relaxed text-[#4a473e]">
                      {rec.summary}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 05. Works / Arsenal */}
          <section aria-labelledby="section-works">
            <div className="flex items-center justify-between gap-2 mb-4 border-b border-[#4a473e]/20 pb-2">
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="w-2 h-2 bg-[#4a473e]" />
                <h2 id="section-works" className="font-display text-sm font-bold tracking-wide text-[#2c2a24]">
                  05. 代表作品与装备档案
                </h2>
              </div>
              <span className="font-mono-tabular text-xs text-[#706b5d]">
                {dossier.works.length} 项记录
              </span>
            </div>

            {dossier.works.length === 0 ? (
              <p className="text-xs text-[#706b5d] py-3">尚未添加作品或装备条目。</p>
            ) : (
              <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
                {dossier.works.map((work) => (
                  <div
                    key={work.id}
                    className="border border-[#4a473e]/25 bg-[#dad4bb]/55 p-4 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-[#2c2a24]">{work.title}</h3>
                        <span className="font-mono-tabular text-xs text-[#706b5d] shrink-0">
                          {work.year}
                        </span>
                      </div>
                      <div className="text-xs text-[#706b5d] mb-2">{work.category}</div>
                      <p className="text-xs leading-relaxed text-[#4a473e]">{work.description}</p>
                    </div>
                    {work.link && (
                      <a
                        href={work.link.startsWith('http') ? work.link : `https://${work.link}`}
                        target="_blank"
                        rel="noreferrer"
                        className="no-print mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#2c2a24] hover:underline w-fit"
                      >
                        <span className="truncate max-w-[240px]">{work.link}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </article>
    </div>
  );
}
