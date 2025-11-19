import React from 'react';
import { View, StyleSheet, LayoutChangeEvent } from 'react-native';
import Animated, { useSharedValue, useDerivedValue, useAnimatedStyle, withTiming, withDelay, runOnJS } from 'react-native-reanimated';

type ConfettiProps = {
  visible: boolean;
  onComplete?: () => void;
  count?: number;
  color?: string;
  origin?: { x: number; y: number } | null;
};

const random = (min: number, max: number) => Math.random() * (max - min) + min;

const ConfettiPiece: React.FC<{ idx: number; origin: { x: number; y: number }; color: string; onDone?: () => void }> = ({ idx, origin, color, onDone }) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` }
    ],
    opacity: opacity.value
  }));

  React.useEffect(() => {
    // launch animation with random params
    const angle = random(-60, 60);
    const dist = random(80, 160);
    const endX = Math.cos((angle * Math.PI) / 180) * dist;
    const endY = -Math.abs(Math.sin((angle * Math.PI) / 180)) * dist;
    const spin = random(-240, 240);

    translateX.value = withTiming(endX, { duration: 700 + idx * 10 });
    translateY.value = withTiming(endY, { duration: 700 + idx * 10 });
    rotate.value = withTiming(spin, { duration: 700 + idx * 10 });
    opacity.value = withDelay(600 + idx * 20, withTiming(0, { duration: 220 }));

    const doneTimer = setTimeout(() => { if (onDone) onDone(); }, 980 + idx * 10);
    return () => clearTimeout(doneTimer);
  }, []);

  return <Animated.View style={[styles.piece, style, { backgroundColor: color }]} />;
};

export const Confetti: React.FC<ConfettiProps> = ({ visible, onComplete, count = 14, color = '#fff', origin = null }) => {
  const [containerOrigin, setContainerOrigin] = React.useState({ x: 0, y: 0 });

  React.useEffect(() => {
    if (visible) {
      // fire onComplete after a short delay so consumer can hide the confetti
      const t = setTimeout(() => onComplete && onComplete(), 900);
      return () => clearTimeout(t);
    }
  }, [visible]);

  if (!visible) return null;

  const defaultOrigin = origin ?? { x: 28, y: -8 };

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={{ position: 'absolute', left: defaultOrigin.x, top: defaultOrigin.y }}>
        {new Array(count).fill(0).map((_, i) => (
          <ConfettiPiece key={i} idx={i} origin={defaultOrigin} color={color} onDone={i === count - 1 ? onComplete : undefined} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  piece: {
    width: 8,
    height: 14,
    borderRadius: 2,
    margin: 2,
    position: 'absolute',
  },
});

export default Confetti;
