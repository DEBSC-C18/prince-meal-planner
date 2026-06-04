import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, Dispatch, ReactNode, useContext, useEffect, useReducer, useRef } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from './supabase';
import { Language } from './i18n';
import { Allergen, AppState, Appointment, Contact, MealPlan, MealSlot, MenuItem } from './types';

const DEFAULT_CONTACTS: Contact[] = [
  { name: 'Sales Rep',  role: 'Sales Representative', phone: '' },
  { name: 'Contact 1', role: 'Primary Contact',       phone: '' },
  { name: 'Contact 2', role: 'Secondary Contact',     phone: '' },
];

const INITIAL: AppState = {
  mealPlan:     {},
  appointments: [],
  allergies:    [],
  contacts:     DEFAULT_CONTACTS,
  language:     'en',
  debugMode:    false,
  loaded:       false,
};

type Action =
  | { type: 'LOAD'; state: Omit<AppState, 'loaded'> }
  | { type: 'SYNC'; partial: Partial<Pick<AppState, 'mealPlan' | 'appointments' | 'allergies' | 'contacts' | 'language'>> }
  | { type: 'SET_MEAL'; dateKey: string; slot: MealSlot; item: MenuItem }
  | { type: 'CLEAR_SLOT'; dateKey: string; slot: MealSlot }
  | { type: 'CLEAR_WEEK'; dateKeys: string[] }
  | { type: 'MERGE_PLAN'; plan: MealPlan }
  | { type: 'ADD_APPOINTMENT'; appt: Appointment }
  | { type: 'DELETE_APPOINTMENT'; id: string }
  | { type: 'SET_ALLERGIES'; allergies: Allergen[] }
  | { type: 'SET_CONTACT'; index: number; contact: Contact }
  | { type: 'SET_LANGUAGE'; language: Language }
  | { type: 'SET_DEBUG'; debugMode: boolean };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOAD':
      return { ...action.state, loaded: true };

    case 'SYNC':
      return { ...state, ...action.partial };

    case 'SET_MEAL': {
      const day = state.mealPlan[action.dateKey] ?? {};
      return { ...state, mealPlan: { ...state.mealPlan, [action.dateKey]: { ...day, [action.slot]: action.item } } };
    }

    case 'CLEAR_SLOT': {
      const day = { ...state.mealPlan[action.dateKey] };
      delete day[action.slot];
      return { ...state, mealPlan: { ...state.mealPlan, [action.dateKey]: day } };
    }

    case 'CLEAR_WEEK': {
      const plan = { ...state.mealPlan };
      action.dateKeys.forEach(k => { plan[k] = {}; });
      return { ...state, mealPlan: plan };
    }

    case 'MERGE_PLAN':
      return { ...state, mealPlan: { ...state.mealPlan, ...action.plan } };

    case 'ADD_APPOINTMENT':
      return {
        ...state,
        appointments: [...state.appointments, action.appt].sort((a, b) =>
          `${a.dateKey}${a.time}`.localeCompare(`${b.dateKey}${b.time}`)),
      };

    case 'DELETE_APPOINTMENT':
      return { ...state, appointments: state.appointments.filter(a => a.id !== action.id) };

    case 'SET_ALLERGIES':
      return { ...state, allergies: action.allergies };

    case 'SET_CONTACT': {
      const contacts = [...state.contacts];
      contacts[action.index] = action.contact;
      return { ...state, contacts };
    }

    case 'SET_LANGUAGE':
      return { ...state, language: action.language };

    case 'SET_DEBUG':
      return { ...state, debugMode: action.debugMode };

    default:
      return state;
  }
}

const Ctx = createContext<{ state: AppState; dispatch: Dispatch<Action> } | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const prevUserIdRef   = useRef<string | undefined>(undefined);
  const supabaseSynced  = useRef(false);

  // Phase 1 — load from AsyncStorage immediately for instant UI
  useEffect(() => {
    (async () => {
      try {
        const [mealPlan, appointments, allergies, contacts, language] = await Promise.all([
          AsyncStorage.getItem('mealPlan'),
          AsyncStorage.getItem('appointments'),
          AsyncStorage.getItem('allergies'),
          AsyncStorage.getItem('contacts'),
          AsyncStorage.getItem('language'),
        ]);
        dispatch({
          type: 'LOAD',
          state: {
            mealPlan:     mealPlan     ? JSON.parse(mealPlan)     : {},
            appointments: appointments ? JSON.parse(appointments) : [],
            allergies:    allergies    ? JSON.parse(allergies)    : [],
            contacts:     contacts     ? JSON.parse(contacts)     : DEFAULT_CONTACTS,
            language:     (language as Language) ?? 'en',
            debugMode:    false,
          },
        });
      } catch { dispatch({ type: 'LOAD', state: { ...INITIAL } }); }
    })();
  }, []);

  // Phase 2 — sync from Supabase when user logs in/out
  useEffect(() => {
    if (!state.loaded) return;
    const prevId = prevUserIdRef.current;
    prevUserIdRef.current = user?.id;
    supabaseSynced.current = false;

    if (!user) {
      if (prevId !== undefined) {
        dispatch({ type: 'SYNC', partial: { mealPlan: {}, appointments: [] } });
      }
      return;
    }

    (async () => {
      const [profileRes, mealsRes, apptsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('meal_plans').select('*').eq('user_id', user.id),
        supabase.from('appointments').select('*').eq('user_id', user.id),
      ]);

      const partial: Partial<Pick<AppState, 'mealPlan' | 'appointments' | 'allergies' | 'contacts' | 'language'>> = {};

      if (mealsRes.data) {
        const mealPlan: MealPlan = {};
        for (const row of mealsRes.data) {
          if (!mealPlan[row.date_key]) mealPlan[row.date_key] = {};
          (mealPlan[row.date_key] as any)[row.slot as MealSlot] = row.menu_item_data as MenuItem;
        }
        partial.mealPlan = mealPlan;
      }

      if (apptsRes.data) {
        partial.appointments = (apptsRes.data as any[])
          .map(r => ({ id: r.id, dateKey: r.date_key, time: r.time, title: r.title, type: r.type, notes: r.notes }) as Appointment)
          .sort((a, b) => `${a.dateKey}${a.time}`.localeCompare(`${b.dateKey}${b.time}`));
      }

      if (profileRes.data) {
        partial.allergies = profileRes.data.allergies as Allergen[];
        partial.contacts  = profileRes.data.contacts  as Contact[];
        partial.language  = profileRes.data.language  as Language;
      }

      dispatch({ type: 'SYNC', partial });
      supabaseSynced.current = true;
    })();
  }, [user?.id, state.loaded]);

  // Write-through to AsyncStorage on every state change
  useEffect(() => {
    if (!state.loaded) return;
    AsyncStorage.multiSet([
      ['mealPlan',     JSON.stringify(state.mealPlan)],
      ['appointments', JSON.stringify(state.appointments)],
      ['allergies',    JSON.stringify(state.allergies)],
      ['contacts',     JSON.stringify(state.contacts)],
      ['language',     state.language],
    ]);
  }, [state]);

  // Sync profile changes (language, allergies, contacts) to Supabase
  useEffect(() => {
    if (!state.loaded || !user || !supabaseSynced.current) return;
    supabase.from('profiles').upsert({
      id:         user.id,
      language:   state.language,
      allergies:  state.allergies,
      contacts:   state.contacts,
      updated_at: new Date().toISOString(),
    }).then();
  }, [state.language, state.allergies, state.contacts]);

  // Supabase-aware dispatch — local update is synchronous; DB write is fire-and-forget
  function syncDispatch(action: Action) {
    dispatch(action);
    if (!user) return;

    switch (action.type) {
      case 'SET_MEAL':
        supabase.from('meal_plans').upsert({
          user_id:        user.id,
          date_key:       action.dateKey,
          slot:           action.slot,
          menu_item_data: action.item,
          updated_at:     new Date().toISOString(),
        }, { onConflict: 'user_id,date_key,slot' }).then();
        break;

      case 'CLEAR_SLOT':
        supabase.from('meal_plans').delete()
          .eq('user_id', user.id)
          .eq('date_key', action.dateKey)
          .eq('slot', action.slot).then();
        break;

      case 'CLEAR_WEEK':
        supabase.from('meal_plans').delete()
          .eq('user_id', user.id)
          .in('date_key', action.dateKeys).then();
        break;

      case 'MERGE_PLAN': {
        const rows = Object.entries(action.plan).flatMap(([dateKey, day]) =>
          Object.entries(day).map(([slot, item]) => ({
            user_id:        user.id,
            date_key:       dateKey,
            slot,
            menu_item_data: item,
            updated_at:     new Date().toISOString(),
          }))
        );
        if (rows.length > 0) {
          supabase.from('meal_plans').upsert(rows, { onConflict: 'user_id,date_key,slot' }).then();
        }
        break;
      }

      case 'ADD_APPOINTMENT':
        supabase.from('appointments').upsert({
          id:         action.appt.id,
          user_id:    user.id,
          date_key:   action.appt.dateKey,
          time:       action.appt.time,
          title:      action.appt.title,
          type:       action.appt.type,
          notes:      action.appt.notes,
          updated_at: new Date().toISOString(),
        }).then();
        break;

      case 'DELETE_APPOINTMENT':
        supabase.from('appointments').delete()
          .eq('id', action.id)
          .eq('user_id', user.id).then();
        break;
    }
  }

  return <Ctx.Provider value={{ state, dispatch: syncDispatch }}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
