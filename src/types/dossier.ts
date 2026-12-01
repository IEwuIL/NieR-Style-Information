export type DossierCategory = 'resume' | 'character';

export interface AttributeStat {
  id: string;
  label: string;
  value: number; // 0 to 100
}

export interface PluginChip {
  id: string;
  name: string;
  group: string;
  cost: number; // e.g., chip capacity or proficiency tier 1-8
  level: string; // e.g., "Lv.4" or "熟练"
}

export interface ServiceRecord {
  id: string;
  period: string;
  organization: string;
  role: string;
  summary: string;
}

export interface ArchiveWork {
  id: string;
  title: string;
  category: string;
  year: string;
  link: string;
  description: string;
}

export interface DossierProfile {
  id: string;
  category: DossierCategory;
  unitId: string;
  name: string;
  role: string;
  affiliation: string;
  availability: string;
  location: string;
  email: string;
  website: string;
  motto: string;
  portraitUrl: string;
  applyMonochromeFilter: boolean;
  bio: string;
  attributes: AttributeStat[];
  chips: PluginChip[];
  records: ServiceRecord[];
  works: ArchiveWork[];
  updatedAt: string;
}
