import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

const Button = ({
  label,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  style
}) => {
  const styleByVariant = {
    primary: styles.primaryButton,
    secondary: styles.secondaryButton,
    danger: styles.dangerButton
  };

  const sizeByVariant = {
    small: styles.smallSize,
    medium: styles.mediumSize,
    large: styles.largeSize
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        styleByVariant[variant],
        sizeByVariant[size],
        disabled && styles.disabled,
        style
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={styles.text}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row'
  },
  primaryButton: {
    backgroundColor: '#3b82f6'
  },
  secondaryButton: {
    backgroundColor: '#e5e7eb',
    borderWidth: 1,
    borderColor: '#d1d5db'
  },
  dangerButton: {
    backgroundColor: '#ef4444'
  },
  smallSize: {
    padding: 8,
    minHeight: 32
  },
  mediumSize: {
    padding: 12,
    minHeight: 40
  },
  largeSize: {
    padding: 16,
    minHeight: 48
  },
  disabled: {
    opacity: 0.5
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff'
  }
});

export default Button;
