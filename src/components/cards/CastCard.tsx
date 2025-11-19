import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Credit } from '@/api/types';
import { useTheme } from '@/theme';
import { useNavigation } from '@react-navigation/native';

const CastCardComponent: React.FC<{ credit: Credit; width?: number }> = ({ credit, width = 100 }) => {
  const theme = useTheme();
  const navigation = useNavigation<any>();

  return (
    <TouchableOpacity
      onPress={() => navigation.navigate('Actor' as any, { nameId: credit.name.id } as any)}
      style={{ width, marginRight: 12 }}
    >
      <Image source={{ uri: credit.name.primaryImage?.url }} style={{ width, height: 140, borderRadius: 8 }} contentFit="cover" />
      <Text style={{ color: theme.colors.text, marginTop: 6 }} numberOfLines={1}>
        {credit.name.displayName}
      </Text>
      {!!credit.characters?.length && (
        <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{credit.characters[0]}</Text>
      )}
    </TouchableOpacity>
  );
};

// Memoize to prevent unnecessary re-renders in lists
export const CastCard = React.memo(CastCardComponent, (prev, next) => 
  prev.credit.name.id === next.credit.name.id && prev.width === next.width
);

export default CastCard;
