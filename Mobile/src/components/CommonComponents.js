import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { COLORS, SPACING, SIZES, BORDER_RADIUS, SHADOWS } from '../styles/theme';

export const Button = ({ label, onPress, variant = 'primary', disabled = false, style, ...props }) => {
  const variants = {
    primary: {
      backgroundColor: COLORS.primary,
      color: COLORS.white,
    },
    secondary: {
      backgroundColor: COLORS.secondary,
      color: COLORS.dark,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 2,
      borderColor: COLORS.primary,
      color: COLORS.primary,
    },
  };

  const btnVariant = variants[variant] || variants.primary;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: btnVariant.backgroundColor,
          opacity: disabled ? 0.5 : 1,
          borderColor: btnVariant.borderColor,
          borderWidth: btnVariant.borderWidth || 0,
        },
        style,
      ]}
      disabled={disabled}
      onPress={onPress}
      {...props}
    >
      <Text style={[styles.buttonText, { color: btnVariant.color }]}>{label}</Text>
    </TouchableOpacity>
  );
};

export const Card = ({ children, style, onPress }) => {
  return (
    <TouchableOpacity
      style={[styles.card, style]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {children}
    </TouchableOpacity>
  );
};

export const Badge = ({ label, variant = 'primary', style }) => {
  const variants = {
    primary: COLORS.primary,
    success: COLORS.success,
    warning: COLORS.warning,
    danger: COLORS.danger,
  };

  return (
    <View style={[styles.badge, { backgroundColor: variants[variant] }, style]}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
};

export const Input = ({ label, placeholder, value, onChangeText, error, style, ...props }) => {
  return (
    <View style={[styles.inputContainer, style]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        style={[styles.input, error && styles.inputError]}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={COLORS.gray}
        {...props}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

export const LoadingSpinner = () => {
  return (
    <View style={styles.loader}>
      <Text>Loading...</Text>
    </View>
  );
};

export const EmptyState = ({ title, message, icon: Icon }) => {
  return (
    <View style={styles.emptyState}>
      {Icon && <Icon size={48} color={COLORS.gray} style={{ marginBottom: SPACING.md }} />}
      <Text style={styles.emptyStateTitle}>{title}</Text>
      <Text style={styles.emptyStateMessage}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  buttonText: {
    fontSize: SIZES.md,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
    ...SHADOWS.md,
  },
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.round,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: COLORS.white,
    fontSize: SIZES.sm,
    fontWeight: '600',
  },
  inputContainer: {
    marginVertical: SPACING.sm,
  },
  inputLabel: {
    fontSize: SIZES.sm,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: SPACING.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: SIZES.md,
    color: COLORS.dark,
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: SIZES.sm,
    marginTop: SPACING.xs,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  emptyStateTitle: {
    fontSize: SIZES.lg,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: SPACING.sm,
  },
  emptyStateMessage: {
    fontSize: SIZES.md,
    color: COLORS.gray,
    textAlign: 'center',
  },
});
