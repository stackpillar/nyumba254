/**
 * Input Primitive
 * Cross-platform text input with consistent styling
 */

import { cn } from '@nyumba254/design-system';
import * as React from 'react';
import { TextInput, Text, StyleSheet, View, type TextInputProps, type StyleProp, type ViewStyle } from 'react-native';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  required?: boolean;
  focused?: boolean;
  style?: StyleProp<ViewStyle>;
  className?: string;
}

const baseStyles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1A1A18',
    fontFamily: 'Inter_600SemiBold',
  },
  required: {
    color: '#C53030',
    marginLeft: 2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1.5,
    backgroundColor: '#FFFFFF',
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#1A1A18',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  inputSm: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  inputLg: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 15,
  },
  icon: {
    paddingHorizontal: 12,
    color: '#6B6A63',
  },
  helperText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  errorText: {
    color: '#C53030',
  },
  helperTextNormal: {
    color: '#6B6A63',
  },
});

export const Input = React.forwardRef<React.ElementRef<typeof TextInput>, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      size = 'md',
      fullWidth = true,
      disabled,
      required,
      focused = false,
      style,
      className,
      onChangeText,
      value,
      onBlur,
      onFocus,
      ...props
    },
    ref
  ) => {
    const inputSizeStyles = {
      sm: baseStyles.inputSm,
      md: baseStyles.input,
      lg: baseStyles.inputLg,
    };

    const borderColor = error ? '#C53030' : focused ? '#0F6E56' : '#E0DED8';

    const backgroundColor = disabled ? '#F7F6F2' : '#FFFFFF';
    const helperMessage = error?.trim() ? error : helperText;

    return (
      <View style={[baseStyles.container, fullWidth && { width: '100%' }, style]} className={cn(className)}>
        {label && (
          <Text style={baseStyles.label}>
            {label}
            {required && <Text style={baseStyles.required}>*</Text>}
          </Text>
        )}
        <View
          style={[
            baseStyles.inputWrapper,
            inputSizeStyles[size],
            { borderColor, backgroundColor },
          ]}
        >
          {leftIcon && <View style={baseStyles.icon}>{leftIcon}</View>}
          <TextInput
            ref={ref}
            style={[baseStyles.input, inputSizeStyles[size]]}
            value={value}
            onChangeText={onChangeText}
            onBlur={onBlur}
            onFocus={onFocus}
            editable={!disabled}
            {...props}
          />
          {rightIcon && <View style={baseStyles.icon}>{rightIcon}</View>}
        </View>
        {helperMessage && (
          <Text style={[baseStyles.helperText, error ? baseStyles.errorText : baseStyles.helperTextNormal]}>
            {helperMessage}
          </Text>
        )}
      </View>
    );
  }
);

Input.displayName = 'Input';