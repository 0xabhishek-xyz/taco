import { useEffect } from 'react';
import { Dimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import type { Transaction } from '@lib/db/schema';

const { width: SCREEN_W } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_W * 0.25;
const ROTATION_RANGE = 8; // degrees max

interface Props {
  cards: Transaction[];
  renderCard: (txn: Transaction) => React.ReactNode;
  onSwipeRight(txn: Transaction): void;
  onSwipeLeft(txn: Transaction): void;
}

/**
 * S2 — side-fan stack. Up to 3 cards visible; under-cards slightly rotated.
 *
 * Top card has the pan gesture. Swipe right → onSwipeRight; left → onSwipeLeft.
 * Below threshold: spring back to center.
 *
 * Reanimated 3 worklets; useSharedValue for translateX/rotation.
 */
export function CardStack({ cards, renderCard, onSwipeRight, onSwipeLeft }: Props) {
  const tx = useSharedValue(0);
  const visible = cards.slice(0, 3); // never render more than 3 deep

  // Reset the shared value when the top card changes (after swipe-off completes).
  const topId = visible[0]?.id;
  useEffect(() => {
    tx.value = 0;
  }, [topId, tx]);

  const top = visible[0];
  const second = visible[1];
  const third = visible[2];

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      tx.value = e.translationX;
    })
    .onEnd((e) => {
      const goRight = tx.value > SWIPE_THRESHOLD;
      const goLeft = tx.value < -SWIPE_THRESHOLD;
      if (goRight && top) {
        tx.value = withTiming(SCREEN_W * 1.5, { duration: 280 }, () => {
          runOnJS(onSwipeRight)(top);
        });
      } else if (goLeft && top) {
        tx.value = withTiming(-SCREEN_W * 1.5, { duration: 280 }, () => {
          runOnJS(onSwipeLeft)(top);
        });
      } else {
        tx.value = withSpring(0, { damping: 18, stiffness: 200 });
      }
      // velocity used for naturalness
      void e.velocityX;
    });

  const topStyle = useAnimatedStyle(() => {
    const rotate = interpolate(tx.value, [-SCREEN_W, 0, SCREEN_W], [-ROTATION_RANGE, 0, ROTATION_RANGE]);
    return {
      transform: [{ translateX: tx.value }, { rotate: `${rotate}deg` }],
    };
  });

  const secondStyle = useAnimatedStyle(() => {
    // As the top moves, the second card scales up + opacity rises
    const scale = interpolate(
      Math.abs(tx.value),
      [0, SWIPE_THRESHOLD],
      [0.96, 1],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      Math.abs(tx.value),
      [0, SWIPE_THRESHOLD],
      [0.85, 1],
      Extrapolation.CLAMP,
    );
    return {
      transform: [{ scale }, { rotate: '-2.5deg' }, { translateY: 4 }],
      opacity,
    };
  });

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      {/* Render from back to front */}
      {third ? (
        <Animated.View
          key={`third-${third.id}`}
          style={{
            position: 'absolute',
            width: '100%',
            transform: [{ scale: 0.91 }, { rotate: '1.5deg' }, { translateY: 8 }],
            opacity: 0.65,
          }}
          pointerEvents="none"
        >
          {renderCard(third)}
        </Animated.View>
      ) : null}

      {second ? (
        <Animated.View
          key={`second-${second.id}`}
          style={[
            {
              position: 'absolute',
              width: '100%',
            },
            secondStyle,
          ]}
          pointerEvents="none"
        >
          {renderCard(second)}
        </Animated.View>
      ) : null}

      {top ? (
        <GestureDetector gesture={pan}>
          <Animated.View
            key={`top-${top.id}`}
            style={[{ position: 'absolute', width: '100%' }, topStyle]}
          >
            {renderCard(top)}
          </Animated.View>
        </GestureDetector>
      ) : null}
    </View>
  );
}
