import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import Skeleton from 'react-native-reanimated-skeleton';
import {
  font,
  padding,
  radius,
  scale,
  verticalScale,
  width,
} from '../../component/Responsive';
import Color from '../../component/Color';
import Font from '../../component/Font';

const categoryData = [1, 2, 3, 4, 5];

const CategorySkeletonItem = () => {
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
      <View style={styles.categoryImage} />
      <View style={styles.categoryName} />
    </Skeleton>
  );
};

const CategorySkeleton = () => {
  return (
    <View>
      <FlatList
        data={categoryData}
        horizontal
        keyExtractor={(item, index) => `cat-skel-${index}`}
        renderItem={() => <CategorySkeletonItem />}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

export default CategorySkeleton;

const styles = StyleSheet.create({
  listContent: {
    paddingVertical: verticalScale(10),
  },
  container: {
    marginLeft: scale(10),
    alignItems: 'center',
  },

  categoryImage: {
    width: width(100),
    height: width(100),
    borderRadius: radius(50),
    backgroundColor: Color.LightGray,
    borderWidth: width(2),
    borderColor: Color.LightGray,
  },

  categoryName: {
    width: width(100),
    height: verticalScale(18),
    borderRadius: radius(6),
    backgroundColor: Color.LightGray,
    marginTop: verticalScale(10),
  },

  // (Optional) If you want a heading skeleton too, uncomment:
  // heading: {
  //   width: width(100),
  //   height: verticalScale(20),
  //   borderRadius: radius(6),
  //   backgroundColor: Color.LightGray,
  //   marginTop: verticalScale(10),
  // },
});
