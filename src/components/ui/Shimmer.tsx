import React, { useEffect } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export const Shimmer: React.FC<{ style?: ViewStyle }> = ({ style }) => {
  const animatedValue = new Animated.Value(0);

  useEffect(() => {
    Animated.loop(
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const transform = [{ translateX: animatedValue.interpolate({ inputRange: [0, 1], outputRange: [-120, 120] }) }];

  return (
    <View style={[styles.wrapper, style]}>
      <LinearGradient
        colors={["rgba(255,255,255,0.05)", "rgba(255,255,255,0.12)", "rgba(255,255,255,0.05)"]}
        start={[0, 0.5]}
        end={[1, 0.5]}
        style={{ flex: 1 }}
      >
        <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, transform }} />
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 6,
  },
});

export default Shimmer;
