import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { BREAKPOINT_SIDEBAR, C, SIDEBAR_WIDTH, W } from '../../constants/theme';

// ---------- Mise en page ----------
export const useAdminLayout = () => {
  const { width } = useWindowDimensions();
  return { width, isDesktop: width >= BREAKPOINT_SIDEBAR, isSm: width >= 640, isLg: width >= 1024 };
};

// Conteneur d'une page Admin : fond dégradé + décalage de la sidebar (ml-72) + p-6 + largeur max centrée.
export const Page = ({ children, maxWidth = 1280, colors = C.adminBg, padding }) => {
  const { isDesktop } = useAdminLayout();
  const p = padding ?? 24;
  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, paddingLeft: isDesktop ? SIDEBAR_WIDTH : 0 }}>
        <View style={{ padding: p }}>
          <View style={{ width: '100%', maxWidth, alignSelf: 'center' }}>{children}</View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

// ---------- Spinner (border-4 border-purple-500 border-t-transparent rounded-full animate-spin) ----------
export const Spinner = ({ size = 64, border = 4, color = C.purple500 }) => {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 1000, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [spin]);
  return (
    <Animated.View
      style={{
        width: size, height: size, borderRadius: size / 2, borderWidth: border, borderColor: color, borderTopColor: 'transparent',
        transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }],
      }}
    />
  );
};

export const CenterSpinner = ({ py = 80, size = 48 }) => (
  <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: py }}><Spinner size={size} /></View>
);

// ---------- Cartes « verre » ----------
export const glass = { backgroundColor: W(0.05), borderWidth: 1, borderColor: W(0.1) };
export const Glass = ({ children, style, radius = 16 }) => <View style={[glass, { borderRadius: radius }, style]}>{children}</View>;

// ---------- Badges ----------
export const Pill = ({ children, bg, color, border, style, textStyle }) => (
  <View style={[{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999, backgroundColor: bg, borderWidth: border ? 1 : 0, borderColor: border }, style]}>
    <Text style={[{ color, fontSize: 12, fontWeight: '500' }, textStyle]}>{children}</Text>
  </View>
);

// ---------- Boutons ----------
export const GradientButton = ({ children, onPress, colors = C.purpleBlue, style, disabled, radius = 12, px = 20, py = 12, textStyle, icon }) => (
  <Pressable onPress={onPress} disabled={disabled} style={[{ opacity: disabled ? 0.6 : 1 }, style]}>
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: px, paddingVertical: py, borderRadius: radius }}>
      {icon}
      <Text style={[{ color: '#fff', fontWeight: '500', fontSize: 16 }, textStyle]}>{children}</Text>
    </LinearGradient>
  </Pressable>
);

export const Btn = ({ children, onPress, bg, color = '#fff', border, disabled, style, px = 24, py = 12, radius = 12, textStyle, icon }) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: px, paddingVertical: py, borderRadius: radius, backgroundColor: bg, borderWidth: border ? 1 : 0, borderColor: border, opacity: disabled ? 0.5 : 1 }, style]}
  >
    {icon}
    {typeof children === 'string' ? <Text style={[{ color, fontWeight: '500', fontSize: 16 }, textStyle]}>{children}</Text> : children}
  </Pressable>
);

// ---------- Champs ----------
const inputBase = { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, backgroundColor: W(0.05), borderWidth: 1, borderColor: W(0.1), color: '#fff', fontSize: 16 };
export const Input = ({ style, ...props }) => <TextInput placeholderTextColor={W(0.4)} {...props} style={[inputBase, style]} />;

// Équivalent d'un <select> : déclencheur + liste modale (fond #1a1a2e comme les <option> d'origine).
export const Select = ({ value, options, onChange, style, placeholder, disabled }) => {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  return (
    <>
      <Pressable onPress={() => !disabled && setOpen(true)} style={[inputBase, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', opacity: disabled ? 0.5 : 1 }, style]}>
        <Text style={{ color: current ? '#fff' : W(0.4), fontSize: 16, flexShrink: 1 }} numberOfLines={1}>{current ? current.label : placeholder || ''}</Text>
        <Feather name="chevron-down" size={16} color={C.purple600} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <View style={styles.selectBox}>
            <ScrollView style={{ maxHeight: 360 }}>
              {options.map((o) => (
                <Pressable key={String(o.value)} onPress={() => { onChange(o.value); setOpen(false); }} style={{ paddingHorizontal: 20, paddingVertical: 14, backgroundColor: o.value === value ? W(0.08) : 'transparent' }}>
                  <Text style={{ color: o.value === value ? C.purple300 : '#fff', fontSize: 16 }}>{o.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </>
  );
};

// ---------- Tableau ----------
// columns: [{ key, title, width, render? }] ; les colonnes se partagent la largeur et défilent horizontalement si l'écran est étroit.
export const Table = ({ columns, rows, keyOf, renderCell, padding = 20, headerPadding, empty, minWidth }) => {
  const total = minWidth || columns.reduce((s, c) => s + (c.width || 140), 0);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator>
      <View style={{ minWidth: total, flexGrow: 1 }}>
        <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: W(0.1) }}>
          {columns.map((c) => (
            <View key={c.key} style={{ flex: c.width || 140, minWidth: c.width || 140, padding: headerPadding ?? padding }}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>{c.title}</Text>
            </View>
          ))}
        </View>
        {rows.length === 0 ? (
          empty
        ) : (
          rows.map((row, i) => (
            <View key={keyOf(row, i)} style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: W(0.05) }}>
              {columns.map((c) => (
                <View key={c.key} style={{ flex: c.width || 140, minWidth: c.width || 140, padding }}>{renderCell(c.key, row, i)}</View>
              ))}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  selectBox: { width: '100%', maxWidth: 420, backgroundColor: '#1a1a2e', borderRadius: 16, borderWidth: 1, borderColor: W(0.1), overflow: 'hidden' },
});

// ---------- Grille (grid-cols-N gap-X) : largeur des cellules mesurée sur le conteneur réel ----------
const GridContext = React.createContext({ cell: 0, gap: 0, cols: 1 });

export const Grid = ({ cols = 1, gap = 16, children, style }) => {
  const { width: winW, isDesktop } = useAdminLayout();
  const [measured, setMeasured] = useState(0);
  // Largeur de secours (fenêtre − sidebar − paddings) tant que la mesure réelle n'est pas arrivée : rien n'est jamais masqué.
  const fallback = Math.max(0, winW - (isDesktop ? SIDEBAR_WIDTH : 0) - 80);
  const w = measured || fallback;
  const cell = Math.floor((w - gap * (cols - 1)) / cols);
  return (
    <GridContext.Provider value={{ cell, gap, cols }}>
      <View onLayout={(e) => setMeasured(Math.floor(e.nativeEvent.layout.width))} style={[{ flexDirection: 'row', flexWrap: 'wrap', gap }, style]}>
        {children}
      </View>
    </GridContext.Provider>
  );
};

// span = col-span-N
export const GridCell = ({ span = 1, children, style }) => {
  const { cell, gap, cols } = React.useContext(GridContext);
  const s = Math.min(span, cols);
  return <View style={[{ width: cell * s + gap * (s - 1) }, style]}>{children}</View>;
};

// ---------- Texte en dégradé (bg-clip-text text-transparent) ----------
export const GradientText = ({ children, colors, style }) => {
  if (Platform.OS === 'web') {
    return (
      <Text style={[style, { color: 'transparent', backgroundImage: `linear-gradient(to right, ${colors.join(', ')})`, WebkitBackgroundClip: 'text', backgroundClip: 'text' }]}>{children}</Text>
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
