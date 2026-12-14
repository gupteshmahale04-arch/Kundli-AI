export type LanguageCode = "hi" | "en";

export interface KundliRequest {
  full_name?: string;
  date_of_birth: string;
  time_of_birth: string;
  place_of_birth: string;
  language: LanguageCode;
}

export interface KundliSections {
  rashi: string;
  rashi_number: number;
  lagna: string;
  lagna_number: number;
  personality: string;
  career: string;
  love_relationships: string;
  health: string;
  finance: string;
  strengths: string[];
  weaknesses: string[];
  lucky_color: string;
  lucky_number: string;
  remedy_note: string;
  disclaimer: string;
}

export interface KundliResponse {
  full_name?: string | null;
  date_of_birth: string;
  time_of_birth: string;
  place_of_birth: string;
  language: LanguageCode;
  sections: KundliSections;
  generated_at: string;
}
