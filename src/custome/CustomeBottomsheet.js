import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import ActionSheet from 'react-native-actions-sheet';
import { margin, padding } from '../component/Responsive';

const CustomeBottomsheet = forwardRef((props, ref) => {
  const sheetRef = useRef(null);

  const {
    // Content props
    children,

    // Styling props
    containerStyle = {},
    indicatorStyle = {},
    backgroundColor = '#FFFFFF',
    indicatorColor = '#E0E0E0',
    indicatorWidth = 60,

    // Behavior props
    gestureEnabled = true,
    closeOnTouchBackdrop = true,
    closeOnPressBack = true,
    keyboardHandlerEnabled = true,

    // Animation props
    springOffset = 100,
    elevation = 5,
    initialOffsetFromBottom = 1,

    // Callback props
    onClose = () => {},
    onOpen = () => {},
    onPositionChanged = () => {},

    // Custom props
    snapPoints = [100],
    enabledGestureInteraction = true,
    enabledContentGestureInteraction = true,
    enabledContentTapInteraction = true,
    enabledManualSnapping = false,

    // Header props
    headerAlwaysVisible = false,
    customHeaderComponent = null,

    // Additional customization
    overdrawEnabled = true,
    drawUnderStatusBar = false,
    statusBarTranslucent = false,

    ...otherProps
  } = props;

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    show: () => sheetRef.current?.show(),
    hide: () => sheetRef.current?.hide(),
    snapToOffset: offset => sheetRef.current?.snapToOffset(offset),
    snapToIndex: index => sheetRef.current?.snapToIndex(index),
  }));

  const defaultIndicatorStyle = {
    backgroundColor: indicatorColor,
    width: indicatorWidth,
    height: 4,
    borderRadius: 2,
    marginVertical: 8,
  };

  const defaultContainerStyle = {
    backgroundColor: backgroundColor,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingBottom: 20,
  };

  return (
    <ActionSheet
      ref={sheetRef}
      gestureEnabled={gestureEnabled}
      closeOnTouchBackdrop={closeOnTouchBackdrop}
      closeOnPressBack={closeOnPressBack}
      keyboardHandlerEnabled={keyboardHandlerEnabled}
      springOffset={springOffset}
      elevation={elevation}
      initialOffsetFromBottom={initialOffsetFromBottom}
      snapPoints={snapPoints}
      enabledGestureInteraction={enabledGestureInteraction}
      enabledContentGestureInteraction={enabledContentGestureInteraction}
      enabledContentTapInteraction={enabledContentTapInteraction}
      enabledManualSnapping={enabledManualSnapping}
      headerAlwaysVisible={headerAlwaysVisible}
      overdrawEnabled={overdrawEnabled}
      drawUnderStatusBar={drawUnderStatusBar}
      statusBarTranslucent={statusBarTranslucent}
      indicatorStyle={[defaultIndicatorStyle, indicatorStyle]}
      containerStyle={[defaultContainerStyle, containerStyle]}
      onClose={onClose}
      onOpen={onOpen}
      onPositionChanged={onPositionChanged}
      {...otherProps}
    >
      {customHeaderComponent && (
        <View style={styles.headerContainer}>{customHeaderComponent}</View>
      )}

      <View style={styles.contentContainer}>{children}</View>
    </ActionSheet>
  );
});

const styles = StyleSheet.create({
  headerContainer: {
    paddingVertical: padding(10),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    marginBottom: margin(10),
  },
  contentContainer: {},
});

export default CustomeBottomsheet;
