import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { APPT_ICONS } from '../data';
import { useApp } from '../context';
import { formatTime, TIME_SLOTS, TRANSLATIONS } from '../i18n';
import { C, R, shadow } from '../theme';
import { Appointment, AppointmentType } from '../types';

const TYPES: AppointmentType[] = ['medical', 'massage', 'support', 'other'];
const TYPE_LABEL: Record<AppointmentType, string> = { medical: 'Medical', massage: 'Massage', support: 'Support', other: 'Other' };

function typeColor(type: AppointmentType): string {
  return { medical: '#EF5350', massage: '#AB47BC', support: '#42A5F5', other: '#FFA726' }[type];
}

function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

function next30Days(): string[] {
  return Array.from({ length: 30 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
}

function formatDate(dk: string): string {
  return new Date(dk + 'T00:00:00').toLocaleDateString('en', { weekday: 'short', day: 'numeric', month: 'short' });
}

function isUpcoming(dk: string): boolean {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return new Date(dk + 'T00:00:00') >= today;
}

// ── Time picker modal ──────────────────────────────────────────────────────────

function TimePickerModal({ visible, selected, onSelect, onClose, lang, t }: {
  visible: boolean; selected: string; onSelect: (t: string) => void; onClose: () => void; lang: string; t: any;
}) {
  const selIdx = Math.max(0, TIME_SLOTS.indexOf(selected));
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="formSheet" onRequestClose={onClose}>
      <SafeAreaView style={tp.safe}>
        <View style={tp.header}>
          <Text style={tp.title}>{t.timeLabel}</Text>
          <TouchableOpacity onPress={onClose}><Text style={tp.done}>Done</Text></TouchableOpacity>
        </View>
        <FlatList
          data={TIME_SLOTS}
          keyExtractor={item => item}
          initialScrollIndex={selIdx}
          getItemLayout={(_, index) => ({ length: 52, offset: 52 * index, index })}
          renderItem={({ item }) => {
            const active = item === selected;
            return (
              <TouchableOpacity
                style={[tp.row, active && tp.rowActive]}
                onPress={() => { onSelect(item); onClose(); }}
              >
                <Text style={[tp.time, active && tp.timeActive]}>
                  {formatTime(item, lang as any)}
                </Text>
                {active && <Text style={tp.check}>✓</Text>}
              </TouchableOpacity>
            );
          }}
        />
      </SafeAreaView>
    </Modal>
  );
}

const tp = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: C.bg },
  header:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderColor: C.border },
  title:      { color: C.text, fontSize: 20, fontWeight: '800' },
  done:       { color: C.brand, fontSize: 16, fontWeight: '700' },
  row:        { paddingHorizontal: 24, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: C.border, flexDirection: 'row', alignItems: 'center' },
  rowActive:  { backgroundColor: C.brandDim },
  time:       { flex: 1, color: C.sub, fontSize: 18, fontWeight: '500' },
  timeActive: { color: C.brand, fontWeight: '800' },
  check:      { color: C.brand, fontSize: 18, fontWeight: '800' },
});

// ── Add appointment modal ──────────────────────────────────────────────────────

function AddModal({ visible, onClose, onAdd, t, lang }: {
  visible: boolean; onClose: () => void; onAdd: (a: Appointment) => void; t: any; lang: string;
}) {
  const dates = next30Days();
  const [selectedDate, setSelectedDate] = useState(dates[0]);
  const [time, setTime]     = useState('09:00');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [title, setTitle]   = useState('');
  const [type, setType]     = useState<AppointmentType>('medical');
  const [notes, setNotes]   = useState('');

  function handleAdd() {
    if (!title.trim()) { Alert.alert(t.titleRequired); return; }
    onAdd({ id: genId(), dateKey: selectedDate, time, title: title.trim(), type, notes: notes.trim() });
    setTitle(''); setNotes(''); setTime('09:00'); setType('medical');
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={am.safe}>
        <View style={am.header}>
          <Text style={am.title}>{t.newAppt}</Text>
          <TouchableOpacity onPress={onClose}><Text style={am.cancel}>{t.cancel}</Text></TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={am.body} keyboardShouldPersistTaps="handled">
          {/* Date strip */}
          <Text style={am.label}>{t.dateLabel}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={am.dateStrip}>
            {dates.map(dk => (
              <TouchableOpacity
                key={dk}
                style={[am.datePill, selectedDate === dk && am.datePillActive]}
                onPress={() => setSelectedDate(dk)}
              >
                <Text style={[am.datePillDay, selectedDate === dk && am.datePillActiveTxt]}>
                  {new Date(dk + 'T00:00:00').toLocaleDateString('en', { weekday: 'short' })}
                </Text>
                <Text style={[am.datePillNum, selectedDate === dk && am.datePillActiveTxt]}>
                  {new Date(dk + 'T00:00:00').getDate()}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Time — tappable, opens list */}
          <Text style={am.label}>{t.timeLabel}</Text>
          <TouchableOpacity style={am.timeBtn} onPress={() => setShowTimePicker(true)}>
            <Text style={am.timeBtnTxt}>{formatTime(time, lang as any)}</Text>
            <Text style={am.timeBtnArrow}>▾</Text>
          </TouchableOpacity>

          {/* Title */}
          <Text style={am.label}>{t.titleLabel}</Text>
          <TextInput style={am.input} value={title} onChangeText={setTitle} placeholder={t.titlePlaceholder} placeholderTextColor={C.dim} />

          {/* Type */}
          <Text style={am.label}>{t.typeLabel}</Text>
          <View style={am.typeRow}>
            {TYPES.map(tp2 => (
              <TouchableOpacity key={tp2} style={[am.typePill, type === tp2 && am.typePillActive]} onPress={() => setType(tp2)}>
                <Text style={am.typeIcon}>{APPT_ICONS[tp2]}</Text>
                <Text style={[am.typeLabel, type === tp2 && am.typeLabelActive]}>{TYPE_LABEL[tp2]}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Notes */}
          <Text style={am.label}>{t.notesLabel}</Text>
          <TextInput
            style={[am.input, { height: 80, textAlignVertical: 'top' }]}
            value={notes} onChangeText={setNotes}
            placeholder={t.notesPlaceholder} placeholderTextColor={C.dim} multiline
          />

          <TouchableOpacity style={am.addBtn} onPress={handleAdd}>
            <Text style={am.addBtnTxt}>{t.addApptBtn}</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>

      <TimePickerModal
        visible={showTimePicker}
        selected={time}
        onSelect={setTime}
        onClose={() => setShowTimePicker(false)}
        lang={lang}
        t={t}
      />
    </Modal>
  );
}

const am = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: C.bg },
  header:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderColor: C.border },
  title:   { color: C.text, fontSize: 20, fontWeight: '800' },
  cancel:  { color: C.sub, fontSize: 15 },
  body:    { padding: 20, gap: 8, paddingBottom: 60 },
  label:   { color: C.sub, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  input:   { backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.border, paddingHorizontal: 14, paddingVertical: 12, color: C.text, fontSize: 15 },

  dateStrip:        { gap: 8, paddingVertical: 4 },
  datePill:         { alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.border },
  datePillActive:   { backgroundColor: C.brand, borderColor: C.brand },
  datePillDay:      { color: C.sub, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  datePillNum:      { color: C.text, fontSize: 18, fontWeight: '800' },
  datePillActiveTxt: { color: '#fff' },

  timeBtn:      { backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.border, paddingHorizontal: 14, paddingVertical: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timeBtnTxt:   { color: C.text, fontSize: 17, fontWeight: '600' },
  timeBtnArrow: { color: C.brand, fontSize: 16 },

  typeRow:        { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typePill:       { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.border },
  typePillActive: { borderColor: C.brand, backgroundColor: C.brandDim },
  typeIcon:       { fontSize: 16 },
  typeLabel:      { color: C.sub, fontSize: 13, fontWeight: '600' },
  typeLabelActive: { color: C.brand },

  addBtn:    { backgroundColor: C.brand, borderRadius: R.lg, paddingVertical: 16, alignItems: 'center', marginTop: 12 },
  addBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '800' },
});

// ── Main screen ────────────────────────────────────────────────────────────────

export function AppointmentsScreen() {
  const { state, dispatch } = useApp();
  const t = TRANSLATIONS[state.language ?? 'en'];
  const [showAdd, setShowAdd] = useState(false);

  const upcoming = state.appointments.filter(a => isUpcoming(a.dateKey));
  const past     = state.appointments.filter(a => !isUpcoming(a.dateKey));

  function handleDelete(id: string) {
    Alert.alert('', t.deleteApptConfirm, [
      { text: t.cancel, style: 'cancel' },
      { text: t.cancel === 'Cancel' ? 'Delete' : '🗑', style: 'destructive', onPress: () => dispatch({ type: 'DELETE_APPOINTMENT', id }) },
    ]);
  }

  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      <View style={s.header}>
        <Text style={s.heading}>{t.schedule}</Text>
        <TouchableOpacity style={s.addBtn} onPress={() => setShowAdd(true)}>
          <Text style={s.addBtnTxt}>{t.addAppt}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.content}>
        {upcoming.length === 0 && past.length === 0 && (
          <View style={s.empty}>
            <Text style={s.emptyEmoji}>📅</Text>
            <Text style={s.emptyTitle}>{t.noAppts}</Text>
            <Text style={s.emptySub}>{t.tapToSchedule}</Text>
          </View>
        )}

        {upcoming.length > 0 && (
          <>
            <Text style={s.sectionTitle}>{t.upcoming}</Text>
            {upcoming.map(appt => (
              <TouchableOpacity key={appt.id} style={s.card} onLongPress={() => handleDelete(appt.id)} activeOpacity={0.85}>
                <View style={[s.typeStrip, { backgroundColor: typeColor(appt.type) }]} />
                <Text style={s.apptIcon}>{APPT_ICONS[appt.type]}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.apptTitle}>{appt.title}</Text>
                  <Text style={s.apptDate}>{formatDate(appt.dateKey)} · {formatTime(appt.time, state.language)}</Text>
                  {!!appt.notes && <Text style={s.apptNotes} numberOfLines={2}>{appt.notes}</Text>}
                </View>
                <View style={[s.typeBadge, { backgroundColor: typeColor(appt.type) + '33' }]}>
                  <Text style={[s.typeBadgeTxt, { color: typeColor(appt.type) }]}>{TYPE_LABEL[appt.type]}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}

        {past.length > 0 && (
          <>
            <Text style={s.sectionTitle}>{t.past}</Text>
            {past.map(appt => (
              <TouchableOpacity key={appt.id} style={[s.card, s.cardPast]} onLongPress={() => handleDelete(appt.id)} activeOpacity={0.85}>
                <View style={[s.typeStrip, { backgroundColor: C.dim }]} />
                <Text style={[s.apptIcon, { opacity: 0.5 }]}>{APPT_ICONS[appt.type]}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[s.apptTitle, { color: C.sub }]}>{appt.title}</Text>
                  <Text style={s.apptDate}>{formatDate(appt.dateKey)} · {formatTime(appt.time, state.language)}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}
        <Text style={s.hint}>{t.holdToDelete}</Text>
      </ScrollView>

      <AddModal visible={showAdd} onClose={() => setShowAdd(false)} onAdd={a => dispatch({ type: 'ADD_APPOINTMENT', appt: a })} t={t} lang={state.language} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: C.bg },
  header:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8 },
  heading: { color: C.text, fontSize: 24, fontWeight: '800' },
  addBtn:  { backgroundColor: C.brand, paddingHorizontal: 16, paddingVertical: 8, borderRadius: R.full },
  addBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 14 },
  content: { padding: 16, gap: 10, paddingBottom: 40 },
  empty:       { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyEmoji:  { fontSize: 52 },
  emptyTitle:  { color: C.text, fontSize: 18, fontWeight: '700' },
  emptySub:    { color: C.sub, fontSize: 14, textAlign: 'center' },
  sectionTitle: { color: C.sub, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  card:        { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.border, overflow: 'hidden', ...shadow },
  cardPast:    { opacity: 0.6 },
  typeStrip:   { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  apptIcon:    { fontSize: 26 },
  apptTitle:   { color: C.text, fontWeight: '700', fontSize: 15 },
  apptDate:    { color: C.sub, fontSize: 13, marginTop: 2 },
  apptNotes:   { color: C.dim, fontSize: 12, marginTop: 3 },
  typeBadge:   { paddingHorizontal: 8, paddingVertical: 4, borderRadius: R.full },
  typeBadgeTxt: { fontSize: 11, fontWeight: '700' },
  hint: { color: C.dim, fontSize: 12, textAlign: 'center', paddingTop: 8 },
});
