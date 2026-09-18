import React, { useState } from 'react';
import MaskedView from '@react-native-masked-view/masked-view';
import { Platform, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export const MAX_WIDTH = 1280;

// Points de rupture identiques à Tailwind : sm 640, lg 1024, xl 1280.
export const useLayout = () => {
  const { width } = useWindowDimensions();
  const isMedium = width >= 640;
  const isWide = width >= 1024;
  const padding = isWide ? 24 : 16;
  const contentWidth = Math.min(width, MAX_WIDTH) - padding * 2;
  const gridCols = width >= 1280 ? 4 : width >= 1024 ? 3 : width >= 640 ? 2 : 1;
  return { width, isMedium, isWide, padding, contentWidth, gridCols };
};

// Largeur d'une cellule de grille (cols colonnes, espacement gap) dans la zone de contenu.
export const cellWidth = (contentWidth, cols, gap) => Math.floor((contentWidth - gap * (cols - 1)) / cols);

// Centre le contenu et limite sa largeur, comme `container mx-auto px-4` du site.
export const Container = ({ children, style }) => {
  const { padding } = useLayout();
  return (
    <View style={[{ width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: padding }, style]}>
      {children}
    </View>
  );
};

// Texte en dégradé (bg-clip-text). Web : CSS natif ; mobile : masque dégradé.
export const GradientText = ({ children, colors = ['#60a5fa', '#c084fc', '#f472b6'], style, align = 'flex-start' }) => {
  if (Platform.OS === 'web') {
    return (
      <Text
        style={[
          style,
          {
            color: 'transparent',
            backgroundImage: `linear-gradient(to right, ${colors.join(', ')})`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            alignSelf: align,
            textAlign: align === 'center' ? 'center' : undefined,
          },
        ]}
      >
        {children}
      </Text>
    );
  }
  return (
    <MaskedView maskElement={<Text style={[style, { color: '#000' }]}>{children}</Text>}>
      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
        <Text style={[style, { opacity: 0 }]}>{children}</Text>
      </LinearGradient>
    </MaskedView>
  );
};

// Largeur réelle d'un conteneur (hors barre de défilement) : évite qu'une grille déborde et passe à la ligne.
export const useMeasuredWidth = (fallback = 0) => {
  const [w, setW] = useState(0);
  const onLayout = (e) => {
    const next = Math.floor(e.nativeEvent.layout.width);
    setW((prev) => (prev === next ? prev : next));
  };
  // Tant que la mesure n'est pas disponible, on utilise une largeur de secours (jamais de grille invisible).
  return [w || fallback, onLayout];
};
