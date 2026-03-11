export interface Script {
  id: string;
  name: string;
  thumbnailUrl: string;
  monetizationLink: string;
  monetizationType: 'linkvertise' | 'safelinku' | 'lootlabs';
  createdAt: string;
}

// Empty scripts - owner will add scripts manually
export const initialScripts: Script[] = [];
