export interface Asset {
  id: string;
  code: string; // Used for identification if available
  name: string;
  value: number; // Current monetary value
  categoryId: string | null;
}

export interface Category {
  id: string;
  name: string;
  targetType: 'percent' | 'amount';
  targetValue: number;
  color: string;
}

export interface PortfolioState {
  totalTargetValue: number;
  assets: Asset[];
  categories: Category[];
}

export interface StagedAsset extends Omit<Asset, 'id'> {
  status: 'new' | 'update';
  originalAssetId?: string; // If updating
}

// Gemini Response Schema Types
export interface GeminiAssetResponse {
  name: string;
  code: string;
  value: number;
  suggestedCategory?: string;
}
