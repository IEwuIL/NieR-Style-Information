import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { ArchiveDirectory } from './components/ArchiveDirectory';
import { DataManagement } from './components/DataManagement';
import { DossierEditor } from './components/DossierEditor';
import { DossierPreview } from './components/DossierPreview';
import { createBlankDossier, PRESET_DOSSIERS } from './data/presets';
import { DossierProfile } from './types/dossier';

type ViewMode = 'directory' | 'editor' | 'preview' | 'data';

const STORAGE_KEY = 'yorha_personnel_archive_v1';
const ACTIVE_ID_KEY = 'yorha_personnel_active_id_v1';

function loadInitialDossiers(): DossierProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return PRESET_DOSSIERS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return PRESET_DOSSIERS;
  } catch {
    return PRESET_DOSSIERS;
  }
}

export default function App() {
  const [dossiers, setDossiers] = useState<DossierProfile[]>(loadInitialDossiers);
  const [activeId, setActiveId] = useState<string>(() => {
    const saved = localStorage.getItem(ACTIVE_ID_KEY);
    return saved || PRESET_DOSSIERS[0].id;
  });
  const [view, setView] = useState<ViewMode>('directory');

  const activeDossier =
    dossiers.find((d) => d.id === activeId) || dossiers[0] || PRESET_DOSSIERS[0];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dossiers));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [dossiers]);

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_ID_KEY, activeDossier.id);
    } catch {
      // Ignore quota errors gracefully
    }
  }, [activeDossier.id]);

  const handleUpdateDossier = (updated: DossierProfile) => {
    setDossiers((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleCreateNew = () => {
    const blank = createBlankDossier();
    setDossiers((prev) => [blank, ...prev]);
    setActiveId(blank.id);
    setView('editor');
  };

  const handleDuplicate = (id: string) => {
    const source = dossiers.find((d) => d.id === id);
    if (!source) return;
    const copy: DossierProfile = {
      ...source,
      id: `dossier-${Date.now()}`,
      name: `${source.name}（副本）`,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setDossiers((prev) => [copy, ...prev]);
    setActiveId(copy.id);
    setView('editor');
  };

  const handleDelete = (id: string) => {
    if (dossiers.length <= 1) return;
    const remaining = dossiers.filter((d) => d.id !== id);
    setDossiers(remaining);
    if (activeId === id && remaining[0]) {
      setActiveId(remaining[0].id);
    }
  };

  const handleImportDossiers = (imported: DossierProfile[]) => {
    setDossiers((prev) => [...imported, ...prev]);
    if (imported[0]) {
      setActiveId(imported[0].id);
    }
  };

  const handleResetPresets = () => {
    setDossiers(PRESET_DOSSIERS);
    setActiveId(PRESET_DOSSIERS[0].id);
  };

  const navItems: { id: ViewMode; label: string }[] = [
    { id: 'directory', label: '档案库' },
    { id: 'editor', label: '编辑档案' },
    { id: 'preview', label: '简历预览' },
    { id: 'data', label: '导入导出' },
  ];

  return (
    <div className="min-h-screen flex flex-col text-[#2c2a24]">
      {/* Top Bar: Strictly 3 Zones separated by gap-8 */}
      <header className="no-print border-b border-[#4a473e]/30 bg-[#dad4bb]/95 backdrop-blur-xs">
        <div className="max-w-[1360px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setView('directory')}
            className="font-display text-lg font-bold tracking-tight text-[#2c2a24] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
          >
            YoRHa 档案室
          </button>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="主导航"
            className="flex items-center gap-5 md:gap-7 overflow-x-auto"
          >
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#2c2a24]'
                      : 'text-[#706b5d] hover:text-[#2c2a24]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[#2c2a24]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="hidden sm:flex items-center shrink-0">
            <button
              type="button"
              onClick={handleCreateNew}
              className="yorha-btn inline-flex items-center gap-1.5 border border-[#2c2a24] bg-[#4a473e] px-4 py-2 text-xs font-medium text-[#dad4bb] hover:bg-[#2c2a24] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2c2a24]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新建档案</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 md:px-8 py-8">
        {view === 'directory' && (
          <ArchiveDirectory
            dossiers={dossiers}
            activeId={activeDossier.id}
            onSelectPreview={(id) => {
              setActiveId(id);
              setView('preview');
            }}
            onSelectEdit={(id) => {
              setActiveId(id);
              setView('editor');
            }}
            onDuplicate={handleDuplicate}
            onDelete={handleDelete}
            onCreateNew={handleCreateNew}
          />
        )}

        {view === 'editor' && (
          <DossierEditor
            dossier={activeDossier}
            onChange={handleUpdateDossier}
            onOpenFullPreview={() => setView('preview')}
          />
        )}

        {view === 'preview' && (
          <div className="max-w-4xl mx-auto">
            <DossierPreview
              dossier={activeDossier}
              showToolbar
              onEdit={() => setView('editor')}
            />
          </div>
        )}

        {view === 'data' && (
          <DataManagement
            activeDossier={activeDossier}
            allDossiers={dossiers}
            onImportDossiers={handleImportDossiers}
            onResetPresets={handleResetPresets}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="no-print border-t border-[#4a473e]/20 py-5 mt-8">
        <div className="max-w-[1360px] mx-auto px-4 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#706b5d]">
          <span>YoRHa 档案室 · 尼尔风格人物简历与资料库生成器</span>
          <span>数据仅保存于本地浏览器，支持随时导出备份</span>
        </div>
      </footer>
    </div>
  );
}
