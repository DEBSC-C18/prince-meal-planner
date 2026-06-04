import { MenuItem } from './types';

export const MENU: MenuItem[] = [
  // ── Breakfast ──────────────────────────────────────────────────────────────
  { id: 'b1', name: 'Avocado Toast',     description: 'Sourdough, poached egg, chilli flakes',        price: 9.5,  emoji: '🥑', slot: 'breakfast', protein: 'veggie', allergens: ['Gluten','Eggs'] },
  { id: 'b2', name: 'Smoked Salmon Bagel', description: 'Cream cheese, capers, red onion',            price: 11.0, emoji: '🥯', slot: 'breakfast', protein: 'fish',  allergens: ['Gluten','Dairy','Fish'] },
  { id: 'b3', name: 'Full English',      description: 'Eggs, bacon, sausage, beans, toast',            price: 12.5, emoji: '🍳', slot: 'breakfast', protein: 'meat',  allergens: ['Gluten','Eggs','Dairy'] },
  { id: 'b4', name: 'Pancake Stack',     description: 'Maple syrup & blueberries',                    price: 9.0,  emoji: '🥞', slot: 'breakfast', protein: 'other', allergens: ['Gluten','Eggs','Dairy'] },
  { id: 'b5', name: 'Granola Bowl',      description: 'Greek yoghurt, mixed berries, honey',          price: 8.0,  emoji: '🍓', slot: 'breakfast', protein: 'veggie', allergens: ['Dairy','Nuts'] },
  { id: 'b6', name: 'Overnight Oats',   description: 'Chia seeds, almond milk, banana',               price: 7.5,  emoji: '🌾', slot: 'breakfast', protein: 'veggie', allergens: ['Gluten','Nuts'] },
  // ── Lunch ──────────────────────────────────────────────────────────────────
  { id: 'l1', name: 'Chicken Caesar',   description: 'Grilled chicken, romaine, parmesan, croutons',  price: 13.5, emoji: '🥗', slot: 'lunch',     protein: 'meat',  allergens: ['Gluten','Dairy','Eggs'] },
  { id: 'l2', name: 'Tuna Niçoise',    description: 'Seared tuna, green beans, olives, soft egg',    price: 14.5, emoji: '🐟', slot: 'lunch',     protein: 'fish',  allergens: ['Fish','Eggs'] },
  { id: 'l3', name: 'Club Sandwich',   description: 'Triple decker, fries included',                  price: 14.0, emoji: '🥪', slot: 'lunch',     protein: 'meat',  allergens: ['Gluten','Eggs','Dairy'] },
  { id: 'l4', name: 'Tomato Soup',     description: 'Roasted tomato, basil, rustic bread',            price: 8.5,  emoji: '🍅', slot: 'lunch',     protein: 'veggie', allergens: ['Gluten'] },
  { id: 'l5', name: 'Veggie Wrap',     description: 'Hummus, roasted veg, feta, flatbread',           price: 11.0, emoji: '🌯', slot: 'lunch',     protein: 'veggie', allergens: ['Gluten','Dairy'] },
  { id: 'l6', name: 'Prawn Salad',     description: 'King prawns, avocado, lime dressing',            price: 15.0, emoji: '🦐', slot: 'lunch',     protein: 'fish',  allergens: ['Shellfish'] },
  { id: 'l7', name: 'Halloumi Bowl',   description: 'Grilled halloumi, quinoa, roast peppers',        price: 12.5, emoji: '🫙', slot: 'lunch',     protein: 'veggie', allergens: ['Dairy'] },
  // ── Dinner ─────────────────────────────────────────────────────────────────
  { id: 'd1', name: 'Grilled Salmon',  description: 'Seasonal vegetables & lemon butter sauce',       price: 22.5, emoji: '🐟', slot: 'dinner',    protein: 'fish',  allergens: ['Fish','Dairy'] },
  { id: 'd2', name: 'Sea Bass',        description: 'Pan-seared, caponata, saffron sauce',            price: 24.0, emoji: '🐠', slot: 'dinner',    protein: 'fish',  allergens: ['Fish'] },
  { id: 'd3', name: 'Beef Tenderloin', description: '8oz fillet, red wine jus, truffle mash',        price: 32.0, emoji: '🥩', slot: 'dinner',    protein: 'meat',  allergens: ['Dairy'] },
  { id: 'd4', name: 'Lamb Chops',     description: 'Herb crust, roasted root vegetables',             price: 28.0, emoji: '🍖', slot: 'dinner',    protein: 'meat',  allergens: [] },
  { id: 'd5', name: 'Chicken Pasta',  description: 'Grilled chicken, penne, creamy pesto',            price: 17.5, emoji: '🍝', slot: 'dinner',    protein: 'meat',  allergens: ['Gluten','Dairy','Nuts'] },
  { id: 'd6', name: 'Mushroom Risotto', description: 'Porcini, arborio rice, aged parmesan',         price: 18.0, emoji: '🍄', slot: 'dinner',    protein: 'veggie', allergens: ['Dairy'] },
  { id: 'd7', name: 'Margherita Pizza', description: 'San Marzano tomato, fresh mozzarella',         price: 14.0, emoji: '🍕', slot: 'dinner',    protein: 'veggie', allergens: ['Gluten','Dairy'] },
  { id: 'd8', name: 'Lentil Dal',     description: 'Spiced red lentils, naan, mango chutney',        price: 13.5, emoji: '🫘', slot: 'dinner',    protein: 'veggie', allergens: ['Gluten'] },
];

export const ALLERGEN_LIST: import('./types').Allergen[] = [
  'Gluten', 'Dairy', 'Eggs', 'Fish', 'Shellfish', 'Nuts', 'Soy',
];

export const APPT_ICONS: Record<import('./types').AppointmentType, string> = {
  medical: '🏥',
  massage: '💆',
  support: '🤝',
  other:   '📋',
};

export const SLOT_LABELS: Record<import('./types').MealSlot, string> = {
  breakfast: 'Breakfast',
  lunch:     'Lunch',
  dinner:    'Dinner',
};

export const SLOT_ICONS: Record<import('./types').MealSlot, string> = {
  breakfast: '☀️',
  lunch:     '🌤',
  dinner:    '🌙',
};
