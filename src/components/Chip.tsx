import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}

export function Chip({ label, selected, onPress }: ChipProps) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: selected ? colors.chipActiveBg : colors.chipBg,
      }}
    >
      <Text style={{ fontSize: 13, fontWeight: selected ? '700' : '500', color: selected ? colors.chipActiveText : colors.chipText }}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

interface ChipGroupProps {
  items: { label: string; value: string }[];
  selected: string | string[];
  onSelect: (value: string) => void;
  multiSelect?: boolean;
}

export function ChipGroup({ items, selected, onSelect }: ChipGroupProps) {
  const isSelected = (v: string) => (Array.isArray(selected) ? selected.includes(v) : selected === v);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {items.map((item) => (
        <Chip key={item.value} label={item.label} selected={isSelected(item.value)} onPress={() => onSelect(item.value)} />
      ))}
    </View>
  );
}
