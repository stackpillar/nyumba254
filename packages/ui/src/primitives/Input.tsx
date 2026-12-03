/**
 * Input Primitive
 * Cross-platform text input with consistent styling
 */

import React from 'react';
import { TextInput, Text, StyleSheet, View, type ViewStyle, type TextStyle } from 'react-native';
import { webProps } from '../web-props';

export interface InputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  required?: boolean;
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  /** React Native text change handler. */
  secureTextEntry?: boolean;
  /** React Native keyboard types. */
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'number-pad' | 'phone-pad' | 'decimal-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  placeholderTextColor?: string;
  /** React Native multiline input. */
  multiline?: boolean;
  numberOfLines?: number;
  editable?: boolean;
  maxLength?: number;
  autoComplete?: string;
  style?: any;
  className?: string;
  testID?: string;
}

const containerBase: ViewStyle = {
  width: '100%',
  gap: 6,
};

const labelBase: TextStyle = {
  fontSize: 13,
  fontWeight: '600' as const,
  color: '#1A1A18',
};

const inputWrapperBase: ViewStyle = {
  flexDirection: 'row',
  alignItems: 'center',
  borderRadius: 8,
  borderWidth: 1.5,
  backgroundColor: '#FFFFFF',
};

const inputSizes: Record<string, ViewStyle & { fontSize: number }> = {
  sm: { paddingVertical: 8, paddingHorizontal: 12, fontSize: 13 },
  md: { paddingVertical: 12, paddingHorizontal: 14, fontSize: 14 },
  lg: { paddingVertical: 14, paddingHorizontal: 16, fontSize: 15 },
};

const iconBase: ViewStyle = {
  paddingHorizontal: 12,
};

const helperBase: TextStyle = {
  fontSize: 12,
  fontFamily: 'Inter_400Regular',
};

export const Input = React.forwardRef<TextInput, InputProps>(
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
      value,
      onChangeText,
      placeholder,
      secureTextEntry,
      keyboardType,
      autoCapitalize,
      placeholderTextColor,
      multiline,
      numberOfLines,
      editable,
      maxLength,
      autoComplete,
      style,
      className,
      testID,
    },
    ref
  ) => {
    const inputSizeStyles = inputSizes[size]!;
    const borderColor = error ? '#C53030' : '#E0DED8';
    const backgroundColor = disabled ? '#F7F6F2' : '#FFFFFF';

    return (
      <View style={[containerBase, fullWidth && { width: '100%' }, style]} {...webProps(className)}>
        {label ? (
          <Text style={labelBase}>
            {label}
            {required ? <Text style={{ color: '#C53030', marginLeft: 2 }}>*</Text> : null}
          </Text>
        ) : null}
        <View style={[inputWrapperBase, inputSizeStyles, { borderColor, backgroundColor }]}>
          {leftIcon ? <View style={iconBase}>{leftIcon}</View> : null}
          <TextInput
            ref={ref}
            style={[
              {
                flex: 1,
                fontSize: inputSizeStyles.fontSize,
                fontFamily: 'Inter_400Regular',
                color: '#1A1A18',
                paddingVertical: 12,
                paddingHorizontal: 0,
              },
            ]}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={placeholderTextColor}
            secureTextEntry={secureTextEntry}
            keyboardType={keyboardType}
            autoCapitalize={autoCapitalize}
            multiline={multiline}
            numberOfLines={numberOfLines}
            editable={editable ?? !disabled}
            maxLength={maxLength}
            autoComplete={autoComplete as any}
            testID={testID}
          />
          {rightIcon ? <View style={iconBase}>{rightIcon}</View> : null}
        </View>
        {error || helperText ? (
          <Text style={[helperBase, { color: error ? '#C53030' : '#6B6A63' }]}>{error || helperText}</Text>
        ) : null}
      </View>
    );
  }
);

Input.displayName = 'Input';