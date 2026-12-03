/**
 * Chip Primitive
 * Cross-platform selectable chip / filter pill
 */

import React from 'react';
import { View, Text, StyleSheet, Pressable, type ViewStyle, type TextStyle } from 'react-native';
import { webProps } from '../web-props';

export interface ChipProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  disabled?: boolean;
  style?: any;
  className?: string;
}

const chipBase: ViewStyle = {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 6,
  borderRadius: 9999,
  borderWidth: 1.5,
};

const sizeStyles: Record<string, ViewStyle> = {
  sm: { paddingVertical: 6, paddingHorizontal: 12 },
  md: { paddingVertical: 8, paddingHorizontal: 16 },
};

const labelBase: TextStyle = {
  fontFamily: 'Inter_600SemiBold',
};

const labelSizes: Record<string, TextStyle> = {
  sm: { fontSize: 12.5 },
  md: { fontSize: 14 },
};

export const Chip = React.forwardRef<View, ChipProps>(
  ({ label, active = false, onPress, size = 'md', icon, disabled, style, className }, ref) => {
    const sizeStyle = sizeStyles[size]!;
    const backgroundColor = active ? '#0F6E56' : '#F7F6F2';
    const borderColor = active ? '#0F6E56' : '#E0DED8';
    const color = active ? '#FFFFFF' : '#4A4A46';

    return (
      <Pressable
        ref={ref}
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ selected: active, disabled }}
        style={[
          chipBase,
          sizeStyle,
          { backgroundColor, borderColor },
          disabled && { opacity: 0.5 },
          style,
        ]}
        {...webProps(className)}
      >
        {icon}
        <Text style={[labelBase, labelSizes[size], { color }]}>{label}</Text>
      </Pressable>
    );
  }
);

Chip.displayName = 'Chip';