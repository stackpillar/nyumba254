/**
 * Card Primitive
 * Cross-platform card component with consistent styling
 */

import React from 'react';
import { View, StyleSheet, Pressable, type ViewStyle } from 'react-native';
import { webProps } from '../web-props';

export interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'outlined' | 'elevated' | 'interactive';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onPress?: () => void;
  disabled?: boolean;
  /** React Native accepts style arrays — keep the prop loose for cross-platform use. */
  style?: any;
  className?: string;
}

const cardBase: ViewStyle = {
  borderRadius: 16,
  overflow: 'hidden',
  backgroundColor: '#FFFFFF',
};

const variants: Record<string, ViewStyle> = {
  default: { borderWidth: 1, borderColor: '#E0DED8' },
  outlined: { borderWidth: 1.5, borderColor: '#E0DED8' },
  elevated: {
    borderWidth: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  interactive: { borderWidth: 1, borderColor: '#E0DED8' },
};

const paddings: Record<string, ViewStyle> = {
  none: { padding: 0 },
  sm: { padding: 12 },
  md: { padding: 16 },
  lg: { padding: 24 },
};

const pressed: ViewStyle = { opacity: 0.9 };

export const Card = React.forwardRef<View, CardProps>(
  ({ children, variant = 'default', padding = 'md', onPress, disabled, style, className }, ref) => {
    const Component = onPress && !disabled ? Pressable : View;

    return (
      <Component
        ref={ref}
        onPress={onPress}
        disabled={disabled}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityState={{ disabled }}
        style={[
          cardBase,
          variants[variant],
          paddings[padding],
          onPress && !disabled && pressed,
          style,
        ]}
        {...webProps(className)}
      >
        {children}
      </Component>
    );
  }
);

Card.displayName = 'Card';

export const CardHeader = ({ children, className, style }: { children: React.ReactNode; className?: string; style?: any }) => (
  <View style={[cardHeader, style]} {...webProps(className)}>
    {children}
  </View>
);

export const CardContent = ({ children, className, style }: { children: React.ReactNode; className?: string; style?: any }) => (
  <View style={[cardContent, style]} {...webProps(className)}>
    {children}
  </View>
);

export const CardFooter = ({ children, className, style }: { children: React.ReactNode; className?: string; style?: any }) => (
  <View style={[cardFooter, style]} {...webProps(className)}>
    {children}
  </View>
);

const styles = StyleSheet.create({
  cardHeader: { paddingBottom: 12 },
  cardContent: { flex: 1 },
  cardFooter: { paddingTop: 12, borderTopWidth: 1, borderTopColor: '#E0DED8' },
});

const { cardHeader, cardContent, cardFooter } = styles;