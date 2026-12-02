/**
 * Button Primitive
 * Cross-platform button with consistent styling
 */

import { cn } from '@nyumba254/design-system';
import * as React from 'react';
import { Pressable, Text, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  children?: React.ReactNode;
  title?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'success';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  className?: string;
}

const baseStyles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginHorizontal: 4,
  },
  loading: {
    opacity: 0.7,
  },
});

const sizeStyles = {
  sm: { paddingVertical: 8, paddingHorizontal: 12, minHeight: 36, fontSize: 13 },
  md: { paddingVertical: 10, paddingHorizontal: 16, minHeight: 44, fontSize: 14 },
  lg: { paddingVertical: 12, paddingHorizontal: 20, minHeight: 48, fontSize: 15 },
  xl: { paddingVertical: 14, paddingHorizontal: 24, minHeight: 52, fontSize: 16 },
} as const;

const variantStyles = {
  primary: {
    backgroundColor: '#0F6E56',
    borderWidth: 0,
    textColor: '#FFFFFF',
  },
  secondary: {
    backgroundColor: '#EDE9FE',
    borderWidth: 0,
    textColor: '#5B21B6',
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#0F6E56',
    textColor: '#0F6E56',
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    textColor: '#0F6E56',
  },
  destructive: {
    backgroundColor: '#C53030',
    borderWidth: 0,
    textColor: '#FFFFFF',
  },
  success: {
    backgroundColor: '#0F6E56',
    borderWidth: 0,
    textColor: '#FFFFFF',
  },
};

export const Button = React.forwardRef<React.ElementRef<typeof Pressable>, ButtonProps>(
  (
    {
      children,
      title,
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      loading = false,
      leftIcon,
      rightIcon,
      disabled,
      onPress,
      style,
      className,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled === true || loading;
    const { fontSize, ...buttonSizeStyle } = sizeStyles[size];
    const variantStyle = variantStyles[variant];
    const { textColor, ...pressableVariantStyle } = variantStyle;

    return (
      <Pressable
        ref={ref}
        onPress={onPress}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        style={[
          baseStyles.button,
          buttonSizeStyle,
          pressableVariantStyle,
          fullWidth && { width: '100%' },
          isDisabled && { opacity: 0.5 },
          style,
        ]}
        className={cn(className)}
        {...props}
      >
        {loading ? (
          <View style={baseStyles.content}>
            <Text style={{ color: textColor }}>Loading...</Text>
          </View>
        ) : (
          <View style={baseStyles.content}>
            {leftIcon && <View style={baseStyles.icon}>{leftIcon}</View>}
            <Text style={{ color: textColor, fontSize, fontFamily: 'Inter_600SemiBold' }}>
              {children ?? title}
            </Text>
            {rightIcon && <View style={baseStyles.icon}>{rightIcon}</View>}
          </View>
        )}
      </Pressable>
    );
  }
);

Button.displayName = 'Button';