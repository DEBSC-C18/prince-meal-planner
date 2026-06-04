import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, Dispatch, ReactNode, useContext, useEffect, useReducer } from 'react';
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
  const [state, dispatch] = useReducer(reducer, INITIAL);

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

  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
