import { cn } from '@nyumba254/design-system';
import * as React from 'react';
import { Pressable, Text, View, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

interface ChipProps {
  label: string;
  active?: boolean;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  className?: string;
}

export function Chip({ label, active = false, selected = false, onPress, style, className }: ChipProps) {
  const isSelected = active || selected;
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={{ selected: isSelected }}
      onPress={onPress}
      style={[styles.chip, isSelected && styles.selected, style]}
      className={cn(className)}
    >
      <Text style={[styles.label, isSelected && styles.selectedLabel]}>{label}</Text>
    </Pressable>
  );
}

export function Empty({ text }: { text: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#E0DED8',
    backgroundColor: '#FFFFFF',
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  selected: {
    backgroundColor: '#E1F5EE',
    borderColor: '#0F6E56',
  },
  label: {
    color: '#4A4A46',
    fontSize: 12,
    fontWeight: '600',
  },
  selectedLabel: {
    color: '#085041',
  },
  empty: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    color: '#6B6A63',
    textAlign: 'center',
  },
});
