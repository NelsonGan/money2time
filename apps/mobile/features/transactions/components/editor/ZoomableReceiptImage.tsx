import { Image } from 'expo-image';
import React, { useCallback, useEffect, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDecay,
  withTiming,
} from 'react-native-reanimated';

import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import {
  clampReceiptTranslate,
  clampReceiptZoom,
  containedSize,
  DOUBLE_TAP_RECEIPT_ZOOM,
  MIN_RECEIPT_PINCH_ZOOM,
  MIN_RECEIPT_ZOOM,
  receiptPanLimit,
  type Size,
  translateForZoom,
} from '~/utils/receiptZoom';

const SETTLE_MS = 220;

const styles = StyleSheet.create({
  root: { flex: 1, width: '100%' },
  viewer: { flex: 1, width: '100%', overflow: 'hidden' },
  image: { flex: 1, width: '100%' },
});

interface ZoomableReceiptImageProps {
  fileUri: string;
  onError: () => void;
  /** Keeps every pixel rather than the screen's worth, so small print stays sharp zoomed in. */
  fullResolution?: boolean;
}

/**
 * A receipt photo in the full-screen viewer that the user can pinch to zoom
 * (about their fingers, up to 5x), drag around once zoomed, and double-tap to
 * zoom in on a spot or back out. Mount it keyed by the file, so a replaced or
 * cropped receipt opens at 1x.
 */
export function ZoomableReceiptImage({
  fileUri,
  onError,
  fullResolution = false,
}: ZoomableReceiptImageProps) {
  const [viewer, setViewer] = useState<Size>({ width: 0, height: 0 });
  const [imageSize, setImageSize] = useState<Size | null>(null);
  const content = containedSize(viewer, imageSize);
  const viewerWidth = viewer.width;
  const viewerHeight = viewer.height;
  const contentWidth = content.width;
  const contentHeight = content.height;

  const zoom = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const startZoom = useSharedValue(1);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const startFocalX = useSharedValue(0);
  const startFocalY = useSharedValue(0);
  const panStartX = useSharedValue(0);
  const panStartY = useSharedValue(0);
  const pinching = useSharedValue(false);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setViewer((previous) =>
      previous.width === width && previous.height === height ? previous : { width, height },
    );
  }, []);

  // The pan limits move when the photo's size arrives or the viewer is
  // resized (a fold, a rotation): pull a zoomed photo back inside them, so no
  // gap opens at an edge.
  useEffect(() => {
    const next = clampReceiptTranslate(
      { x: translateX.value, y: translateY.value },
      { width: viewerWidth, height: viewerHeight },
      { width: contentWidth, height: contentHeight },
      zoom.value,
    );
    translateX.value = next.x;
    translateY.value = next.y;
  }, [viewerWidth, viewerHeight, contentWidth, contentHeight, translateX, translateY, zoom]);

  // Off until the photo is measured: limits worked out against the whole
  // viewer would let a zoomed photo sit off-centre once its size is known.
  const gesturesEnabled = imageSize != null;

  const pinch = Gesture.Pinch()
    .enabled(gesturesEnabled)
    .onStart((event) => {
      pinching.value = true;
      startZoom.value = zoom.value;
      startX.value = translateX.value;
      startY.value = translateY.value;
      startFocalX.value = event.focalX - viewerWidth / 2;
      startFocalY.value = event.focalY - viewerHeight / 2;
    })
    .onUpdate((event) => {
      const viewerSize = { width: viewerWidth, height: viewerHeight };
      const contentSize = { width: contentWidth, height: contentHeight };
      const nextZoom = clampReceiptZoom(startZoom.value * event.scale, MIN_RECEIPT_PINCH_ZOOM);
      const next = clampReceiptTranslate(
        translateForZoom(
          { x: startX.value, y: startY.value },
          startZoom.value,
          { x: startFocalX.value, y: startFocalY.value },
          { x: event.focalX - viewerWidth / 2, y: event.focalY - viewerHeight / 2 },
          nextZoom,
        ),
        viewerSize,
        contentSize,
        nextZoom,
      );
      zoom.value = nextZoom;
      translateX.value = next.x;
      translateY.value = next.y;
    })
    .onFinalize(() => {
      pinching.value = false;
    })
    .onEnd(() => {
      // Pinched out past 1x: spring back to the whole receipt.
      if (zoom.value < MIN_RECEIPT_ZOOM) {
        zoom.value = withTiming(MIN_RECEIPT_ZOOM, { duration: SETTLE_MS });
        translateX.value = withTiming(0, { duration: SETTLE_MS });
        translateY.value = withTiming(0, { duration: SETTLE_MS });
      }
    });

  // One finger only: a two-finger drag is the pinch's, which moves the photo
  // with the fingers itself.
  const pan = Gesture.Pan()
    .enabled(gesturesEnabled)
    .maxPointers(1)
    .onStart(() => {
      panStartX.value = translateX.value;
      panStartY.value = translateY.value;
    })
    .onUpdate((event) => {
      if (pinching.value) {
        // The pinch moves the photo; carry on from wherever it leaves it.
        panStartX.value = translateX.value - event.translationX;
        panStartY.value = translateY.value - event.translationY;
        return;
      }
      const next = clampReceiptTranslate(
        { x: panStartX.value + event.translationX, y: panStartY.value + event.translationY },
        { width: viewerWidth, height: viewerHeight },
        { width: contentWidth, height: contentHeight },
        zoom.value,
      );
      translateX.value = next.x;
      translateY.value = next.y;
    })
    .onEnd((event, success) => {
      // Not when a second finger cancelled the drag (Android), or a pinch owns
      // the photo: the fingers' speed there is the pinch's, not a flick.
      if (!success || pinching.value) return;
      // A flick keeps the photo gliding, stopping at its edges.
      const limit = receiptPanLimit(
        { width: viewerWidth, height: viewerHeight },
        { width: contentWidth, height: contentHeight },
        zoom.value,
      );
      translateX.value = withDecay({ velocity: event.velocityX, clamp: [-limit.x, limit.x] });
      translateY.value = withDecay({ velocity: event.velocityY, clamp: [-limit.y, limit.y] });
    });

  const doubleTap = Gesture.Tap()
    .enabled(gesturesEnabled)
    .numberOfTaps(2)
    .onEnd((event, success) => {
      if (!success) return;
      if (zoom.value > MIN_RECEIPT_ZOOM) {
        zoom.value = withTiming(MIN_RECEIPT_ZOOM, { duration: SETTLE_MS });
        translateX.value = withTiming(0, { duration: SETTLE_MS });
        translateY.value = withTiming(0, { duration: SETTLE_MS });
        return;
      }
      const focal = { x: event.x - viewerWidth / 2, y: event.y - viewerHeight / 2 };
      const next = clampReceiptTranslate(
        translateForZoom({ x: 0, y: 0 }, 1, focal, focal, DOUBLE_TAP_RECEIPT_ZOOM),
        { width: viewerWidth, height: viewerHeight },
        { width: contentWidth, height: contentHeight },
        DOUBLE_TAP_RECEIPT_ZOOM,
      );
      zoom.value = withTiming(DOUBLE_TAP_RECEIPT_ZOOM, { duration: SETTLE_MS });
      translateX.value = withTiming(next.x, { duration: SETTLE_MS });
      translateY.value = withTiming(next.y, { duration: SETTLE_MS });
    });

  const gesture = Gesture.Race(doubleTap, Gesture.Simultaneous(pinch, pan));

  const imageStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: zoom.value },
    ],
  }));

  return (
    // A modal is its own native root: it does not inherit the app's gesture root.
    <GestureHandlerRootView style={styles.root}>
      <GestureDetector gesture={gesture}>
        <View style={styles.viewer} onLayout={handleLayout} collapsable={false}>
          <Animated.View style={[styles.image, imageStyle]}>
            <Image
              {...REPLAY_PRIVATE}
              source={{ uri: fileUri }}
              style={styles.image}
              contentFit="contain"
              allowDownscaling={!fullResolution}
              onLoad={(event) => {
                const { width, height } = event.source;
                if (width > 0 && height > 0) setImageSize({ width, height });
              }}
              onError={onError}
            />
          </Animated.View>
        </View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}
