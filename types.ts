export interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuelType: 'Benzin' | 'Diesel' | 'Hybrid' | 'Elektro';
  transmission: 'Automatik' | 'Manuell';
  imageUrl: string;
  title: string;
  description: string;
  status: 'Verfügbar' | 'Reserviert' | 'Verkauft';
  firstRegistration: string;
  features: string[];
  color: string;
  todos?: Todo[];
}

export interface MarketListing {
  id: string;
  platform: string;
  title: string;
  url: string;
  imageUrl: string;
  year: number | string;
  mileage: number;
  fuelType: string;
  transmission: string;
  price: number;
}

export interface SearchSource {
  uri: string;
  title?: string;
}

export interface SocialAccount {
  id: 'facebook' | 'instagram' | 'tiktok';
  name: string;
  connected: boolean;
}

export interface Stats {
  totalVehicles: number;
  totalValue: number;
  averagePrice: number;
  soldThisMonth: number;
}

export interface Filters {
  make: string;
  model: string;
  year: string;
  minPrice: string;
  maxPrice: string;
}

export interface SalesStrategy {
  targetAudience: string;
  keySellingPoints: string[];
  priceAssessment: string;
}

export interface SocialMediaCampaignPost {
  stage: 'Ankündigung' | 'Enthüllung' | 'Detailfokus';
  caption: string;
  imageSuggestion: string;
}

export interface SocialMediaCampaign {
  posts: SocialMediaCampaignPost[];
}

export interface ImportedVehiclePreview extends Partial<Vehicle> {
  previewId: string;
  folderName: string;
  imageObjectURL?: string;
  isSelected: boolean;
  isProcessed: boolean;
}
