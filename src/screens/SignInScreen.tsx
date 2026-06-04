import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../AuthContext';
import { C, R } from '../theme';

export function SignInScreen({ onSignUp }: { onSignUp: () => void }) {
  const { signIn } = useAuth();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  async function handleSignIn() {
    if (!email.trim() || !password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    setError(null);
    const err = await signIn(email.trim().toLowerCase(), password);
    setLoading(false);
    if (err) setError(err);
  }

  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={s.kav} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          <View style={s.hero}>
            <Text style={s.logo}>🍽</Text>
            <Text style={s.title}>Prince Meal Planner</Text>
            <Text style={s.subtitle}>Sign in to sync your meals across devices</Text>
          </View>

          {error && (
            <View style={s.errorBox}>
              <Text style={s.errorTxt}>{error}</Text>
            </View>
          )}

          <Text style={s.label}>EMAIL</Text>
          <TextInput
            style={s.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={C.dim}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={s.label}>PASSWORD</Text>
          <TextInput
            style={s.input}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor={C.dim}
            secureTextEntry
            onSubmitEditing={handleSignIn}
            returnKeyType="done"
          />

          <TouchableOpacity style={[s.btn, loading && s.btnDisabled]} onPress={handleSignIn} disabled={loading} activeOpacity={0.8}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={s.btnTxt}>Sign In</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity style={s.switchRow} onPress={onSignUp}>
            <Text style={s.switchTxt}>Don't have an account? <Text style={s.switchLink}>Sign Up</Text></Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: C.bg },
  kav:     { flex: 1 },
  content: { flexGrow: 1, padding: 24, justifyContent: 'center', gap: 12 },

  hero:     { alignItems: 'center', gap: 8, marginBottom: 16 },
  logo:     { fontSize: 52 },
  title:    { color: C.text, fontSize: 22, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: C.sub, fontSize: 14, textAlign: 'center' },

  errorBox: { backgroundColor: '#3D1209', borderRadius: R.md, borderWidth: 1, borderColor: C.brand, padding: 12 },
  errorTxt: { color: C.brand, fontSize: 13 },

  label: { color: C.sub, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  input: { backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.border, paddingHorizontal: 14, paddingVertical: 13, color: C.text, fontSize: 15 },

  btn:         { backgroundColor: C.brand, borderRadius: R.lg, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  btnDisabled: { opacity: 0.5 },
  btnTxt:      { color: '#fff', fontSize: 16, fontWeight: '800' },

  switchRow: { alignItems: 'center', marginTop: 8, paddingVertical: 8 },
  switchTxt:  { color: C.sub, fontSize: 14 },
  switchLink: { color: C.brand, fontWeight: '700' },
});
