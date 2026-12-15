
import { useEffect, useRef } from "react";
import { Animated, ViewStyle } from "react-native";

type SkeletonProps = {
  className?: string;
  style?: ViewStyle;
};

export default function Skeleton({
  className = "",
  style,
}: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      className={`bg-[#E5E9E1] ${className}`}
      style={[{ opacity }, style]}
    />
  );
}
