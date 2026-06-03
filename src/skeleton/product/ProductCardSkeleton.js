import React, { useMemo } from 'react';
import { Dimensions, FlatList, StyleSheet, View } from 'react-native';
import Skeleton from 'react-native-reanimated-skeleton';
import {
  height,
  margin,
  padding,
  radius,
  scale,
  verticalScale,
  width,
} from '../../component/Responsive';
import Color from '../../component/Color';

const ProductCardSkeleton = ({
  layout = 'vertical',
  numColumns = 2,
  count = 6,
  showWishlist = true,
  showButton = true,
  contentPadding,
  screenProps,
}) => {
  const data = useMemo(
    () => Array.from({ length: Math.max(1, count) }, (_, i) => i),
    [count],
  );

  const isHorizontal = layout === 'horizontal';
  const { width: screenW } = Dimensions.get('window');

  const gutter = scale(10);
  const containerPad = contentPadding ?? scale(8);

  const itemWidth = useMemo(() => {
    if (isHorizontal) return screenW - containerPad * 2;
    const totalGutters = gutter * (numColumns - 1);
    const totalPad = containerPad * 2;
    return (screenW - totalPad - totalGutters) / numColumns;
  }, [isHorizontal, numColumns, screenW, gutter, containerPad]);

  const imageH = isHorizontal ? width(100) : Math.max(110, itemWidth * 0.8);

  // common animation props
  const skProps = {
    isLoading: true,
    animationType: 'shiver',
    animationDirection: 'horizontalLeft',
    duration: 1100,
    boneColor: Color.grayScale2,
    highlightColor: Color.grayScale3,
  };

  const renderItem = () => {
    if (isHorizontal) {
      // ===== HORIZONTAL / CART STYLE =====
      const rowH =
        screenProps === 'CartScreen'
          ? verticalScale(150)
          : screenProps === 'ShopScreen'
          ? verticalScale(150)
          : verticalScale(120);

      const topRightChipNeeded =
        screenProps === 'CartScreen' || screenProps === 'WishlistScreen';
      const shopCompactActions = screenProps === 'ShopScreen';

      const layoutArray = [
        ...(topRightChipNeeded
          ? [
              {
                key: 'chip',
                width: width(30),
                height: width(30),
                borderRadius: radius(15),
                alignSelf: 'flex-end',
                marginBottom: verticalScale(-30),
              },
            ]
          : [
              {
                key: 'chip',
                width: width(70),
                height: width(23),
                borderRadius: radius(5),
                alignSelf: 'flex-end',
                marginBottom: verticalScale(-20),
              },
            ]),

        {
          key: 'row',
          flexDirection: 'row',
          minHeight: rowH,
          children: [
            {
              key: 'img',
              width: width(100),
              height: width(100),
              borderRadius: radius(8),
              marginRight: scale(12),
              alignSelf: 'center',
            },
            {
              key: 'col',
              children: [
                {
                  key: 't1',
                  width: topRightChipNeeded ? '85%' : '78%',
                  height: verticalScale(14),
                  borderRadius: radius(4),
                  marginBottom: margin(6),
                },
                {
                  key: 't2',
                  width: '62%',
                  height: verticalScale(14),
                  borderRadius: radius(4),
                  marginBottom: margin(6),
                },

                {
                  key: 'm1',
                  width: '48%',
                  height: verticalScale(12),
                  borderRadius: radius(4),
                  marginBottom: margin(4),
                },
                {
                  key: 'm2',
                  width: '60%',
                  height: verticalScale(12),
                  borderRadius: radius(4),
                  marginBottom: margin(4),
                },
                {
                  key: 'm3',
                  width: '66%',
                  height: verticalScale(12),
                  borderRadius: radius(4),
                  marginBottom: margin(6),
                },

                {
                  key: 'pricerow',
                  flexDirection: 'row',
                  marginBottom: margin(8),
                  children: [
                    {
                      key: 'price',
                      width: '28%',
                      height: verticalScale(16),
                      borderRadius: radius(4),
                      marginRight: scale(10),
                    },
                    {
                      key: 'mrp',
                      width: '24%',
                      height: verticalScale(14),
                      borderRadius: radius(4),
                    },
                  ],
                },

                ...(screenProps === 'CartScreen'
                  ? [
                      {
                        key: 'qtyrow',
                        flexDirection: 'row',
                        alignItems: 'center',
                        children: [
                          {
                            key: 'qtylabel',
                            width: width(50),
                            height: verticalScale(16),
                            borderRadius: radius(6),
                            marginRight: scale(10),
                          },
                          {
                            key: 'stepper',
                            flexDirection: 'row',
                            alignItems: 'center',
                            children: [
                              {
                                key: 'minus',
                                width: width(28),
                                height: width(28),
                                borderRadius: radius(14),
                                marginRight: scale(12),
                              },
                              {
                                key: 'count',
                                width: width(40),
                                height: verticalScale(18),
                                borderRadius: radius(8),
                                marginRight: scale(12),
                              },
                              {
                                key: 'plus',
                                width: width(28),
                                height: width(28),
                                borderRadius: radius(14),
                              },
                            ],
                            paddingHorizontal: scale(8),
                            height: height(34),
                            borderRadius: radius(18),
                          },
                        ],
                      },
                    ]
                  : []),
                ...(shopCompactActions
                  ? [
                      {
                        key: 'actions',
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: margin(8),
                        children: [
                          {
                            key: 'wish',
                            width: width(26),
                            height: width(26),
                            borderRadius: radius(13),
                          },
                          {
                            key: 'cart',
                            width: width(32),
                            height: width(32),
                            borderRadius: radius(16),
                          },
                        ],
                      },
                    ]
                  : []),
              ],
            },
          ],
        },
      ];

      return (
        <Skeleton
          {...skProps}
          containerStyle={[
            styles.cartCard,
            {
              width: itemWidth,
              minHeight: rowH,
              padding: padding(10),
              // marginLeft: scale(5),
            },
          ]}
          layout={layoutArray}
        />
      );
    }

    // ===== VERTICAL GRID STYLE =====
    const layoutArray = [
      {
        key: 'img',
        width: '100%',
        height: imageH,
        borderRadius: radius(8),
        // marginBottom: margin(6),
      },

      ...(showWishlist
        ? [
            {
              key: 'wish',
              width: width(26),
              height: width(26),
              borderRadius: radius(13),
              alignSelf: 'flex-end',
              marginTop: verticalScale(-imageH + 8),
              marginRight: scale(8),
              marginBottom: verticalScale(imageH - 8),
            },
          ]
        : []),

      {
        key: 't1',
        width: '88%',
        height: verticalScale(14),
        borderRadius: radius(4),
        marginBottom: margin(6),
        marginTop: verticalScale(-15),
      },
      {
        key: 't2',
        width: '70%',
        height: verticalScale(14),
        borderRadius: radius(4),
        marginBottom: margin(6),
      },

      {
        key: 'm1',
        width: '55%',
        height: verticalScale(12),
        borderRadius: radius(4),
        marginBottom: margin(4),
      },
      {
        key: 'm2',
        width: '65%',
        height: verticalScale(12),
        borderRadius: radius(4),
        marginBottom: margin(4),
      },
      {
        key: 'm3',
        width: '72%',
        height: verticalScale(12),
        borderRadius: radius(4),
        marginBottom: margin(6),
      },

      {
        key: 'pricerow',
        flexDirection: 'row',
        children: [
          {
            key: 'price',
            width: '28%',
            height: verticalScale(16),
            borderRadius: radius(4),
            marginRight: scale(10),
          },
          {
            key: 'mrp',
            width: '24%',
            height: verticalScale(14),
            borderRadius: radius(4),
          },
        ],
        marginBottom: margin(8),
      },

      ...(showButton
        ? [
            {
              key: 'btn',
              width: '100%',
              height: height(30),
              borderRadius: radius(6),
            },
          ]
        : []),
    ];

    return (
      <Skeleton
        {...skProps}
        containerStyle={[styles.card, { width: itemWidth, padding: margin(8) }]}
        layout={layoutArray}
      />
    );
  };

  return (
    <FlatList
      data={data}
      keyExtractor={i => `prod-skel-${i}`}
      renderItem={renderItem}
      // horizontal={isHorizontal}
      numColumns={!isHorizontal ? numColumns : 1}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: containerPad,
        paddingTop: containerPad,
        paddingBottom: containerPad,
      }}
      columnWrapperStyle={
        !isHorizontal && numColumns > 1
          ? { justifyContent: 'space-between', marginBottom: gutter }
          : undefined
      }
      ItemSeparatorComponent={
        isHorizontal
          ? () => <View style={{ height: verticalScale(10) }} />
          : undefined
      }
    />
  );
};

export default ProductCardSkeleton;

const styles = StyleSheet.create({
  card: {
    backgroundColor: Color.White,
    borderRadius: radius(10),
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: scale(2),
  },
  cartCard: {
    backgroundColor: Color.White,
    borderRadius: radius(12),
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: scale(3),
  },
});
