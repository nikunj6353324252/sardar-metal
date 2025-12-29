import React from 'react';
import { StyleSheet, View } from 'react-native';
import Skeleton from 'react-native-reanimated-skeleton';
import { verticalScale } from '../../component/Responsive';
import Color from '../../component/Color';

const ProductDetailSkeleton = ({ isLoading }) => {
  return (
    <View style={styles.wrap}>
      <Skeleton
        isLoading={isLoading}
        containerStyle={styles.container}
        // Shimmer “skeleton-content” style API (inspired by alexZajac’s lib)
        // You can tweak colors + speed
        animationType="shiver"
        animationDirection="horizontalLeft"
        duration={1200}
        boneColor={Color.grayScale2}
        highlightColor={Color.grayScale3}
        layout={[
          {
            key: 'img',
            width: '100%',
            height: verticalScale(300),
            borderRadius: 12,
            marginBottom: 16,
          },

          // Title lines
          {
            key: 't1',
            width: '92%',
            height: 20,
            borderRadius: 6,
            marginBottom: 10,
          },
          {
            key: 't2',
            width: '82%',
            height: 20,
            borderRadius: 6,
            marginBottom: 10,
          },
          {
            key: 't3',
            width: '65%',
            height: 20,
            borderRadius: 6,
            marginBottom: 16,
          },

          // Price
          {
            key: 'price',
            width: 100,
            height: 24,
            borderRadius: 6,
            marginBottom: 14,
          },

          // Action icons (approximate placement on the right)
          {
            key: 'fav',
            width: 34,
            height: 34,
            borderRadius: 17,
            alignSelf: 'flex-end',
            marginBottom: 8,
          },
          {
            key: 'share',
            width: 34,
            height: 34,
            borderRadius: 17,
            alignSelf: 'flex-end',
            marginBottom: 18,
          },

          // Add to Cart button
          {
            key: 'btn',
            width: '100%',
            height: 52,
            borderRadius: 26,
            marginTop: 6,
          },
        ]}
      />
    </View>
  );
};

export default ProductDetailSkeleton;

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingTop: 12 },
  container: { width: '100%' },
});
