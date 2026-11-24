// Button with a springy press animation.
import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { COLORS } from '../constants/theme';

type Variant = 'primary' | 'danger' | 'ghost';

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function GameButton({ title, onPress, variant = 'primary', disabled, small, style }: Props) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => (scale.value = withSpring(0.92, { damping: 15, stiffness: 400 }))}
      onPressOut={() => (scale.value = withSpring(1, { damping: 12, stiffness: 300 }))}
      style={[
        styles.base,
        small && styles.small,
        styles[variant],
        disabled && styles.disabled,
        animated,
        style,
      ]}
    >
      <Text style={[styles.text, small && styles.smallText, variant === 'primary' ? styles.darkText : styles.lightText]}>
        {title}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 15,
    paddingHorizontal: 26,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 12 },
  primary: {
    backgroundColor: COLORS.yellow,
    shadowColor: COLORS.yellow,
    shadowOpacity: 0.6,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  danger: {
    backgroundColor: COLORS.red,
    shadowColor: COLORS.red,
    shadowOpacity: 0.6,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  ghost: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderWidth: 1.5,
    borderColor: COLORS.yellow,
  },
  disabled: { opacity: 0.4 },
  text: { fontSize: 17, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase' },
  smallText: { fontSize: 13 },
  darkText: { color: '#1A1200' },
  lightText: { color: COLORS.text },
});
