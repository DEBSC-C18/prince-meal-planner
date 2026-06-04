import { BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';
import { AuthProvider, useAuth } from './src/AuthContext';
import { AppProvider, useApp } from './src/context';
import { TRANSLATIONS } from './src/i18n';
import { AppointmentsScreen } from './src/screens/AppointmentsScreen';
import { PlannerScreen } from './src/screens/PlannerScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { SignInScreen } from './src/screens/SignInScreen';
import { SignUpScreen } from './src/screens/SignUpScreen';
import { TrackerScreen } from './src/screens/TrackerScreen';
import { C, R } from './src/theme';
import { dateKey } from './src/utils';

enableScreens();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: true,
    shouldShowBanner: true, shouldShowList: true,
  }),
});

// ── Quick-call bar ─────────────────────────────────────────────────────────────

function QuickCallBar() {
  const { state } = useApp();
  const avatarColors = [C.brand, '#29B6F6', '#66BB6A'];

  function call(phone: string, name: string) {
    if (!phone) { Alert.alert('No number', `No phone number set for ${name}.`); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(`tel:${phone}`);
  }

  return (
    <View style={qc.bar}>
      {state.contacts.map((c, i) => (
        <TouchableOpacity key={i} style={qc.btn} onPress={() => call(c.phone, c.name)} activeOpacity={0.75}>
          <View style={[qc.avatar, { backgroundColor: avatarColors[i] }]}>
            <Text style={qc.avatarTxt}>{(c.name || '?').charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={qc.name} numberOfLines={1}>{c.name.split(' ')[0] || '—'}</Text>
          <Text style={qc.icon}>📞</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const qc = StyleSheet.create({
  bar:       { flexDirection: 'row', backgroundColor: C.surface, borderTopWidth: 1, borderColor: C.border, paddingVertical: 8, paddingHorizontal: 10, gap: 8 },
  btn:       { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.surface2, borderRadius: R.md, paddingHorizontal: 10, paddingVertical: 7, borderWidth: 1, borderColor: C.border },
  avatar:    { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { color: '#fff', fontSize: 11, fontWeight: '800' },
  name:      { flex: 1, color: C.text, fontSize: 12, fontWeight: '600' },
  icon:      { fontSize: 13 },
});

// ── Custom tab bar ─────────────────────────────────────────────────────────────

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { state: appState } = useApp();
  const t = TRANSLATIONS[appState.language ?? 'en'];

  const TAB_META: Record<string, { icon: string; label: string }> = {
    Plan:     { icon: '🗓', label: t.tabPlan },
    Track:    { icon: '📊', label: t.tabTrack },
    Schedule: { icon: '📅', label: t.tabSchedule },
    Settings: { icon: '⚙️', label: t.tabProfile },
  };

  const upcomingBadge = appState.appointments.filter(a => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return new Date(a.dateKey + 'T00:00:00') >= today;
  }).length;

  return (
    <View>
      <QuickCallBar />
      <View style={[tb.bar, { paddingBottom: Math.max(insets.bottom, 6) }]}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const meta = TAB_META[route.name] ?? { icon: '●', label: route.name };
          const badge = route.name === 'Schedule' && upcomingBadge > 0 ? upcomingBadge : null;

          return (
            <TouchableOpacity
              key={route.key}
              style={tb.tab}
              onPress={() => { if (!focused) { Haptics.selectionAsync(); navigation.navigate(route.name); } }}
              activeOpacity={0.7}
            >
              <View style={tb.iconWrap}>
                <Text style={[tb.icon, focused && tb.iconActive]}>{meta.icon}</Text>
                {badge != null && (
                  <View style={tb.badge}><Text style={tb.badgeTxt}>{badge}</Text></View>
                )}
              </View>
              <Text style={[tb.label, focused && tb.labelActive]} numberOfLines={1}>{meta.label}</Text>
              {focused && <View style={tb.dot} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const tb = StyleSheet.create({
  bar:         { flexDirection: 'row', backgroundColor: C.bg, borderTopWidth: 1, borderColor: C.border, paddingTop: 8 },
  tab:         { flex: 1, alignItems: 'center', gap: 2 },
  iconWrap:    { position: 'relative' },
  icon:        { fontSize: 22, opacity: 0.35 },
  iconActive:  { opacity: 1 },
  label:       { fontSize: 10, color: C.dim, fontWeight: '600' },
  labelActive: { color: C.text },
  dot:         { width: 4, height: 4, borderRadius: 2, backgroundColor: C.brand },
  badge:       { position: 'absolute', top: -4, right: -8, backgroundColor: C.brand, borderRadius: 8, minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeTxt:    { color: '#fff', fontSize: 9, fontWeight: '800' },
});

// ── Notifications ──────────────────────────────────────────────────────────────

async function scheduleReminderIfNeeded(mealPlan: Record<string, any>) {
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;

    const next3 = [1, 2, 3].map(i => {
      const d = new Date(); d.setDate(d.getDate() + i);
      return dateKey(d);
    });

    const anyMissing = next3.some(k => {
      const p = mealPlan[k];
      return !p || (!p.breakfast && !p.lunch && !p.dinner);
    });

    await Notifications.cancelAllScheduledNotificationsAsync();
    if (anyMissing) {
      await Notifications.scheduleNotificationAsync({
        content: { title: "Don't forget to plan! 🍽", body: "You haven't planned meals for the next 3 days.", sound: true },
        trigger: { hour: 20, minute: 0, repeats: false } as any,
      });
    }
  } catch (_) {}
}

// ── Main navigator ─────────────────────────────────────────────────────────────

const Tab = createBottomTabNavigator();

function AppNavigator() {
  const { state } = useApp();

  useEffect(() => {
    if (state.loaded) scheduleReminderIfNeeded(state.mealPlan);
  }, [state.loaded, state.mealPlan]);

  return (
    <NavigationContainer>
      <Tab.Navigator tabBar={props => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
        <Tab.Screen name="Plan"     component={PlannerScreen} />
        <Tab.Screen name="Track"    component={TrackerScreen} />
        <Tab.Screen name="Schedule" component={AppointmentsScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

// ── Auth-aware root ────────────────────────────────────────────────────────────

function AppRoot() {
  const { session, loading } = useAuth();
  const { state } = useApp();
  const [showSignUp, setShowSignUp] = useState(false);

  if (loading || !state.loaded) {
    return (
      <View style={root.splash}>
        <Text style={root.splashLogo}>🍽</Text>
        <ActivityIndicator color={C.brand} size="large" style={{ marginTop: 24 }} />
      </View>
    );
  }

  if (!session) {
    return showSignUp
      ? <SignUpScreen onSignIn={() => setShowSignUp(false)} />
      : <SignInScreen onSignUp={() => setShowSignUp(true)} />;
  }

  return <AppNavigator />;
}

const root = StyleSheet.create({
  splash:     { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  splashLogo: { fontSize: 64 },
});

// ── Entry point ────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppProvider>
          <StatusBar style="light" backgroundColor={C.bg} translucent={false} />
          <AppRoot />
        </AppProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
