/**
 * Empty State Composite
 * Cross-platform empty state with icon, title, description and optional action
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { cn } from '@nyumba254/design-system';
import { webProps } from '../web-props';

export interface EmptyProps {
  title?: string;
  text?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  style?: any;
}

const baseStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    gap: 8,
  },
  icon: {
    marginBottom: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1A1A18',
    textAlign: 'center',
    fontFamily: 'Inter_700Bold',
  },
  description: {
    fontSize: 14,
    color: '#6B6A63',
    textAlign: 'center',
    lineHeight: 21,
    maxWidth: 420,
    fontFamily: 'Inter_400Regular',
  },
  action: {
    marginTop: 12,
  },
});

export const Empty = React.forwardRef<View, EmptyProps>(
  ({ title, text, description, icon, action, className, style }, ref) => {
    const heading = title ?? text;
    const body = description ?? text;

    return (
      <View ref={ref} style={[baseStyles.container, style]} {...webProps(className)}>
        {icon ? <View style={baseStyles.icon}>{icon}</View> : null}
        {heading ? <Text style={baseStyles.title}>{heading}</Text> : null}
        {body ? <Text style={baseStyles.description}>{body}</Text> : null}
        {action ? <View style={baseStyles.action}>{action}</View> : null}
      </View>
    );
  }
);

Empty.displayName = 'Empty';