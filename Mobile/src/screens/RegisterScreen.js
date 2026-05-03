import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Button, LoadingSpinner } from '../components/CommonComponents';
import { COLORS, SPACING, SIZES, BORDER_RADIUS } from '../styles/theme';

export const RegisterScreen = ({ navigation, route }) => {
  const initialType = route?.params?.initialUserType || 'customer';
  const [userType, setUserType] = useState(initialType);
  
  const [formData, setFormData] = useState({
    businessName: '', // For supplier
    name: '', // For customer
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleChange = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleRegister = async () => {
    // Validation
    if (userType === 'supplier' && !formData.businessName) {
      setError('Business name is required');
      return;
    }
    if (userType === 'customer' && !formData.name) {
      setError('Full name is required');
      return;
    }
    if (!formData.email || !formData.password) {
      setError('Email and password are required');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    // Send only necessary data based on type
    const submitData = userType === 'customer' 
      ? { ...formData, name: formData.name }
      : { ...formData, name: formData.businessName }; // Backend expects businessName for supplier but name for customer

    const result = await register(formData, userType);
    setLoading(false);

    if (!result.success) {
      setError(result.error);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Button label="← Back" variant="outline" onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Create Account</Text>
      </View>

      {/* Form */}
      <View style={styles.form}>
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

        {userType === 'supplier' ? (
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Business Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Your business name"
              value={formData.businessName}
              onChangeText={(value) => handleChange('businessName', value)}
              placeholderTextColor={COLORS.gray}
            />
          </View>
        ) : (
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="John Doe"
              value={formData.name}
              onChangeText={(value) => handleChange('name', value)}
              placeholderTextColor={COLORS.gray}
            />
          </View>
        )}

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email Address *</Text>
          <TextInput
            style={styles.input}
            placeholder="example@email.com"
            value={formData.email}
            onChangeText={(value) => handleChange('email', value)}
            keyboardType="email-address"
            placeholderTextColor={COLORS.gray}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password *</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            value={formData.password}
            onChangeText={(value) => handleChange('password', value)}
            secureTextEntry
            placeholderTextColor={COLORS.gray}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Confirm Password *</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChangeText={(value) => handleChange('confirmPassword', value)}
            secureTextEntry
            placeholderTextColor={COLORS.gray}
          />
        </View>

        <Button
          label={`Register as ${userType.charAt(0).toUpperCase() + userType.slice(1)}`}
          onPress={handleRegister}
          disabled={loading}
          style={styles.registerButton}
        />

        <View style={styles.loginLink}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <Button
            label="Login"
            variant="outline"
            onPress={() => navigation.navigate('Login')}
          />
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.light,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
  },
  title: {
    fontSize: SIZES.lg,
    fontWeight: '600',
    color: COLORS.dark,
    marginLeft: SPACING.md,
    flex: 1,
  },
  form: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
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
  registerButton: {
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  loginLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginText: {
    color: COLORS.gray,
    fontSize: SIZES.sm,
  },
});
