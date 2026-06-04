import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context';
import { MENU, SLOT_ICONS, SLOT_LABELS } from '../data';
import { TRANSLATIONS } from '../i18n';
import { C, R, shadow } from '../theme';
import { Allergen, MealSlot, MenuItem } from '../types';
import {
  Challenge,
  computeChallenge,
  dateKey,
  getAvailableWeekCount,
  getWeekDays,
  isLocked,
  isPast,
  isToday,
  proposeWeek,
  proteinColor,
  weekLabel,
} from '../utils';

const DAY_NAMES_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_NAMES_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const DAY_NAMES_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

// ── Challenge badge ────────────────────────────────────────────────────────────

function ChallengeBadge({ emoji, label, done, anim }: {
  emoji: string; label: string; done: boolean; anim: Animated.Value;
}) {
  return (
    <Animated.View style={[s.badge, done && s.badgeDone, { transform: [{ scale: anim }] }]}>
      <Text style={s.badgeEmoji}>{emoji}</Text>
      <Text style={[s.badgeLabel, done && s.badgeLabelDone]}>{label}</Text>
      {done && <Text style={s.badgeCheck}>✓</Text>}
    </Animated.View>
  );
}

// ── Slot row ──────────────────────────────────────────────────────────────────

function SlotRow({ slot, item, locked, onPress, onClear, addLabel }: {
  slot: MealSlot; item?: MenuItem; locked: boolean;
  onPress: () => void; onClear: () => void; addLabel: string;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  function handlePress() {
    if (locked) return;
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1.04, useNativeDriver: true, speed: 60, bounciness: 4 }),
      Animated.spring(scaleAnim, { toValue: 1,    useNativeDriver: true, speed: 60, bounciness: 4 }),
    ]).start();
    onPress();
  }

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[s.slotRow, item && s.slotRowFilled, locked && s.slotRowLocked]}
        onPress={handlePress}
        onLongPress={item && !locked ? onClear : undefined}
        activeOpacity={locked ? 1 : 0.75}
        disabled={locked}
      >
        <Text style={s.slotIcon}>{SLOT_ICONS[slot]}</Text>
        {item ? (
          <View style={s.slotInfo}>
            <Text style={s.slotItemEmoji}>{item.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.slotItemName} numberOfLines={1}>{item.name}</Text>
              <Text style={s.slotItemPrice}>${item.price.toFixed(2)}</Text>
            </View>
          </View>
        ) : (
          <Text style={[s.slotEmpty, locked && s.slotEmptyLocked]}>
            {locked ? '—' : addLabel}
          </Text>
        )}
        {!locked && !item && <Text style={s.slotPlus}>+</Text>}
      </TouchableOpacity>
    </Animated.View>
  );
}

// ── Day card ──────────────────────────────────────────────────────────────────

function DayCard({ day, dayNames, plan, locked, debugMode, onSlotPress, onSlotClear, t }: {
  day: Date; dayNames: string[]; dayIdx: number;
  plan: { breakfast?: MenuItem; lunch?: MenuItem; dinner?: MenuItem };
  locked: boolean; debugMode: boolean;
  onSlotPress: (slot: MealSlot) => void;
  onSlotClear: (slot: MealSlot) => void;
  t: any;
}) {
  const today = isToday(day);
  const past  = isPast(day);
  const idx   = (day.getDay() + 6) % 7; // Mon=0 … Sun=6

  return (
    <View style={[s.dayCard, locked && !debugMode && s.dayCardLocked, today && s.dayCardToday]}>
      <View style={[s.dayBadge, today && s.dayBadgeToday]}>
        <Text style={[s.dayShort, today && s.dayShortToday]}>{dayNames[idx]}</Text>
        <Text style={[s.dayNum, today && s.dayNumToday]}>{day.getDate()}</Text>
        {today && <Text style={s.todayLabel}>Today</Text>}
        {locked && !today && !debugMode && <Text style={s.lockIcon}>🔒</Text>}
        {locked && debugMode && <Text style={s.debugIcon}>🧪</Text>}
      </View>
      <View style={{ flex: 1, gap: 5 }}>
        {(['breakfast', 'lunch', 'dinner'] as MealSlot[]).map(slot => (
          <SlotRow
            key={slot}
            slot={slot}
            item={plan[slot]}
            locked={locked && !debugMode}
            onPress={() => onSlotPress(slot)}
            onClear={() => onSlotClear(slot)}
            addLabel={t.tapToAdd(t[slot])}
          />
        ))}
      </View>
    </View>
  );
}

// ── Meal picker modal ──────────────────────────────────────────────────────────

function MealPickerModal({ visible, slot, allergies, onSelect, onClose, t }: {
  visible: boolean; slot: MealSlot; allergies: Allergen[];
  onSelect: (item: MenuItem) => void; onClose: () => void; t: any;
}) {
  const items = MENU.filter(i => i.slot === slot);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={s.modal}>
        <View style={s.modalHeader}>
          <View>
            <Text style={s.modalTitle}>{SLOT_ICONS[slot]} {t[slot]}</Text>
            <Text style={s.modalSub}>{t.selectMeal}</Text>
          </View>
          <TouchableOpacity style={s.modalCloseBtn} onPress={onClose}>
            <Text style={s.modalCloseTxt}>{t.cancel}</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={items}
          keyExtractor={i => i.id}
          contentContainerStyle={{ padding: 14, gap: 10, paddingBottom: 40 }}
          renderItem={({ item }) => {
            const blocked = item.allergens.some(a => allergies.includes(a));
            return (
              <TouchableOpacity
                style={[s.menuCard, blocked && s.menuCardBlocked]}
                onPress={() => !blocked && onSelect(item)}
                disabled={blocked}
                activeOpacity={blocked ? 1 : 0.75}
              >
                <Text style={[s.menuEmoji, blocked && { opacity: 0.3 }]}>{item.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[s.menuName, blocked && s.menuNameBlocked]}>{item.name}</Text>
                  <Text style={s.menuDesc}>{item.description}</Text>
                  {blocked && (
                    <Text style={s.allergenWarn}>
                      ⚠ {t.allergenContains}: {item.allergens.filter((a: Allergen) => allergies.includes(a)).join(', ')}
                    </Text>
                  )}
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Text style={[s.menuPrice, blocked && { opacity: 0.3 }]}>${item.price.toFixed(2)}</Text>
                  <View style={[s.proteinDot, { backgroundColor: proteinColor(item.protein) }]} />
                </View>
              </TouchableOpacity>
            );
          }}
        />
      </SafeAreaView>
    </Modal>
  );
}

// ── Main screen ────────────────────────────────────────────────────────────────

export function PlannerScreen() {
  const { state, dispatch } = useApp();
  const t = TRANSLATIONS[state.language ?? 'en'];
  const [weekIndex, setWeekIndex] = useState(0);
  const [picker, setPicker] = useState<{ day: Date; slot: MealSlot } | null>(null);

  const weekCount  = getAvailableWeekCount();
  const currentDays = getWeekDays(weekIndex);
  const challenge  = computeChallenge(currentDays, state.mealPlan);

  const dayNames = state.language === 'fr' ? DAY_NAMES_FR : state.language === 'es' ? DAY_NAMES_ES : DAY_NAMES_EN;

  const fishAnim   = useRef(new Animated.Value(1)).current;
  const meatAnim   = useRef(new Animated.Value(1)).current;
  const veggieAnim = useRef(new Animated.Value(1)).current;
  const prevChallenge = useRef<Challenge>({ fish: false, meat: false, veggie: false });

  useEffect(() => {
    const prev = prevChallenge.current;
    const pulse = (anim: Animated.Value) =>
      Animated.sequence([
        Animated.spring(anim, { toValue: 1.25, useNativeDriver: true, speed: 35 }),
        Animated.spring(anim, { toValue: 1,    useNativeDriver: true, speed: 35 }),
      ]).start();

    if (!prev.fish   && challenge.fish)   { pulse(fishAnim);   Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); }
    if (!prev.meat   && challenge.meat)   { pulse(meatAnim);   Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); }
    if (!prev.veggie && challenge.veggie) { pulse(veggieAnim); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); }
    prevChallenge.current = challenge;
  }, [challenge.fish, challenge.meat, challenge.veggie]);

  function handleSelect(item: MenuItem) {
    if (!picker) return;
    dispatch({ type: 'SET_MEAL', dateKey: dateKey(picker.day), slot: picker.slot, item });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setPicker(null);
  }

  function handlePropose() {
    const plan = proposeWeek(currentDays, state.allergies);
    dispatch({ type: 'MERGE_PLAN', plan });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function handleClearWeek() {
    Alert.alert(t.clearWeek, t.clearWeekConfirm, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.clearWeek, style: 'destructive',
        onPress: () => {
          dispatch({ type: 'CLEAR_WEEK', dateKeys: currentDays.map(d => dateKey(d)) });
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        },
      },
    ]);
  }

  const allDone = challenge.fish && challenge.meat && challenge.veggie;

  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      {/* Debug banner */}
      {state.debugMode && (
        <View style={s.debugBanner}><Text style={s.debugBannerTxt}>{t.debugBanner}</Text></View>
      )}

      {/* Header */}
      <View style={s.header}>
        <Text style={s.headerTitle}>🍽 Prince Meal Planner</Text>
        <View style={s.headerActions}>
          <TouchableOpacity style={s.proposeBtn} onPress={handlePropose}>
            <Text style={s.proposeTxt}>{t.propose}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.clearBtn} onPress={handleClearWeek}>
            <Text style={s.clearTxt}>{t.clearWeekBtn}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Challenge */}
      <View style={[s.challengeRow, allDone && s.challengeRowDone]}>
        <Text style={s.challengeTitle}>{allDone ? t.challengeComplete : t.weeklyChallenge}</Text>
        <View style={s.badges}>
          <ChallengeBadge emoji="🐟" label={t.fish}  done={challenge.fish}   anim={fishAnim} />
          <ChallengeBadge emoji="🥩" label={t.meat}  done={challenge.meat}   anim={meatAnim} />
          <ChallengeBadge emoji="🌿" label={t.veggie} done={challenge.veggie} anim={veggieAnim} />
        </View>
      </View>

      {/* Week tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.weekTabs}>
        {Array.from({ length: weekCount }, (_, i) => {
          const days = getWeekDays(i);
          const active = weekIndex === i;
          const label = i === 0 ? t.thisWeek : i === 1 ? t.nextWeek : t.week3;
          return (
            <TouchableOpacity
              key={i}
              style={[s.weekTab, active && s.weekTabActive]}
              onPress={() => setWeekIndex(i)}
            >
              <Text style={[s.weekTabLabel, active && s.weekTabLabelActive]} numberOfLines={1}>{label}</Text>
              <Text style={[s.weekTabRange, active && s.weekTabRangeActive]} numberOfLines={1}>{weekLabel(days)}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Day cards */}
      <ScrollView contentContainerStyle={s.dayList} showsVerticalScrollIndicator={false}>
        {currentDays.map((day, idx) => (
          <DayCard
            key={dateKey(day)}
            day={day}
            dayNames={dayNames}
            dayIdx={idx}
            plan={state.mealPlan[dateKey(day)] ?? {}}
            locked={isLocked(day)}
            debugMode={state.debugMode}
            onSlotPress={slot => setPicker({ day, slot })}
            onSlotClear={slot => {
              dispatch({ type: 'CLEAR_SLOT', dateKey: dateKey(day), slot });
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            t={t}
          />
        ))}
        <View style={{ height: 16 }} />
      </ScrollView>

      <MealPickerModal
        visible={picker !== null}
        slot={picker?.slot ?? 'breakfast'}
        allergies={state.allergies}
        onSelect={handleSelect}
        onClose={() => setPicker(null)}
        t={t}
      />
    </SafeAreaView>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },

  debugBanner:    { backgroundColor: '#2A1A00', paddingVertical: 6, paddingHorizontal: 16, borderBottomWidth: 1, borderColor: '#FFB300' },
  debugBannerTxt: { color: '#FFB300', fontSize: 12, fontWeight: '700', textAlign: 'center' },

  header:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 },
  headerTitle:   { fontSize: 18, fontWeight: '800', color: C.text, flex: 1, marginRight: 8 },
  headerActions: { flexDirection: 'row', gap: 6 },
  proposeBtn:    { backgroundColor: C.brand, paddingHorizontal: 12, paddingVertical: 7, borderRadius: R.full },
  proposeTxt:    { color: '#fff', fontWeight: '700', fontSize: 12 },
  clearBtn:      { backgroundColor: C.surface2, paddingHorizontal: 11, paddingVertical: 7, borderRadius: R.full },
  clearTxt:      { fontSize: 15 },

  challengeRow:     { marginHorizontal: 12, marginBottom: 8, backgroundColor: C.surface, borderRadius: R.lg, padding: 12, borderWidth: 1, borderColor: C.border },
  challengeRowDone: { borderColor: C.gold, backgroundColor: '#1A1500' },
  challengeTitle:   { color: C.sub, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  badges:           { flexDirection: 'row', gap: 6 },
  badge:            { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.surface2, borderRadius: R.md, paddingHorizontal: 8, paddingVertical: 6, borderWidth: 1, borderColor: C.border },
  badgeDone:        { backgroundColor: '#0D1F0D', borderColor: C.veggie },
  badgeEmoji:       { fontSize: 14 },
  badgeLabel:       { flex: 1, color: C.sub, fontSize: 11, fontWeight: '600' },
  badgeLabelDone:   { color: C.veggie },
  badgeCheck:       { color: C.veggie, fontWeight: '800', fontSize: 12 },

  weekTabs:           { paddingHorizontal: 12, paddingBottom: 8, gap: 8 },
  weekTab:            { paddingHorizontal: 14, paddingVertical: 10, borderRadius: R.lg, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, minWidth: 120, alignItems: 'center' },
  weekTabActive:      { borderColor: C.brand, backgroundColor: C.brandDim },
  weekTabLabel:       { color: C.sub, fontWeight: '700', fontSize: 13, textAlign: 'center' },
  weekTabLabelActive: { color: C.brand },
  weekTabRange:       { color: C.dim, fontSize: 10, marginTop: 3, textAlign: 'center' },
  weekTabRangeActive: { color: '#a06050' },

  dayList:  { paddingHorizontal: 12, gap: 8 },
  dayCard:  { backgroundColor: C.surface, borderRadius: R.xl, padding: 12, flexDirection: 'row', gap: 10, borderWidth: 1, borderColor: C.border, ...shadow },
  dayCardLocked: { opacity: 0.55 },
  dayCardToday:  { borderColor: C.brand },

  dayBadge:      { width: 48, alignItems: 'center', paddingTop: 4 },
  dayBadgeToday: {},
  dayShort:      { color: C.sub, fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  dayShortToday: { color: C.brand },
  dayNum:        { color: C.text, fontSize: 24, fontWeight: '800', lineHeight: 28 },
  dayNumToday:   { color: C.brand },
  todayLabel:    { color: C.brand, fontSize: 8, fontWeight: '800', textTransform: 'uppercase' },
  lockIcon:      { fontSize: 13, marginTop: 2 },
  debugIcon:     { fontSize: 13, marginTop: 2 },

  slotRow:        { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface2, borderRadius: R.md, paddingHorizontal: 8, paddingVertical: 7, gap: 6, borderWidth: 1, borderColor: C.border },
  slotRowFilled:  { borderColor: C.brand + '55', backgroundColor: C.brandDim },
  slotRowLocked:  { opacity: 0.5 },
  slotIcon:       { fontSize: 13, width: 18, textAlign: 'center' },
  slotInfo:       { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  slotItemEmoji:  { fontSize: 18 },
  slotItemName:   { color: C.text, fontWeight: '600', fontSize: 12 },
  slotItemPrice:  { color: C.brand, fontSize: 11, fontWeight: '700' },
  slotEmpty:      { flex: 1, color: C.dim, fontSize: 12 },
  slotEmptyLocked: { color: C.dim },
  slotPlus:       { color: C.brand, fontSize: 18, fontWeight: '300', lineHeight: 20 },

  modal:        { flex: 1, backgroundColor: C.bg },
  modalHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderColor: C.border },
  modalTitle:   { color: C.text, fontSize: 22, fontWeight: '800' },
  modalSub:     { color: C.sub, fontSize: 13, marginTop: 3 },
  modalCloseBtn: { backgroundColor: C.surface2, paddingHorizontal: 14, paddingVertical: 7, borderRadius: R.full },
  modalCloseTxt: { color: C.sub, fontWeight: '600', fontSize: 13 },

  menuCard:        { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.border },
  menuCardBlocked: { opacity: 0.45, borderColor: C.dim },
  menuEmoji:       { fontSize: 34, width: 42, textAlign: 'center' },
  menuName:        { color: C.text, fontWeight: '700', fontSize: 15 },
  menuNameBlocked: { color: C.sub },
  menuDesc:        { color: C.sub, fontSize: 12, marginTop: 2 },
  allergenWarn:    { color: '#FF8A65', fontSize: 11, marginTop: 3, fontWeight: '600' },
  menuPrice:       { color: C.brand, fontWeight: '800', fontSize: 15 },
  proteinDot:      { width: 8, height: 8, borderRadius: 4 },
});
