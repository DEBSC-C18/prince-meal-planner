import * as Contacts from 'expo-contacts';
import * as Notifications from 'expo-notifications';
import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ALLERGEN_LIST } from '../data';
import { useApp } from '../context';
import { LANG_LABELS, Language, TRANSLATIONS } from '../i18n';
import { C, R, shadow } from '../theme';
import { Allergen, Contact } from '../types';

// ── Phone contact picker modal ─────────────────────────────────────────────────

type PhoneContact = { id: string; name: string; phone: string };

function ContactPickerModal({ visible, onPick, onClose, t }: {
  visible: boolean; onPick: (c: PhoneContact) => void; onClose: () => void; t: any;
}) {
  const [contacts, setContacts] = useState<PhoneContact[]>([]);
  const [search,   setSearch]   = useState('');
  const [loading,  setLoading]  = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { status } = await Contacts.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Please allow contact access in Settings.');
        onClose(); return;
      }
      const { data } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Name],
        sort:   Contacts.SortTypes.LastName,
      });
      const items: PhoneContact[] = data
        .filter(c => c.name && c.phoneNumbers && c.phoneNumbers.length > 0)
        .map(c => ({ id: c.id ?? c.name!, name: c.name!, phone: c.phoneNumbers![0].number ?? '' }))
        .sort((a, b) => a.name.localeCompare(b.name));
      setContacts(items);
    } catch (e) { Alert.alert('Error', 'Could not load contacts.'); }
    finally     { setLoading(false); }
  }

  // Load on open
  React.useEffect(() => { if (visible) { setSearch(''); load(); } }, [visible]);

  const filtered = search
    ? contacts.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search))
    : contacts;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={cp.safe}>
        <View style={cp.header}>
          <Text style={cp.title}>{t.pickFromContacts}</Text>
          <TouchableOpacity onPress={onClose}><Text style={cp.cancel}>{t.cancel}</Text></TouchableOpacity>
        </View>
        <View style={cp.searchRow}>
          <TextInput
            style={cp.searchInput}
            value={search} onChangeText={setSearch}
            placeholder={t.searchContacts} placeholderTextColor={C.dim}
            autoFocus
          />
        </View>
        {loading ? (
          <View style={cp.center}><ActivityIndicator color={C.brand} size="large" /><Text style={cp.loadingTxt}>{t.loadingContacts}</Text></View>
        ) : filtered.length === 0 ? (
          <View style={cp.center}><Text style={cp.emptyTxt}>{t.noContactsFound}</Text></View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={i => i.id}
            renderItem={({ item }) => (
              <TouchableOpacity style={cp.row} onPress={() => { onPick(item); onClose(); }}>
                <View style={cp.avatar}>
                  <Text style={cp.avatarTxt}>{item.name.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={cp.name}>{item.name}</Text>
                  <Text style={cp.phone}>{item.phone}</Text>
                </View>
              </TouchableOpacity>
            )}
            keyboardShouldPersistTaps="handled"
          />
        )}
      </SafeAreaView>
    </Modal>
  );
}

const cp = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: C.bg },
  header:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderColor: C.border },
  title:      { color: C.text, fontSize: 18, fontWeight: '800' },
  cancel:     { color: C.sub, fontSize: 15 },
  searchRow:  { padding: 12 },
  searchInput: { backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.border, paddingHorizontal: 14, paddingVertical: 10, color: C.text, fontSize: 15 },
  center:     { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  loadingTxt: { color: C.sub, fontSize: 14 },
  emptyTxt:   { color: C.dim, fontSize: 14 },
  row:        { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: C.border },
  avatar:     { width: 38, height: 38, borderRadius: 19, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center' },
  avatarTxt:  { color: '#fff', fontWeight: '800', fontSize: 15 },
  name:       { color: C.text, fontWeight: '600', fontSize: 15 },
  phone:      { color: C.sub, fontSize: 13, marginTop: 1 },
});

// ── Contact editor modal ───────────────────────────────────────────────────────

function ContactModal({ contact, index, visible, onClose, onSave, t }: {
  contact: Contact; index: number; visible: boolean;
  onClose: () => void; onSave: (i: number, c: Contact) => void; t: any;
}) {
  const [name,  setName]  = useState(contact.name);
  const [role,  setRole]  = useState(contact.role);
  const [phone, setPhone] = useState(contact.phone);
  const [showPicker, setShowPicker] = useState(false);

  // Sync when contact prop changes (new contact opened)
  React.useEffect(() => { setName(contact.name); setRole(contact.role); setPhone(contact.phone); }, [contact]);

  function handleSave() {
    if (!name.trim()) { Alert.alert(t.nameLabel + ' required'); return; }
    onSave(index, { name: name.trim(), role: role.trim(), phone: phone.trim() });
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="formSheet" onRequestClose={onClose}>
      <SafeAreaView style={cm.safe}>
        <View style={cm.header}>
          <Text style={cm.title}>{t.editContact}</Text>
          <TouchableOpacity onPress={onClose}><Text style={cm.cancel}>{t.cancel}</Text></TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={cm.body} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={cm.pickBtn} onPress={() => setShowPicker(true)}>
            <Text style={cm.pickBtnTxt}>{t.pickFromContacts}</Text>
          </TouchableOpacity>
          <Text style={cm.label}>{t.nameLabel}</Text>
          <TextInput style={cm.input} value={name} onChangeText={setName} placeholder={t.namePlaceholder} placeholderTextColor={C.dim} />
          <Text style={cm.label}>{t.roleLabel}</Text>
          <TextInput style={cm.input} value={role} onChangeText={setRole} placeholder={t.rolePlaceholder} placeholderTextColor={C.dim} />
          <Text style={cm.label}>{t.phoneLabel}</Text>
          <TextInput style={cm.input} value={phone} onChangeText={setPhone} placeholder={t.phonePlaceholder} placeholderTextColor={C.dim} keyboardType="phone-pad" />
          <TouchableOpacity style={cm.saveBtn} onPress={handleSave}>
            <Text style={cm.saveTxt}>{t.saveContact}</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
      <ContactPickerModal
        visible={showPicker}
        onClose={() => setShowPicker(false)}
        onPick={c => { setName(c.name); setPhone(c.phone); }}
        t={t}
      />
    </Modal>
  );
}

const cm = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: C.bg },
  header:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderColor: C.border },
  title:   { color: C.text, fontSize: 20, fontWeight: '800' },
  cancel:  { color: C.sub, fontSize: 15 },
  body:    { padding: 20, gap: 8, paddingBottom: 60 },
  label:   { color: C.sub, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  input:   { backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.border, paddingHorizontal: 14, paddingVertical: 12, color: C.text, fontSize: 15 },
  pickBtn:    { backgroundColor: C.surface2, borderRadius: R.lg, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  pickBtnTxt: { color: C.brand, fontWeight: '700', fontSize: 14 },
  saveBtn: { backgroundColor: C.brand, borderRadius: R.lg, paddingVertical: 16, alignItems: 'center', marginTop: 16 },
  saveTxt: { color: '#fff', fontSize: 16, fontWeight: '800' },
});

// ── Contact card ───────────────────────────────────────────────────────────────

function ContactCard({ contact, index, onEdit, t }: {
  contact: Contact; index: number; onEdit: (i: number) => void; t: any;
}) {
  const avatarColors = [C.brand, '#29B6F6', '#66BB6A'];

  function call() {
    if (!contact.phone) { Alert.alert('', t.noPhoneAlert); return; }
    Linking.openURL(`tel:${contact.phone}`);
  }

  return (
    <View style={cc.card}>
      <View style={[cc.avatar, { backgroundColor: avatarColors[index] }]}>
        <Text style={cc.avatarTxt}>{(contact.name || '?').charAt(0).toUpperCase()}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={cc.name}>{contact.name}</Text>
        <Text style={cc.role}>{contact.role}</Text>
        <Text style={cc.phone}>{contact.phone || t.noPhoneSet}</Text>
      </View>
      <TouchableOpacity style={cc.callBtn} onPress={call}><Text style={cc.callIcon}>📞</Text></TouchableOpacity>
      <TouchableOpacity style={cc.editBtn} onPress={() => onEdit(index)}><Text style={cc.editTxt}>Edit</Text></TouchableOpacity>
    </View>
  );
}

const cc = StyleSheet.create({
  card:      { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.surface, borderRadius: R.lg, padding: 12, borderWidth: 1, borderColor: C.border, ...shadow },
  avatar:    { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { color: '#fff', fontSize: 18, fontWeight: '800' },
  name:      { color: C.text, fontWeight: '700', fontSize: 14 },
  role:      { color: C.sub, fontSize: 12 },
  phone:     { color: C.brand, fontSize: 12, fontWeight: '600' },
  callBtn:   { backgroundColor: '#1A2E1A', padding: 9, borderRadius: R.full },
  callIcon:  { fontSize: 16 },
  editBtn:   { backgroundColor: C.surface2, paddingHorizontal: 10, paddingVertical: 6, borderRadius: R.full },
  editTxt:   { color: C.sub, fontWeight: '600', fontSize: 12 },
});

// ── Main screen ────────────────────────────────────────────────────────────────

const LANGS: Language[] = ['en', 'fr', 'es'];

export function SettingsScreen() {
  const { state, dispatch } = useApp();
  const { user, signOut } = useAuth();
  const t = TRANSLATIONS[state.language ?? 'en'];
  const [editingContact, setEditingContact] = useState<number | null>(null);

  function toggleAllergen(a: Allergen) {
    const next = state.allergies.includes(a)
      ? state.allergies.filter(x => x !== a)
      : [...state.allergies, a];
    dispatch({ type: 'SET_ALLERGIES', allergies: next });
  }

  async function sendTestNotification() {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Permission required'); return; }
      await Notifications.scheduleNotificationAsync({
        content: { title: "Test 🍽", body: "This is a test notification from Prince Meal Planner.", sound: true },
        trigger: null,
      });
    } catch (e) { Alert.alert('Error', String(e)); }
  }

  const editContactData = editingContact !== null ? state.contacts[editingContact] : null;

  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.heading}>{t.profileTitle}</Text>

        {/* Quick contacts */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>{t.quickContacts}</Text>
          <Text style={s.sectionSub}>{t.quickContactsSub}</Text>
          {state.contacts.map((c, i) => (
            <ContactCard key={i} contact={c} index={i} onEdit={setEditingContact} t={t} />
          ))}
        </View>

        {/* Language */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>{t.languageTitle}</Text>
          <Text style={s.sectionSub}>{t.languageSub}</Text>
          <View style={s.langRow}>
            {LANGS.map(lang => (
              <TouchableOpacity
                key={lang}
                style={[s.langPill, state.language === lang && s.langPillActive]}
                onPress={() => dispatch({ type: 'SET_LANGUAGE', language: lang })}
              >
                <Text style={[s.langTxt, state.language === lang && s.langTxtActive]}>{LANG_LABELS[lang]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Allergies */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>{t.dietary}</Text>
          <Text style={s.sectionSub}>{t.dietarySub}</Text>
          <View style={s.allergenGrid}>
            {ALLERGEN_LIST.map(a => {
              const active = state.allergies.includes(a);
              return (
                <TouchableOpacity key={a} style={[s.allergenChip, active && s.allergenChipActive]} onPress={() => toggleAllergen(a)}>
                  <Text style={[s.allergenTxt, active && s.allergenTxtActive]}>{a}</Text>
                  {active && <Text style={s.allergenCheck}>✓</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Debug mode */}
        <View style={s.section}>
          <View style={s.debugRow}>
            <View style={{ flex: 1 }}>
              <Text style={s.sectionTitle}>{t.debugMode}</Text>
              <Text style={s.sectionSub}>{t.debugSub}</Text>
            </View>
            <Switch
              value={state.debugMode}
              onValueChange={v => dispatch({ type: 'SET_DEBUG', debugMode: v })}
              trackColor={{ false: C.dim, true: C.brand }}
              thumbColor="#fff"
            />
          </View>
          {state.debugMode && (
            <TouchableOpacity style={s.testNotifBtn} onPress={sendTestNotification}>
              <Text style={s.testNotifTxt}>{t.runNotif}</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Account */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Account</Text>
          {user && <Text style={s.sectionSub}>{user.email}</Text>}
          <TouchableOpacity style={s.signOutBtn} onPress={signOut}>
            <Text style={s.signOutTxt}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        {/* Info cards */}
        <View style={s.infoCard}>
          <Text style={s.infoTitle}>{t.notifTitle}</Text>
          <Text style={s.infoBody}>{t.notifBody}</Text>
        </View>
        <View style={s.infoCard}>
          <Text style={s.infoTitle}>{t.aboutTitle}</Text>
          <Text style={s.infoBody}>{t.aboutBody}</Text>
        </View>
      </ScrollView>

      {editContactData != null && (
        <ContactModal
          contact={editContactData}
          index={editingContact!}
          visible={editingContact !== null}
          onClose={() => setEditingContact(null)}
          onSave={(i, c) => dispatch({ type: 'SET_CONTACT', index: i, contact: c })}
          t={t}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, gap: 20, paddingBottom: 40 },
  heading: { color: C.text, fontSize: 24, fontWeight: '800' },

  section:      { gap: 10 },
  sectionTitle: { color: C.sub, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  sectionSub:   { color: C.dim, fontSize: 13, marginTop: -4 },

  langRow:        { flexDirection: 'row', gap: 8 },
  langPill:       { flex: 1, paddingVertical: 12, alignItems: 'center', backgroundColor: C.surface, borderRadius: R.lg, borderWidth: 1, borderColor: C.border },
  langPillActive: { borderColor: C.brand, backgroundColor: C.brandDim },
  langTxt:        { color: C.sub, fontWeight: '700', fontSize: 13 },
  langTxtActive:  { color: C.brand },

  allergenGrid:       { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  allergenChip:       { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: C.surface, borderRadius: R.full, borderWidth: 1, borderColor: C.border },
  allergenChipActive: { borderColor: C.brand, backgroundColor: C.brandDim },
  allergenTxt:        { color: C.sub, fontWeight: '600', fontSize: 14 },
  allergenTxtActive:  { color: C.brand },
  allergenCheck:      { color: C.brand, fontWeight: '800', fontSize: 12 },

  debugRow:     { flexDirection: 'row', alignItems: 'center', gap: 12 },
  testNotifBtn: { backgroundColor: '#2A1A00', borderRadius: R.lg, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: C.gold },
  testNotifTxt: { color: C.gold, fontWeight: '700', fontSize: 14 },

  signOutBtn: { backgroundColor: C.surface2, borderRadius: R.lg, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: '#5C1A0A' },
  signOutTxt: { color: C.brand, fontWeight: '700', fontSize: 14 },

  infoCard:  { backgroundColor: C.surface, borderRadius: R.lg, padding: 16, gap: 6, borderWidth: 1, borderColor: C.border },
  infoTitle: { color: C.text, fontWeight: '700', fontSize: 15 },
  infoBody:  { color: C.sub, fontSize: 13, lineHeight: 20 },
});
