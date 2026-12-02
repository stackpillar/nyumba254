/**
 * Card Primitive
 * Cross-platform card component with consistent styling
 */

import { cn } from '@nyumba254/design-system';
import * as React from 'react';
import { View, StyleSheet, Pressable, type PressableProps, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

export interface CardProps extends Omit<PressableProps, 'children' | 'style'> {
  children: React.ReactNode;
  variant?: 'default' | 'outlined' | 'elevated' | 'interactive';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  className?: string;
}

const variantStyles = {
    default: {
      borderWidth: 1,
      borderColor: '#E0DED8',
    },
    outlined: {
      borderWidth: 1.5,
      borderColor: '#E0DED8',
    },
    elevated: {
      borderWidth: 0,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 4,
    },
    interactive: {
      borderWidth: 1,
      borderColor: '#E0DED8',
    },
};

const paddingStyles = {
    none: { padding: 0 },
    sm: { padding: 12 },
    md: { padding: 16 },
    lg: { padding: 24 },
};

const interactiveStates = StyleSheet.create({
    pressed: { opacity: 0.9 },
    focused: { borderColor: '#0F6E56', borderWidth: 2 },
});

const baseStyles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
});

export const Card = React.forwardRef<React.ElementRef<typeof Pressable>, CardProps>(
  (
    {
      children,
      variant = 'default',
      padding = 'md',
      onPress,
      disabled,
      style,
      className,
      ...props
    },
    ref
  ) => {
    const variantStyle = variantStyles[variant];
    const paddingStyle = paddingStyles[padding];

    return (
      <Pressable
        ref={ref}
        onPress={onPress}
        disabled={disabled ?? false}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityState={{ disabled: disabled ?? false }}
        style={[
          baseStyles.card,
          variantStyle,
          paddingStyle,
          onPress && !disabled && interactiveStates.pressed,
          style,
        ]}
        className={cn(className)}
        {...props}
      >
        {children}
      </Pressable>
    );
  }
);

Card.displayName = 'Card';

export const CardHeader = React.forwardRef<React.ElementRef<typeof View>, ViewProps>(
  ({ children, style, ...props }, ref) => (
    <View ref={ref} style={[styles.cardHeader, style]} {...props}>
      {children}
    </View>
  )
);

CardHeader.displayName = 'CardHeader';

export const CardContent = React.forwardRef<React.ElementRef<typeof View>, ViewProps>(
  ({ children, style, ...props }, ref) => (
    <View ref={ref} style={[styles.cardContent, style]} {...props}>
      {children}
    </View>
  )
);

CardContent.displayName = 'CardContent';

export const CardFooter = React.forwardRef<React.ElementRef<typeof View>, ViewProps>(
  ({ children, style, ...props }, ref) => (
    <View ref={ref} style={[styles.cardFooter, style]} {...props}>
      {children}
    </View>
  )
);

CardFooter.displayName = 'CardFooter';

const styles = StyleSheet.create({
  cardHeader: { paddingBottom: 12 },
  cardContent: { flex: 1 },
  cardFooter: { paddingTop: 12, borderTopWidth: 1, borderTopColor: '#E0DED8' },
});