import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context';
import { TRANSLATIONS } from '../i18n';
import { C, R, shadow } from '../theme';
import { MenuItem, Protein } from '../types';
import { dateKey, dominantProtein, getWeekDays, isPast, proteinColor, weekLabel } from '../utils';

const PROTEIN_LABEL: Record<Protein, string> = { fish: 'Fish', meat: 'Meat', veggie: 'Veggie', other: 'Other' };

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <View style={sc.card}>
      <Text style={sc.value}>{value}</Text>
      <Text style={sc.label}>{label}</Text>
      {sub && <Text style={sc.sub}>{sub}</Text>}
    </View>
  );
}
const sc = StyleSheet.create({
  card:  { flex: 1, backgroundColor: C.surface, borderRadius: R.lg, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  value: { color: C.brand, fontSize: 28, fontWeight: '900' },
  label: { color: C.text, fontSize: 12, fontWeight: '700', marginTop: 2, textAlign: 'center' },
  sub:   { color: C.sub, fontSize: 11, marginTop: 1 },
});

function WeekRow({ weekOffset, mealPlan }: { weekOffset: number; mealPlan: Record<string, any> }) {
  const days = getWeekDays(-weekOffset);
  const cells = days.map(d => {
    const plan = mealPlan[dateKey(d)];
    const items = plan ? ([plan.breakfast, plan.lunch, plan.dinner].filter(Boolean) as MenuItem[]) : [];
    return items.length === 0 ? ('empty' as const) : dominantProtein(plan!);
  });
  const planned = cells.filter(c => c !== 'empty').length;
  const colorOf = (p: string) => p === 'empty' ? C.border : proteinColor(p as Protein);

  return (
    <View style={wr.row}>
      <Text style={wr.label}>{weekLabel(days)}</Text>
      <View style={wr.bar}>
        {cells.map((p, i) => <View key={i} style={[wr.cell, { backgroundColor: colorOf(p) }]} />)}
      </View>
      <Text style={wr.count}>{planned}/7</Text>
    </View>
  );
}
const wr = StyleSheet.create({
  row:   { backgroundColor: C.surface, borderRadius: R.lg, padding: 12, gap: 8, borderWidth: 1, borderColor: C.border, ...shadow },
  label: { color: C.sub, fontSize: 12, fontWeight: '700' },
  bar:   { flexDirection: 'row', gap: 3 },
  cell:  { flex: 1, height: 26, borderRadius: 5 },
  count: { color: C.brand, fontWeight: '800', fontSize: 12, textAlign: 'right' },
});

export function TrackerScreen() {
  const { state } = useApp();
  const t = TRANSLATIONS[state.language ?? 'en'];
  const { mealPlan } = state;

  const pastWeekOffsets = Array.from({ length: 8 }, (_, i) => i + 1).filter(offset =>
    getWeekDays(-offset).some(d => isPast(d))
  );

  let totalDays = 0, fishDays = 0, meatDays = 0, veggieDays = 0, streak = 0;
  let inStreak = true;

  for (let offset = 1; offset <= 52; offset++) {
    const days = getWeekDays(-offset);
    const pastDays = days.filter(d => isPast(d));
    if (pastDays.length === 0) break;
    const planned = pastDays.filter(d => {
      const p = mealPlan[dateKey(d)];
      return p?.breakfast || p?.lunch || p?.dinner;
    });
    if (inStreak && planned.length === pastDays.length) streak++;
    else inStreak = false;
    planned.forEach(d => {
      const p = mealPlan[dateKey(d)];
      if (!p) return;
      const items = [p.breakfast, p.lunch, p.dinner].filter(Boolean) as MenuItem[];
      totalDays++;
      if (items.some(i => i.protein === 'fish'))   fishDays++;
      if (items.some(i => i.protein === 'meat'))   meatDays++;
      if (items.some(i => i.protein === 'veggie')) veggieDays++;
    });
  }

  const proteins: { protein: Protein; count: number }[] = [
    { protein: 'fish', count: fishDays },
    { protein: 'meat', count: meatDays },
    { protein: 'veggie', count: veggieDays },
  ];

  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.heading}>{t.mealHistory}</Text>
        <Text style={s.sub}>{t.nutritionSub}</Text>

        <View style={s.statsRow}>
          <StatCard label={t.daysPlanned} value={String(totalDays)} />
          <StatCard label={t.weekStreak} value={String(streak)} sub={t.consecutive} />
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>{t.proteinDist}</Text>
          {totalDays === 0 ? (
            <Text style={s.empty}>{t.noHistory}</Text>
          ) : (
            proteins.map(({ protein, count }) => {
              const pct = totalDays > 0 ? count / totalDays : 0;
              return (
                <View key={protein} style={s.barRow}>
                  <Text style={s.barLabel}>{PROTEIN_LABEL[protein]}</Text>
                  <View style={s.barTrack}>
                    <View style={[s.barFill, { width: `${pct * 100}%` as any, backgroundColor: proteinColor(protein) }]} />
                  </View>
                  <Text style={s.barCount}>{count}d</Text>
                </View>
              );
            })
          )}
        </View>

        {/* Legend */}
        <View style={s.legend}>
          {(['fish', 'meat', 'veggie', 'other'] as Protein[]).map(p => (
            <View key={p} style={s.legendItem}>
              <View style={[s.legendDot, { backgroundColor: proteinColor(p) }]} />
              <Text style={s.legendLabel}>{PROTEIN_LABEL[p]}</Text>
            </View>
          ))}
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>{t.weekByWeek}</Text>
          {pastWeekOffsets.length === 0
            ? <Text style={s.empty}>{t.noWeeks}</Text>
            : pastWeekOffsets.map(offset => <WeekRow key={offset} weekOffset={offset} mealPlan={mealPlan} />)
          }
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  heading: { color: C.text, fontSize: 24, fontWeight: '800' },
  sub:     { color: C.sub, fontSize: 13, marginTop: -8 },
  statsRow: { flexDirection: 'row', gap: 10 },
  section:     { gap: 10 },
  sectionTitle: { color: C.sub, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  empty:   { color: C.dim, fontSize: 14, fontStyle: 'italic', textAlign: 'center', padding: 20 },
  barRow:  { flexDirection: 'row', alignItems: 'center', gap: 10 },
  barLabel: { color: C.text, fontSize: 13, fontWeight: '600', width: 48 },
  barTrack: { flex: 1, height: 10, backgroundColor: C.border, borderRadius: R.full, overflow: 'hidden' },
  barFill:  { height: '100%', borderRadius: R.full },
  barCount: { color: C.sub, fontSize: 12, width: 28, textAlign: 'right' },
  legend:      { flexDirection: 'row', gap: 14, flexWrap: 'wrap' },
  legendItem:  { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot:   { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { color: C.sub, fontSize: 12 },
});
