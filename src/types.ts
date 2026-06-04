import { Language } from './i18n';

export type { Language };

export type MealSlot = 'breakfast' | 'lunch' | 'dinner';
export type Protein = 'fish' | 'meat' | 'veggie' | 'other';
export type Allergen = 'Gluten' | 'Dairy' | 'Nuts' | 'Shellfish' | 'Eggs' | 'Soy' | 'Fish';
export type AppointmentType = 'medical' | 'massage' | 'support' | 'other';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
  slot: MealSlot;
  protein: Protein;
  allergens: Allergen[];
}

export interface DayPlan {
  breakfast?: MenuItem;
  lunch?: MenuItem;
  dinner?: MenuItem;
}

export type MealPlan = Record<string, DayPlan>;

export interface Appointment {
  id: string;
  dateKey: string;
  time: string;
  title: string;
  type: AppointmentType;
  notes: string;
}

export interface Contact {
  name: string;
  role: string;
  phone: string;
}

export interface AppState {
  mealPlan: MealPlan;
  appointments: Appointment[];
  allergies: Allergen[];
  contacts: Contact[];
  language: Language;
  debugMode: boolean;
  loaded: boolean;
}
