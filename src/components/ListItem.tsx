import React from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

interface ListItemProps {
  icon?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  iconBgColor?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
}

export function ListItem({ icon, iconColor, iconBgColor, title, subtitle, right, onPress, onLongPress }: ListItemProps) {
  const { colors } = useTheme();
  const ic = iconColor ?? colors.emerald;
  const ibg = iconBgColor ?? ic + '18';

  const content = (
    <>
      {icon && (
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: ibg, justifyContent: 'center', alignItems: 'center' }}>
          <Ionicons name={icon} size={20} color={ic} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }} numberOfLines={1}>{title}</Text>
        {subtitle && <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }} numberOfLines={1}>{subtitle}</Text>}
      </View>
      {right}
    </>
  );

  if (onPress || onLongPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        onLongPress={onLongPress}
        activeOpacity={0.7}
        style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 4, gap: 12 }}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 4, gap: 12 }}>
      {content}
    </View>
  );
}
