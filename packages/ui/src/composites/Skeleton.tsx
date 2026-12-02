/**
 * Skeleton Composite
 * Loading placeholders for async content
 */

import { cn } from '@nyumba254/design-system';
import * as React from 'react';
import { Animated, View, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

export interface SkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular' | 'card' | 'listing';
  width?: ViewStyle['width'];
  height?: ViewStyle['height'];
  className?: string;
  style?: StyleProp<ViewStyle>;
  animated?: boolean;
}

const baseStyles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#F7F6F2',
    borderRadius: 8,
    overflow: 'hidden',
  },
  circular: {
    borderRadius: 9999,
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
  },
  textLine: {
    height: 12,
    borderRadius: 4,
    marginBottom: 8,
  },
  textLineShort: { width: '60%' },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E0DED8',
    overflow: 'hidden',
  },
  cardImage: {
    aspectRatio: 4 / 3,
  },
  cardContent: { padding: 16 },
  listing: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E0DED8',
    overflow: 'hidden',
  },
  listingImage: {
    aspectRatio: 4 / 3,
  },
  listingContent: { padding: 16 },
  listingTitle: { height: 20, borderRadius: 4, marginBottom: 8, width: '80%' },
  listingSubtitle: { height: 14, borderRadius: 4, marginBottom: 12, width: '60%' },
  listingPrice: { height: 24, borderRadius: 4, width: '40%' },
});

export const Skeleton = React.forwardRef<React.ElementRef<typeof View>, SkeletonProps>(
  (
    {
      variant = 'rectangular',
      width = '100%',
      height,
      className,
      style,
      animated = true,
    },
    ref
  ) => {
    const shimmerOpacity = React.useRef(new Animated.Value(0.25)).current;

    React.useEffect(() => {
      if (!animated) {
        shimmerOpacity.setValue(0);
        return;
      }

      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(shimmerOpacity, { toValue: 0.55, duration: 700, useNativeDriver: true }),
          Animated.timing(shimmerOpacity, { toValue: 0.25, duration: 700, useNativeDriver: true }),
        ])
      );
      animation.start();
      return () => animation.stop();
    }, [animated, shimmerOpacity]);

    const shimmerOverlay = animated ? (
      <Animated.View
        pointerEvents="none"
        style={[baseStyles.shimmer, { opacity: shimmerOpacity }]}
      />
    ) : null;

    const variants = {
      text: {
        ...baseStyles.skeleton,
        ...baseStyles.textLine,
      },
      circular: {
        ...baseStyles.skeleton,
        ...baseStyles.circular,
        width: width ?? 40,
        height: height ?? 40,
      },
      rectangular: {
        ...baseStyles.skeleton,
        width,
        height: height ?? 16,
      },
      card: {
        ...baseStyles.card,
        width,
        height,
      },
      listing: {
        ...baseStyles.listing,
        width,
        height,
      },
    };

    if (variant === 'card') {
      return (
        <View ref={ref} style={[{ width, height, position: 'relative' }, style]} className={cn(className)}>
          <View style={[baseStyles.cardImage, { width: '100%' }]} />
          <View style={baseStyles.cardContent}>
            <View style={[baseStyles.textLine, { width: '60%' }]} />
            <View style={[baseStyles.textLine, { width: '100%' }]} />
            <View style={[baseStyles.textLine, { width: '40%' }]} />
          </View>
          {shimmerOverlay}
        </View>
      );
    }

    if (variant === 'listing') {
      return (
        <View ref={ref} style={[{ width, height, position: 'relative' }, style]} className={cn(className)}>
          <View style={[baseStyles.listingImage, { width: '100%' }]} />
          <View style={baseStyles.listingContent}>
            <View style={baseStyles.listingTitle} />
            <View style={baseStyles.listingSubtitle} />
            <View style={baseStyles.listingPrice} />
          </View>
          {shimmerOverlay}
        </View>
      );
    }

    return (
      <View
        ref={ref}
        style={[
          variants[variant],
          { width, height, position: 'relative' },
          style,
        ]}
        className={cn(className)}
      >
        {shimmerOverlay}
      </View>
    );
  }
);

Skeleton.displayName = 'Skeleton';

export const SkeletonText = ({ lines = 3, ...props }: { lines?: number } & Omit<SkeletonProps, 'variant'>) => (
  <View style={{ gap: 8 }}>
    {Array.from({ length: lines }).map((_, i) => (
      <Skeleton key={i} variant="text" width={i === lines - 1 ? '60%' : '100%'} {...props} />
    ))}
  </View>
);

export const SkeletonCard = ({ ...props }: Omit<SkeletonProps, 'variant'>) => (
  <Skeleton variant="card" {...props} />
);

export const SkeletonListing = ({ ...props }: Omit<SkeletonProps, 'variant'>) => (
  <Skeleton variant="listing" {...props} />
);