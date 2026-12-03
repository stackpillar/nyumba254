/**
 * Create Account Screen — mirrors the website's 3-step registration
 * wizard: role → about you → email & password.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Button, Input, Select, Chip } from '@nyumba254/ui';
import { ACCOUNT_TYPES, signUpWithPassword, parsePhoneNumber, isValidPhone } from '@nyumba254/core';
import { useSession } from '../../lib/session';
import { useToast } from '../../components/Toast';
import { ChevronLeftIcon } from '../../components/icons';

type Role = 'buyer' | 'owner' | 'caretaker' | 'agent' | 'company';

const COMPANY_TYPES = [
  { value: 'agency', label: 'Agency' },
  { value: 'developer', label: 'Developer' },
  { value: 'property_manager', label: 'Property manager' },
];

export default function SignupScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { refreshProfile } = useSession();
  const { showToast } = useToast();

  const [step, setStep] = useState(0);
  const [role, setRole] = useState<Role | ''>('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyType, setCompanyType] = useState('agency');
  const [companyReg, setCompanyReg] = useState('');
  const [agency, setAgency] = useState('');
  const [managed, setManaged] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const needsPhone = role === 'owner' || role === 'caretaker' || role === 'agent' || role === 'company';
  const phoneValid = !needsPhone || isValidPhone(phone);

  const canContinueStep0 = !!role;
  const canContinueStep1 = role === 'company'
    ? companyName.trim().length > 0 && phoneValid
    : firstName.trim().length > 0 && lastName.trim().length > 0 && phoneValid;
  const canSubmit =
    email.trim().length > 0 &&
    password.length >= 8 &&
    password === confirm &&
    consent;

  const submit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const fullName =
        role === 'company' ? companyName.trim() : `${firstName.trim()} ${lastName.trim()}`.trim();
      const normalizedPhone = needsPhone && phone.trim() ? parsePhoneNumber(phone) : null;

      const metadata: Record<string, unknown> = {
        full_name: fullName,
        account_type: role,
      };
      if (normalizedPhone) metadata['phone'] = normalizedPhone;
      if (role === 'company') {
        metadata['company_name'] = companyName.trim();
        metadata['company_type'] = companyType;
        if (companyReg.trim()) metadata['company_registration'] = companyReg.trim();
      }
      if (role === 'agent' && agency.trim()) metadata['agency_name'] = agency.trim();
      if (role === 'caretaker' && managed.trim()) metadata['managed_property'] = managed.trim();

      const { error: signUpError } = await signUpWithPassword(email.trim(), password, metadata);
      if (signUpError) throw signUpError;

      // Mirror the website: upsert the profile row with contact details.
      const { getBrowserClient } = await import('@nyumba254/core');
      const client = getBrowserClient();
      const { data: userData } = await client.auth.getUser();
      if (userData.user) {
        await (client as any)
          .from('profiles')
          .upsert({
            id: userData.user.id,
            phone: normalizedPhone,
            full_name: fullName,
            email: email.trim(),
          });
        await refreshProfile();
      }

      showToast('Account created', 'success');
      router.back();
    } catch (e: any) {
      setError(String(e?.message ?? 'Could not create account'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        {step > 0 ? (
          <TouchableOpacity onPress={() => setStep((s) => s - 1)} style={styles.backButton}>
            <ChevronLeftIcon color={theme.colors.primary} size={22} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeftIcon color={theme.colors.primary} size={22} />
          </TouchableOpacity>
        )}
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          Create account — step {step + 1} of 3
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Progress */}
        <View style={styles.progress}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                { backgroundColor: i <= step ? theme.colors.primary : theme.colors.border },
              ]}
            />
          ))}
        </View>

        {error && (
          <View style={[styles.alert, { borderColor: theme.colors.destructive }]}>
            <Text style={{ color: theme.colors.destructive, fontSize: 13.5 }}>{error}</Text>
          </View>
        )}

        {step === 0 && (
          <>
            <Text style={[styles.title, { color: theme.colors.text }]}>How will you use Nyumba254?</Text>
            <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
              Choose your account type. You can change it later in settings.
            </Text>
            {ACCOUNT_TYPES.map((type) => (
              <TouchableOpacity
                key={type.value}
                style={[
                  styles.roleCard,
                  {
                    borderColor: role === type.value ? theme.colors.primary : theme.colors.border,
                    backgroundColor: role === type.value ? theme.colors.primary + '12' : theme.colors.card,
                  },
                ]}
                onPress={() => setRole(type.value)}
                activeOpacity={0.8}
              >
                <Text style={[styles.roleLabel, { color: theme.colors.text }]}>{type.label}</Text>
                {type.value === 'buyer' && (
                  <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>
                    Looking for a home to rent or buy
                  </Text>
                )}
                {type.value === 'owner' && (
                  <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>
                    Listing your own property
                  </Text>
                )}
                {type.value === 'caretaker' && (
                  <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>
                    Managing a property for someone else
                  </Text>
                )}
                {type.value === 'agent' && (
                  <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>
                    Listing on behalf of clients
                  </Text>
                )}
                {type.value === 'company' && (
                  <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>
                    Agency, developer or property manager
                  </Text>
                )}
              </TouchableOpacity>
            ))}
            <Button
              title="Continue"
              size="lg"
              disabled={!canContinueStep0}
              onPress={() => setStep(1)}
              style={{ marginTop: 16 }}
            />
          </>
        )}

        {step === 1 && (
          <>
            <Text style={[styles.title, { color: theme.colors.text }]}>About you</Text>

            {role === 'company' ? (
              <>
                <Input label="Company name" required value={companyName} onChangeText={setCompanyName} />
                <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Company type</Text>
                <Select options={COMPANY_TYPES} value={companyType} onChange={setCompanyType} />
                <Input
                  label="Company registration number"
                  value={companyReg}
                  onChangeText={setCompanyReg}
                  placeholder="Optional"
                />
              </>
            ) : (
              <>
                <Input label="First name" required value={firstName} onChangeText={setFirstName} />
                <Input label="Last name" required value={lastName} onChangeText={setLastName} />
                {role === 'agent' && (
                  <Input label="Agency name" value={agency} onChangeText={setAgency} placeholder="Optional" />
                )}
                {role === 'caretaker' && (
                  <Input label="Property you manage" value={managed} onChangeText={setManaged} placeholder="Optional" />
                )}
              </>
            )}

            <Input
              label="Phone number"
              required={needsPhone}
              value={phone}
              onChangeText={setPhone}
              placeholder="07XX XXX XXX"
              keyboardType="phone-pad"
              helperText={needsPhone ? 'We use this for listing enquiries.' : 'Optional'}
              error={phone.length > 4 && !phoneValid ? 'Enter a valid Kenyan number (07... or 01...)' : undefined}
            />

            <Button title="Continue" size="lg" onPress={() => setStep(2)} disabled={!canContinueStep1} style={{ marginTop: 16 }} />
          </>
        )}

        {step === 2 && (
          <>
            <Text style={[styles.title, { color: theme.colors.text }]}>Your login</Text>
            <Input
              label="Email address"
              required
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Input
              label="Password"
              required
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              helperText="At least 8 characters."
              error={password.length > 0 && password.length < 8 ? 'Use at least 8 characters' : undefined}
            />
            <Input
              label="Confirm password"
              required
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
              error={confirm.length > 0 && confirm !== password ? 'Passwords do not match' : undefined}
            />

            <TouchableOpacity style={styles.consentRow} onPress={() => setConsent((v) => !v)} activeOpacity={0.7}>
              <View
                style={[
                  styles.checkbox,
                  {
                    borderColor: consent ? theme.colors.primary : theme.colors.border,
                    backgroundColor: consent ? theme.colors.primary : 'transparent',
                  },
                ]}
              >
                {consent && <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>✓</Text>}
              </View>
              <Text style={{ color: theme.colors.text, flex: 1, fontSize: 13.5, lineHeight: 20 }}>
                I have read and agree to the Terms of Service and Privacy Policy.
              </Text>
            </TouchableOpacity>

            <Button
              title={submitting ? 'Creating account...' : 'Create account'}
              size="lg"
              loading={submitting}
              disabled={!canSubmit}
              onPress={submit}
              style={{ marginTop: 16 }}
            />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 16, fontWeight: '600' },
  content: { padding: 20, gap: 14, paddingBottom: 60 },
  progress: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  progressDot: { height: 6, borderRadius: 3, flex: 1 },
  title: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 24, fontWeight: '700' },
  subtitle: { fontSize: 14.5, lineHeight: 21, marginBottom: 8 },
  roleCard: { borderWidth: 1.5, borderRadius: 14, padding: 16, gap: 4 },
  roleLabel: { fontSize: 16, fontWeight: '700' },
  fieldLabel: { fontSize: 13, fontWeight: '600', marginTop: 4 },
  consentRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 8 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  alert: { borderWidth: 1, borderRadius: 10, padding: 12 },
});