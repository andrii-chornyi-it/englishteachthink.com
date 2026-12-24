import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  View,
  Text,
  AccessibilityInfo,
  Platform,
} from "react-native";
import * as Haptics from "expo-haptics";
import { tones, pale, type Task } from "./course";
export const yes = "#08783D",
  no = "#C82435";
export function useMotion() {
  const [active, set] = useState(true);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((x) => {
        if (mounted) set(!x);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", (x) =>
      set(!x),
    );
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);
  return active;
}
export function reaction(ok: boolean) {
  if (Platform.OS !== "web")
    Haptics.notificationAsync(
      ok
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error,
    ).catch(() => {});
}
export function Shake({
  on,
  children,
}: {
  on: boolean;
  children: React.ReactNode;
}) {
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!on) {
      x.setValue(0);
      return;
    }
    const seq = Animated.sequence(
      [-6, 6, -4, 4, -2, 0].map((toValue) =>
        Animated.timing(x, { toValue, duration: 48, useNativeDriver: false }),
      ),
    );
    seq.start();
    return () => seq.stop();
  }, [on]);
  return (
    <Animated.View
      style={{
        transform: [
          { translateX: x },
          {
            skewX: x.interpolate({
              inputRange: [-6, 6],
              outputRange: ["-3deg", "3deg"],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}
export function Blocks({ t, animate }: { t: Task; animate: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!animate) return;
    const a = Animated.timing(v, {
      toValue: 1,
      duration: 1150,
      useNativeDriver: false,
    });
    a.start();
    return () => a.stop();
  }, [animate]);
  const color = t.kind ?? 2;
  return (
    <View style={{ gap: 8 }}>
      {t.parts && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {t.parts.map((w, i) => {
            const at = 0.18 + i * 0.26;
            const main = i === 1 || t.topic === "link";
            return (
              <Animated.View
                key={i}
                style={{
                  padding: 10,
                  backgroundColor: main ? pale[color] : "#E5EBF1",
                  borderBottomWidth: 3,
                  borderColor: main ? tones[color] : "#99ABBB",
                  transform: [
                    {
                      translateY: v.interpolate({
                        inputRange: [0, at - 0.14, at, at + 0.15, 1],
                        outputRange: [0, 0, -5, 0, 0],
                      }),
                    },
                  ],
                }}
              >
                <Text
                  style={{ fontWeight: "700", fontSize: 19, color: "#162435" }}
                >
                  {w}
                </Text>
              </Animated.View>
            );
          })}
        </View>
      )}
      {animate && (
        <View
          pointerEvents="none"
          style={{ position: "absolute", top: 0, width: "100%" }}
        >
          {Array.from({ length: 13 }, (_, i) => (
            <Animated.View
              key={i}
              style={{
                position: "absolute",
                left: (5 + i * 7 + "%") as any,
                width: 5,
                height: 9,
                backgroundColor: [...tones, "#FF7635"][i % 4],
                opacity: v.interpolate({
                  inputRange: [0, 0.12, 0.55, 0.88],
                  outputRange: [0, 1, 0.9, 0],
                  extrapolate: "clamp",
                }),
                transform: [
                  {
                    translateY: v.interpolate({
                      inputRange: [0, 0.28, 1],
                      outputRange: [0, -30 - (i % 4) * 8, 50],
                    }),
                  },
                  {
                    rotate: v.interpolate({
                      inputRange: [0, 1],
                      outputRange: ["0deg", i % 2 ? "300deg" : "-280deg"],
                    }),
                  },
                ],
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
}
