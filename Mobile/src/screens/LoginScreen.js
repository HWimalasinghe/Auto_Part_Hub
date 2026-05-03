import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Button, LoadingSpinner } from '../components/CommonComponents';
import { COLORS, SPACING, SIZES, BORDER_RADIUS } from '../styles/theme';

export const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState('customer'); // Default to customer
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    const result = await login(email, password, userType);
    setLoading(false);

    if (!result.success) {
      setError(result.error);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>🏎️ AutoPartHub</Text>
        <Text style={styles.subtitle}>Your trusted spare parts marketplace</Text>
      </View>

      {/* Form */}
      <View style={styles.form}>
        <Text style={styles.title}>Welcome Back</Text>

        {/* Role Selector */}
        <View style={styles.roleSelector}>
          <TouchableOpacity 
            style={[styles.roleButton, userType === 'customer' && styles.roleButtonActive]}
            onPress={() => setUserType('customer')}
          >
            <Text style={[styles.roleButtonText, userType === 'customer' && styles.roleButtonTextActive]}>Customer</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.roleButton, userType === 'supplier' && styles.roleButtonActive]}
            onPress={() => setUserType('supplier')}
          >
            <Text style={[styles.roleButtonText, userType === 'supplier' && styles.roleButtonTextActive]}>Supplier</Text>
          </TouchableOpacity>
        </View>

        {error && <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>}

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder={userType === 'customer' ? "customer@example.com" : "supplier@example.com"}
            value={email}
            onChangeText={setEmail}
            editable={!loading}
            placeholderTextColor={COLORS.gray}
            keyboardType="email-address"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
            placeholderTextColor={COLORS.gray}
          />
        </View>

        <Button
          label={`Login as ${userType.charAt(0).toUpperCase() + userType.slice(1)}`}
          onPress={handleLogin}
          disabled={loading}
          style={styles.loginButton}
        />

        {userType !== 'supplier' && (
          <>
            <View style={styles.divider}>
              <View style={styles.line} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.line} />
            </View>

            <Button
              label="Create New Account"
              variant="secondary"
              onPress={() => navigation.navigate('Register', { initialUserType: userType })}
              style={styles.registerButton}
            />
          </>
        )}
      </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.light,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl * 2,
    paddingBottom: SPACING.xl,
    alignItems: 'center',
  },
  logo: {
    fontSize: SIZES.xxl * 1.5,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.md,
  },
  subtitle: {
    fontSize: SIZES.md,
    color: COLORS.gray,
    textAlign: 'center',
  },
  form: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  roleSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.light,
    borderRadius: BORDER_RADIUS.md,
    padding: 4,
    marginBottom: SPACING.xl,
  },
  roleButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.sm,
  },
  roleButtonActive: {
    backgroundColor: COLORS.white,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
  },
  roleButtonText: {
    fontSize: SIZES.md,
    color: COLORS.gray,
    fontWeight: '600',
  },
  roleButtonTextActive: {
    color: COLORS.primary,
  },
  errorBanner: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.lg,
  },
  errorText: {
    color: COLORS.white,
    fontSize: SIZES.sm,
  },
  inputGroup: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: SPACING.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: SIZES.md,
    color: COLORS.dark,
  },
  loginButton: {
    marginTop: SPACING.md,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.lg,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.gray,
  },
  dividerText: {
    marginHorizontal: SPACING.md,
    color: COLORS.gray,
    fontSize: SIZES.sm,
  },
  registerButton: {
    marginBottom: SPACING.sm,
  },
});
