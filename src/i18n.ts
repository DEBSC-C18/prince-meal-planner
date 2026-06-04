export type Language = 'en' | 'fr' | 'es';

const en = {
  appName: 'Prince Meal Planner',
  // Tabs
  tabPlan: 'Plan', tabTrack: 'Track', tabSchedule: 'Schedule', tabProfile: 'Profile',
  // Planner
  weeklyChallenge: 'Weekly challenge', challengeComplete: '🎉 Challenge complete!',
  propose: '✨ Propose', clearWeekBtn: '🗑',
  thisWeek: 'This Week', nextWeek: 'Next Week', week3: 'Week 3',
  fish: 'Fish', meat: 'Meat', veggie: 'Veggie',
  holdToRemove: 'hold to remove',
  clearWeek: 'Clear week', clearWeekConfirm: 'Remove all meals for this week?',
  tapToAdd: (meal: string) => `Add ${meal.toLowerCase()}`,
  selectMeal: 'Tap to select your meal',
  allergenContains: 'Contains',
  debugBanner: '🧪 DEBUG — All days unlocked',
  // Slots
  breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner',
  // Tracker
  mealHistory: 'Meal History', nutritionSub: 'Your nutrition tracking over time',
  daysPlanned: 'Days Planned', weekStreak: 'Week Streak', consecutive: 'consecutive',
  proteinDist: 'Protein distribution', weekByWeek: 'Week-by-week',
  noHistory: 'No history yet — start planning meals!',
  noWeeks: 'Past weeks will appear here',
  // Appointments
  schedule: 'Schedule', addAppt: '+ Add', newAppt: 'New Appointment',
  upcoming: 'Upcoming', past: 'Past',
  noAppts: 'No appointments yet', tapToSchedule: 'Tap "+ Add" to schedule your next visit',
  holdToDelete: 'Hold an appointment to delete it',
  dateLabel: 'Date', timeLabel: 'Time', titleLabel: 'Title', typeLabel: 'Type',
  notesLabel: 'Notes (optional)', titlePlaceholder: 'e.g. GP Checkup',
  notesPlaceholder: 'Any additional info...',
  addApptBtn: 'Add Appointment', cancel: 'Cancel', titleRequired: 'Title required',
  deleteApptConfirm: 'Remove this appointment?',
  // Settings
  profileTitle: 'Profile',
  quickContacts: 'Quick Contacts', quickContactsSub: 'Your main contacts for quick calling',
  pickFromContacts: '📋 Pick from contacts', searchContacts: 'Search contacts...',
  loadingContacts: 'Loading contacts...', noContactsFound: 'No contacts found',
  dietary: 'Dietary Restrictions', dietarySub: 'Selected allergens grey out incompatible menu items',
  notifTitle: '🔔 Notifications', notifBody: "You'll receive a reminder at 8 PM when you haven't planned meals for the next 3 days.",
  aboutTitle: '🍽 Prince Meal Planner', aboutBody: 'Plan your meals up to 3 weeks ahead. Complete the weekly challenge by including fish, meat, and veggie meals. Past days and today are locked.',
  languageTitle: 'Language', languageSub: 'Select your preferred language',
  saveContact: 'Save Contact', editContact: 'Edit Contact',
  nameLabel: 'Name', roleLabel: 'Role', phoneLabel: 'Phone number',
  namePlaceholder: 'Full name', rolePlaceholder: 'e.g. Sales Representative', phonePlaceholder: '+1 555 000 0000',
  noPhoneSet: 'No phone set', noPhoneAlert: 'Edit this contact to add a phone number.',
  debugMode: 'Developer Debug Mode', debugSub: 'Unlocks locked days and enables test tools',
  runNotif: '🔔 Send Test Notification',
  am: 'AM', pm: 'PM',
};

const fr: typeof en = {
  appName: 'Prince Meal Planner',
  tabPlan: 'Planifier', tabTrack: 'Suivre', tabSchedule: 'Agenda', tabProfile: 'Profil',
  weeklyChallenge: 'Défi de la semaine', challengeComplete: '🎉 Défi accompli !',
  propose: '✨ Proposer', clearWeekBtn: '🗑',
  thisWeek: 'Cette semaine', nextWeek: 'Semaine suivante', week3: 'Semaine 3',
  fish: 'Poisson', meat: 'Viande', veggie: 'Végétal',
  holdToRemove: 'maintenir pour retirer',
  clearWeek: 'Effacer la semaine', clearWeekConfirm: 'Supprimer tous les repas de cette semaine ?',
  tapToAdd: (meal: string) => `Ajouter ${meal.toLowerCase()}`,
  selectMeal: 'Appuyez pour sélectionner votre repas',
  allergenContains: 'Contient',
  debugBanner: '🧪 DEBUG — Tous les jours déverrouillés',
  breakfast: 'Petit-déjeuner', lunch: 'Déjeuner', dinner: 'Dîner',
  mealHistory: 'Historique', nutritionSub: 'Votre nutrition au fil du temps',
  daysPlanned: 'Jours planifiés', weekStreak: 'Semaines consécutives', consecutive: 'consécutives',
  proteinDist: 'Répartition des protéines', weekByWeek: 'Semaine par semaine',
  noHistory: "Pas encore d'historique — commencez à planifier !",
  noWeeks: 'Les semaines passées apparaîtront ici',
  schedule: 'Agenda', addAppt: '+ Ajouter', newAppt: 'Nouveau rendez-vous',
  upcoming: 'À venir', past: 'Passés',
  noAppts: 'Aucun rendez-vous', tapToSchedule: 'Appuyez sur "+ Ajouter" pour planifier votre prochaine visite',
  holdToDelete: 'Maintenir un rendez-vous pour le supprimer',
  dateLabel: 'Date', timeLabel: 'Heure', titleLabel: 'Titre', typeLabel: 'Type',
  notesLabel: 'Notes (facultatif)', titlePlaceholder: 'ex. Consultation médicale',
  notesPlaceholder: 'Informations supplémentaires...',
  addApptBtn: 'Ajouter le rendez-vous', cancel: 'Annuler', titleRequired: 'Titre requis',
  deleteApptConfirm: 'Supprimer ce rendez-vous ?',
  profileTitle: 'Profil',
  quickContacts: 'Contacts rapides', quickContactsSub: 'Vos contacts principaux',
  pickFromContacts: '📋 Choisir dans les contacts', searchContacts: 'Rechercher...', loadingContacts: 'Chargement...', noContactsFound: 'Aucun contact',
  dietary: 'Restrictions alimentaires', dietarySub: 'Les allergènes sélectionnés griseront les plats incompatibles',
  notifTitle: '🔔 Notifications', notifBody: "Rappel à 20h si aucun repas planifié pour les 3 prochains jours.",
  aboutTitle: '🍽 Prince Meal Planner', aboutBody: "Planifiez jusqu'à 3 semaines à l'avance. Complétez le défi avec poisson, viande et végétaux.",
  languageTitle: 'Langue', languageSub: 'Sélectionnez votre langue préférée',
  saveContact: 'Enregistrer', editContact: 'Modifier le contact',
  nameLabel: 'Nom', roleLabel: 'Rôle', phoneLabel: 'Téléphone',
  namePlaceholder: 'Nom complet', rolePlaceholder: 'ex. Représentant commercial', phonePlaceholder: '+33 6 00 00 00 00',
  noPhoneSet: 'Aucun numéro', noPhoneAlert: 'Modifiez ce contact pour ajouter un numéro.',
  debugMode: 'Mode développeur', debugSub: 'Déverrouille les jours et active les outils de test',
  runNotif: '🔔 Envoyer une notification test',
  am: 'AM', pm: 'PM',
};

const es: typeof en = {
  appName: 'Prince Meal Planner',
  tabPlan: 'Planificar', tabTrack: 'Seguir', tabSchedule: 'Agenda', tabProfile: 'Perfil',
  weeklyChallenge: 'Reto semanal', challengeComplete: '🎉 ¡Reto completado!',
  propose: '✨ Proponer', clearWeekBtn: '🗑',
  thisWeek: 'Esta semana', nextWeek: 'Próx. semana', week3: 'Semana 3',
  fish: 'Pescado', meat: 'Carne', veggie: 'Vegetal',
  holdToRemove: 'mantener para quitar',
  clearWeek: 'Limpiar semana', clearWeekConfirm: '¿Eliminar todas las comidas de esta semana?',
  tapToAdd: (meal: string) => `Añadir ${meal.toLowerCase()}`,
  selectMeal: 'Toca para seleccionar tu comida',
  allergenContains: 'Contiene',
  debugBanner: '🧪 DEBUG — Todos los días desbloqueados',
  breakfast: 'Desayuno', lunch: 'Almuerzo', dinner: 'Cena',
  mealHistory: 'Historial', nutritionSub: 'Tu nutrición a lo largo del tiempo',
  daysPlanned: 'Días planificados', weekStreak: 'Semanas seguidas', consecutive: 'consecutivas',
  proteinDist: 'Distribución de proteínas', weekByWeek: 'Semana a semana',
  noHistory: 'Aún sin historial — ¡empieza a planificar!',
  noWeeks: 'Las semanas pasadas aparecerán aquí',
  schedule: 'Agenda', addAppt: '+ Añadir', newAppt: 'Nueva cita',
  upcoming: 'Próximas', past: 'Pasadas',
  noAppts: 'No hay citas aún', tapToSchedule: 'Pulsa "+ Añadir" para programar tu próxima visita',
  holdToDelete: 'Mantén una cita para eliminarla',
  dateLabel: 'Fecha', timeLabel: 'Hora', titleLabel: 'Título', typeLabel: 'Tipo',
  notesLabel: 'Notas (opcional)', titlePlaceholder: 'ej. Consulta médica',
  notesPlaceholder: 'Información adicional...',
  addApptBtn: 'Añadir cita', cancel: 'Cancelar', titleRequired: 'Se requiere título',
  deleteApptConfirm: '¿Eliminar esta cita?',
  profileTitle: 'Perfil',
  quickContacts: 'Contactos rápidos', quickContactsSub: 'Tus contactos principales',
  pickFromContacts: '📋 Elegir de contactos', searchContacts: 'Buscar contactos...', loadingContacts: 'Cargando...', noContactsFound: 'Sin contactos',
  dietary: 'Restricciones alimentarias', dietarySub: 'Los alérgenos seleccionados desactivarán los platos incompatibles',
  notifTitle: '🔔 Notificaciones', notifBody: 'Recordatorio a las 20h si no has planificado comidas para los próximos 3 días.',
  aboutTitle: '🍽 Prince Meal Planner', aboutBody: 'Planifica hasta 3 semanas por adelantado. Completa el reto con pescado, carne y vegetales.',
  languageTitle: 'Idioma', languageSub: 'Selecciona tu idioma preferido',
  saveContact: 'Guardar', editContact: 'Editar contacto',
  nameLabel: 'Nombre', roleLabel: 'Rol', phoneLabel: 'Teléfono',
  namePlaceholder: 'Nombre completo', rolePlaceholder: 'ej. Representante de ventas', phonePlaceholder: '+34 600 000 000',
  noPhoneSet: 'Sin número', noPhoneAlert: 'Edita este contacto para añadir un número.',
  debugMode: 'Modo desarrollador', debugSub: 'Desbloquea días y activa herramientas de prueba',
  runNotif: '🔔 Enviar notificación de prueba',
  am: 'AM', pm: 'PM',
};

export const TRANSLATIONS: Record<Language, typeof en> = { en, fr, es };

export type T = typeof en;

export const LANG_LABELS: Record<Language, string> = {
  en: '🇬🇧 English',
  fr: '🇫🇷 Français',
  es: '🇪🇸 Español',
};

// Returns localized time string from HH:MM
export function formatTime(time: string, lang: Language): string {
  const [h, m] = time.split(':').map(Number);
  if (lang === 'en') {
    const ampm = h < 12 ? 'AM' : 'PM';
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
  }
  return time; // 24h for fr/es
}

// 48 half-hour slots midnight → 11:30 PM
export const TIME_SLOTS = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2);
  const m = i % 2 === 0 ? '00' : '30';
  return `${String(h).padStart(2, '0')}:${m}`;
});
