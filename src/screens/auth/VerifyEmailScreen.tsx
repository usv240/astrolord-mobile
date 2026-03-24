import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/AuthStack';
import { authAPI } from '../../shared/api/client';
import { colors } from '../../theme/colors';

type Props = NativeStackScreenProps<AuthStackParamList, 'VerifyEmail'>;

export const VerifyEmailScreen = ({ navigation, route }: Props) => {
  const { email } = route.params;
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (otp.length !== 6) { Alert.alert('Invalid OTP', 'Enter the 6-digit code from your email.'); return; }
    setLoading(true);
    try {
      await authAPI.verifyEmail(email, otp);
      Alert.alert('Email verified!', 'You can now sign in.', [
        { text: 'Sign In', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.detail || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await authAPI.resendOtp(email);
      Alert.alert('Sent!', 'A new OTP has been sent to your email.');
    } catch {
      Alert.alert('Error', 'Could not resend OTP. Try again shortly.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify your email</Text>
      <Text style={styles.subtitle}>Enter the 6-digit code sent to{'\n'}{email}</Text>
      <TextInput
        style={styles.input} value={otp} onChangeText={setOtp}
        keyboardType="number-pad" maxLength={6} textAlign="center"
        placeholderTextColor={colors.textSubtle} placeholder="000000"
      />
      <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleVerify} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify</Text>}
      </TouchableOpacity>
      <TouchableOpacity onPress={handleResend} style={styles.resend}>
        <Text style={styles.resendText}>Resend code</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgDark, justifyContent: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: '700', color: colors.textPrimary, textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: 32, lineHeight: 20 },
  input: { backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.bgBorder, borderRadius: 12, padding: 18, color: colors.textPrimary, fontSize: 24, letterSpacing: 8, marginBottom: 20 },
  button: { backgroundColor: colors.primary, borderRadius: 12, padding: 16, alignItems: 'center' },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  resend: { marginTop: 20, alignItems: 'center' },
  resendText: { color: colors.accent, fontSize: 14 },
});
