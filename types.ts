export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  detailImage: string;
  patinaImage: string; // The object after 5 years of wear
  
  // Taxonomy
  category: string; // Internal grouping
  materialFilter: string; // User-facing tactile filter (e.g., "Rough", "Silk", "Heavy")
  
  // Narrative fields
  chapter: string;
  chapterTitle: string;
  poeticHeading: string;
  culturalTimestamp: string; // e.g. "Late Autumn Storm"
  imperfectionIndex: string; // e.g. "Asymmetrical Weave"
  
  // Technical fields (Atelier)
  composition: string;
  origin: string;
  fit: string;
}

export interface CartItem extends Product {
  addedAt: number;
}

export interface MemoryItem extends Product {
  lingeredAt: number;
}
