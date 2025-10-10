// FIX: Defined and exported the 'Todo' interface and removed the circular dependency import.
export interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

export interface VehicleDocument {
  id: string;
  name: string;
  content: string; // base64 data URL for images, raw text for txt
  mimeType: string; // e.g., 'text/plain', 'image/jpeg'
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
  imageUrls: string[];
  title: string;
  description: string;
  status: 'Verfügbar' | 'Reserviert' | 'Verkauft';
  firstRegistration: string;
  features: string[];
  color: string;
  todos?: Todo[];
  documents?: VehicleDocument[];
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

export interface Message {
  id: string;
  conversationId: string;
  sender: 'user' | 'customer';
  text: string;
  timestamp: string; // ISO string
}

export interface Conversation {
  id: string;
  vehicleId: string;
  vehicleTitle: string;
  vehicleImageUrl: string;
  contactName: string;
  type: 'inquiry' | 'offer'; // inquiry from customer, offer from us
  lastMessageTimestamp: string;
  isRead: boolean;
  messages: Message[];
}
