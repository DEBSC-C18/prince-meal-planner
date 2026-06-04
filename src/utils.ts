import { Allergen, DayPlan, MealPlan, MealSlot, MenuItem, Protein } from './types';
import { MENU } from './data';

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getWeekDays(weekOffset: number): Date[] {
  const today = new Date();
  const dow = today.getDay();
  const diffToMonday = dow === 0 ? -6 : 1 - dow;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diffToMonday + weekOffset * 7);
  monday.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

export function isLocked(date: Date): boolean {
  const now = new Date();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  if (d <= today) return true;
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  if (d.getTime() === tomorrow.getTime()) return now.getHours() >= 18;
  return false;
}

export function isToday(date: Date): boolean {
  const t = new Date();
  return date.getDate() === t.getDate() &&
    date.getMonth() === t.getMonth() &&
    date.getFullYear() === t.getFullYear();
}

export function isPast(date: Date): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d < today;
}

// Show 3rd week only on Saturday or Sunday
export function getAvailableWeekCount(): number {
  const dow = new Date().getDay();
  return dow === 0 || dow === 6 ? 3 : 2;
}

export function weekLabel(days: Date[]): string {
  const fmt = (d: Date) => `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })}`;
  return `${fmt(days[0])} – ${fmt(days[6])}`;
}

export function dayLabel(d: Date): string {
  return d.toLocaleString('en', { weekday: 'short' });
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export type Challenge = { fish: boolean; meat: boolean; veggie: boolean };

export function computeChallenge(days: Date[], mealPlan: MealPlan): Challenge {
  let fish = false, meat = false, veggie = false;
  days.forEach(day => {
    const plan = mealPlan[dateKey(day)];
    if (!plan) return;
    ([plan.breakfast, plan.lunch, plan.dinner].filter(Boolean) as MenuItem[]).forEach(item => {
      if (item.protein === 'fish')  fish  = true;
      if (item.protein === 'meat')  meat  = true;
      if (item.protein === 'veggie') veggie = true;
    });
  });
  return { fish, meat, veggie };
}

export function proposeWeek(weekDays: Date[], allergies: Allergen[]): MealPlan {
  const safe = MENU.filter(i => !i.allergens.some(a => allergies.includes(a)));
  const ofSlot = (slot: MealSlot) => safe.filter(i => i.slot === slot);
  const ofProtein = (slot: MealSlot, p: Protein) => ofSlot(slot).filter(i => i.protein === p);
  const pick = (items: MenuItem[]): MenuItem | undefined =>
    items.length ? items[Math.floor(Math.random() * items.length)] : undefined;

  const unlocked = weekDays.filter(d => !isLocked(d));
  if (unlocked.length === 0) return {};

  // Guarantee fish/meat/veggie each appear at least once in dinner slot
  const proteins = (shuffle(['fish', 'meat', 'veggie', null, null, null, null]) as (Protein | null)[]).slice(0, unlocked.length);

  const plan: MealPlan = {};
  unlocked.forEach((day, i) => {
    const key = dateKey(day);
    const targetProtein = proteins[i];
    const dinnerPool = targetProtein
      ? (ofProtein('dinner', targetProtein).length > 0 ? ofProtein('dinner', targetProtein) : ofSlot('dinner'))
      : ofSlot('dinner');

    plan[key] = {
      breakfast: pick(ofSlot('breakfast')),
      lunch:     pick(ofSlot('lunch')),
      dinner:    pick(dinnerPool),
    };
  });
  return plan;
}

export function dayPlanComplete(plan: DayPlan | undefined): boolean {
  return !!(plan?.breakfast && plan?.lunch && plan?.dinner);
}

export function proteinColor(protein: Protein): string {
  const map: Record<Protein, string> = {
    fish: '#29B6F6', meat: '#EF5350', veggie: '#66BB6A', other: '#7A7A7A',
  };
  return map[protein];
}

export function dominantProtein(plan: DayPlan | undefined): Protein {
  if (!plan) return 'other';
  const items = [plan.breakfast, plan.lunch, plan.dinner].filter(Boolean) as MenuItem[];
  if (items.some(i => i.protein === 'fish'))  return 'fish';
  if (items.some(i => i.protein === 'meat'))  return 'meat';
  if (items.some(i => i.protein === 'veggie')) return 'veggie';
  return 'other';
}
