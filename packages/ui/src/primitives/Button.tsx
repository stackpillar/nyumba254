/**
 * Button Primitive
 * Cross-platform button with consistent styling
 */

import React from 'react';
import { Pressable, Text, StyleSheet, View, type ViewStyle } from 'react-native';

export interface ButtonProps {
  children?: React.ReactNode;
  /** Convenience prop — same as children, used on React Native. */
  title?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'success';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  disabled?: boolean;
  onPress?: () => void;
  /** Web click handler (react-native-web); called alongside onPress. */
  onClick?: (event?: unknown) => void;
  type?: 'button' | 'submit' | 'reset';
  style?: any;
  className?: string;
}

const buttonBase: ViewStyle = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 10,
};

const contentBase: ViewStyle = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
};

const iconBase: ViewStyle = {
  marginHorizontal: 4,
};

const sizes: Record<string, ViewStyle & { fontSize: number }> = {
  sm: { paddingVertical: 8, paddingHorizontal: 12, fontSize: 13, minHeight: 36 },
  md: { paddingVertical: 10, paddingHorizontal: 16, fontSize: 14, minHeight: 44 },
  lg: { paddingVertical: 12, paddingHorizontal: 20, fontSize: 15, minHeight: 48 },
  xl: { paddingVertical: 14, paddingHorizontal: 24, fontSize: 16, minHeight: 52 },
};

const variantStyles: Record<string, ViewStyle & { color: string }> = {
  primary: { backgroundColor: '#0F6E56', borderWidth: 0, color: '#FFFFFF' },
  secondary: { backgroundColor: '#EDE9FE', borderWidth: 0, color: '#5B21B6' },
  outline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: '#0F6E56', color: '#0F6E56' },
  ghost: { backgroundColor: 'transparent', borderWidth: 0, color: '#0F6E56' },
  destructive: { backgroundColor: '#C53030', borderWidth: 0, color: '#FFFFFF' },
  success: { backgroundColor: '#0F6E56', borderWidth: 0, color: '#FFFFFF' },
};

export const Button = React.forwardRef<View, ButtonProps>(
  (
    {
      title,
      children,
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      loading = false,
      leftIcon,
      rightIcon,
      disabled,
      onPress,
      onClick,
      style,
      className,
    },
    ref
  ) => {
    const isDisabled = disabled || loading;
    const sizeStyle = sizes[size]!;
    const variantStyle = variantStyles[variant]!;

    const handlePress = () => {
      onPress?.();
      onClick?.();
    };

    return (
      <Pressable
        ref={ref}
        onPress={handlePress}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        style={[
          buttonBase,
          sizeStyle,
          variantStyle,
          fullWidth && { width: '100%' },
          isDisabled && { opacity: 0.5 },
          style,
        ]}
        {...(className ? { className } : {})}
      >
        {loading ? (
          <View style={contentBase}>
            <Text style={{ color: variantStyle.color }}>Loading...</Text>
          </View>
        ) : (
          <View style={contentBase}>
            {leftIcon ? <View style={iconBase}>{leftIcon}</View> : null}
            <Text style={{ color: variantStyle.color, fontSize: sizeStyle.fontSize, fontFamily: 'Inter_600SemiBold' }}>
              {title ?? children}
            </Text>
            {rightIcon ? <View style={iconBase}>{rightIcon}</View> : null}
          </View>
        )}
      </Pressable>
    );
  }
);

Button.displayName = 'Button';