import React from 'react';
import { StyleSheet, View } from 'react-native';
import Skeleton from 'react-native-reanimated-skeleton';
import {
  font,
  height,
  margin,
  padding,
  radius,
  verticalScale,
  width,
} from '../../component/Responsive';
import Color from '../../component/Color';

const SliderSkeleton = () => {
  return (
    <Skeleton
      isLoading={true}
      containerStyle={styles.container}
      animationType="shiver"
      animationDirection="horizontalLeft"
      duration={1100}
      boneColor={Color.grayScale2}
      highlightColor={Color.grayScale3}
    >
      {/* Banner Image Placeholder */}
      <View style={styles.carousalView}>
        <View style={styles.sliderImage} />
      </View>

      {/* Title/Caption Placeholder */}
      <View style={styles.bannerTitle} />
    </Skeleton>
  );
};

export default SliderSkeleton;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  carousalView: {
    marginHorizontal: margin(20),
    marginTop: margin(10),
    width: '93%',
    borderRadius: radius(20),
    height: height(160),
    overflow: 'hidden',
  },
  sliderImage: {
    width: '100%',
    height: '100%',
    borderRadius: radius(20),
    backgroundColor: Color.LightGray,
  },
  bannerTitle: {
    width: width(120),
    height: verticalScale(20),
    borderRadius: radius(6),
    backgroundColor: Color.LightGray,
    marginTop: verticalScale(10),
  },
});
