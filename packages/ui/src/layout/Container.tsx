/**
 * Layout Components
 * Cross-platform layout primitives
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView as RNScrollView, SafeAreaView, type ViewStyle } from 'react-native';
import { webProps } from '../web-props';

export interface ContainerProps {
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
  style?: any;
}

const sizeStyles: Record<string, ViewStyle> = {
  sm: { maxWidth: 640 },
  md: { maxWidth: 768 },
  lg: { maxWidth: 1024 },
  xl: { maxWidth: 1280 },
  full: { maxWidth: '100%' },
};

const paddingStyles: Record<string, ViewStyle> = {
  none: { paddingHorizontal: 0 },
  sm: { paddingHorizontal: 16 },
  md: { paddingHorizontal: 24 },
  lg: { paddingHorizontal: 32 },
};

const baseStyles = StyleSheet.create({
  container: {
    width: '100%',
  },
  centered: {
    alignItems: 'center',
  },
});

export const Container = React.forwardRef<View, ContainerProps>(
  ({ children, size = 'xl', padding = 'md', className, style }, ref) => {
    return (
      <View
        ref={ref}
        style={[
          baseStyles.container,
          sizeStyles[size],
          paddingStyles[padding],
          style,
        ]}
        {...webProps(className)}
      >
        {children}
      </View>
    );
  }
);

Container.displayName = 'Container';

export interface StackProps {
  children: React.ReactNode;
  direction?: 'vertical' | 'horizontal';
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  wrap?: boolean;
  className?: string;
  style?: any;
}

const gapStyles: Record<string, number> = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

const alignStyles: Record<string, ViewStyle['alignItems']> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  stretch: 'stretch',
};

const justifyStyles: Record<string, ViewStyle['justifyContent']> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
};

const flexDirectionStyles: Record<string, ViewStyle['flexDirection']> = {
  vertical: 'column',
  horizontal: 'row',
};

const flexWrapStyles: Record<string, ViewStyle['flexWrap']> = {
  wrap: 'wrap',
  nowrap: 'nowrap',
};

export const Stack = React.forwardRef<View, StackProps>(
  (
    {
      children,
      direction = 'vertical',
      gap = 'md',
      align = 'stretch',
      justify = 'start',
      wrap = false,
      className,
      style,
    },
    ref
  ) => {
    return (
      <View
        ref={ref}
        style={[
          {
            flexDirection: flexDirectionStyles[direction],
            gap: gapStyles[gap],
            alignItems: alignStyles[align],
            justifyContent: justifyStyles[justify],
            flexWrap: flexWrapStyles[wrap ? 'wrap' : 'nowrap'],
          },
          style,
        ]}
        {...webProps(className)}
      >
        {children}
      </View>
    );
  }
);

Stack.displayName = 'Stack';

export interface GridProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4 | 5 | 6 | 12;
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  responsive?: boolean;
  className?: string;
  style?: any;
}

export const Grid = React.forwardRef<View, GridProps>(
  ({ children, columns = 3, gap = 'md', responsive = true, className, style }, ref) => {
    // React Native lays out rows with flexWrap.
    const columnWidth = responsive ? `${100 / columns}%` : `${100 / columns}%`;

    return (
      <View
        ref={ref}
        style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: gapStyles[gap] }, style]}
        {...webProps(className)}
      >
        {React.Children.map(children, (child) => {
          if (React.isValidElement(child)) {
            return React.cloneElement(child as React.ReactElement<{ style?: any }>, {
              style: [{ width: columnWidth }, (child as React.ReactElement<{ style?: any }>).props.style],
            });
          }
          return child;
        })}
      </View>
    );
  }
);

Grid.displayName = 'Grid';

export interface SectionProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
  style?: any;
}

export const Section = React.forwardRef<View, SectionProps>(
  ({ children, title, subtitle, action, className, style }, ref) => {
    return (
      <View ref={ref} style={[{ paddingVertical: 24 }, style]} {...webProps(className)}>
        {(title || subtitle || action) && (
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginBottom: 20,
            }}
          >
            <View>
              {title && (
                <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', fontSize: 26, color: '#1A1A18', fontWeight: '600' }}>
                  {title}
                </Text>
              )}
              {subtitle && (
                <Text style={{ fontSize: 12.5, color: '#6B6A63', marginTop: 4, fontFamily: 'Inter_400Regular' }}>
                  {subtitle}
                </Text>
              )}
            </View>
            {action}
          </View>
        )}
        {children}
      </View>
    );
  }
);

Section.displayName = 'Section';

export interface PageShellProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  sidebar?: React.ReactNode;
  className?: string;
  style?: any;
}

export const PageShell = React.forwardRef<View, PageShellProps>(
  ({ children, header, footer, sidebar, className, style }, ref) => {
    return (
      <SafeAreaView ref={ref as any} style={[{ flex: 1, backgroundColor: '#F7F6F2' }, style]} {...webProps(className)}>
        {header && <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>{header}</View>}
        <View style={{ flex: 1 }}>
          {sidebar ? (
            <View style={{ flexDirection: 'row' }}>
              <View style={{ width: 280, borderRightWidth: 1, borderRightColor: '#E0DED8', padding: 16 }}>
                {sidebar}
              </View>
              <View style={{ flex: 1, padding: 16 }}>{children}</View>
            </View>
          ) : (
            <View style={{ padding: 16 }}>{children}</View>
          )}
        </View>
        {footer && <View style={{ padding: 16, borderTopWidth: 1, borderTopColor: '#E0DED8' }}>{footer}</View>}
      </SafeAreaView>
    );
  }
);

PageShell.displayName = 'PageShell';

export interface ScrollViewProps {
  children: React.ReactNode;
  horizontal?: boolean;
  showsScrollIndicator?: boolean;
  contentContainerStyle?: any;
  className?: string;
  style?: any;
}

export const ScrollView = React.forwardRef<View, ScrollViewProps>(
  (
    { children, horizontal = false, showsScrollIndicator = false, contentContainerStyle, className, style },
    ref
  ) => {
    return (
      <RNScrollView
        ref={ref as any}
        horizontal={horizontal}
        showsHorizontalScrollIndicator={showsScrollIndicator}
        showsVerticalScrollIndicator={showsScrollIndicator}
        contentContainerStyle={contentContainerStyle}
        style={[{ flex: 1 }, style]}
        {...webProps(className)}
      >
        {children}
      </RNScrollView>
    );
  }
);

ScrollView.displayName = 'ScrollView';