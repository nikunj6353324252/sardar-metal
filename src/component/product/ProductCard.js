import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Text,
  StyleSheet,
  Pressable,
  View,
  TextInput,
  Easing,
  Platform,
  Animated as RNAnimated,
} from 'react-native';
import {
  font,
  height,
  margin,
  padding,
  radius,
  scale,
  verticalScale,
  width,
} from '../../component/Responsive';
import Color from '../Color';
import Font from '../Font';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useSettingsDetail } from '../../context/MobileSettingContext';
import { Shadow } from 'react-native-shadow-2';
import moment from 'moment';
import ReAnimated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withRepeat,
  interpolateColor,
} from 'react-native-reanimated';

import { strings } from '../../language/strings';
import CustomDropDown from '../../custome/CustomeDropdown';

const ReAnimatedPressable = ReAnimated.createAnimatedComponent(Pressable);
const ReAnimatedText = ReAnimated.createAnimatedComponent(Text);
const ReAnimatedView = ReAnimated.createAnimatedComponent(View);

// ⚠️ keeping 'Cartoon' to match your existing usage
const data = [{ name: 'Piece' }, { name: 'Box' }, { name: 'Cartoon' }];

const ProductCard = ({
  item,
  image,
  orderNumber,
  title,
  productCode,
  category,
  subCategory,
  price,
  priceOnly,
  mrp,
  stock,
  orderDate,
  orderStatus,
  statusColor,
  onPress,
  addToCart,
  onQuantityChange,
  onDelete,
  onWishlist,
  isWishlist,
  initialQuantity = 1,
  initialQuantityGroup = 'Piece', // 'Piece' | 'Box' | 'Cartoon'
  showQuantityControls = false,
  showDeleteButton = false,
  showWishlistIcon = false,
  isHorizontal = false,
  useCompactActions = false,
  titleNumberOfLines,
  horizontalContentStyle,
  containerStyle = {},
  imageStyle = {},
  titleStyle = {},
  priceStyle = {},
  mrpStyle = {},
  mrpAsPriceStyle = {},
  productCodeStyle = {},
  categoryStyle = {},
  subCategoryStyle = {},
  screen,
  varient,
  children,
}) => {
  const isFocused = useIsFocused();
  const navigation = useNavigation();

  // quantity is always the number in the CURRENT selected unit (Piece/Box/Cartoon)
  const [quantity, setQuantity] = useState(Number(initialQuantity) || 0);
  const [baseW, setBaseW] = useState(null);
  const [adding, setAdding] = useState(false);
  const [quantityGroup, setQuantityGroup] = useState(initialQuantityGroup); // 'Piece' | 'Box' | 'Cartoon'

  const isVertical = !isHorizontal;

  // ===== Reanimated shared values (spinner/check/bg) =====
  const btnWidth = useSharedValue(0);
  const btnRadius = useSharedValue(radius(5));
  const btnBgPhase = useSharedValue(0); // 0 = theme, 1 = success green
  const labelOpacity = useSharedValue(1);
  const spinnerOpacity = useSharedValue(0);
  const spinnerRot = useSharedValue(0);
  const checkScale = useSharedValue(0);

  const { hidePrice } = useSettingsDetail();

  // ===== Variant helpers (handles both old + new shapes) =====
  const variantOptions = useMemo(() => {
    if (!varient) return [];

    if (Array.isArray(varient.options) && varient.options.length > 0) {
      return varient.options;
    }

    if (varient.name && varient.value) {
      return [{ name: varient.name, value: varient.value }];
    }

    return [];
  }, [varient]);

  const variantLabel = useMemo(
    () =>
      variantOptions.length > 0
        ? variantOptions.map(o => `${o.name}: ${o.value}`).join(' • ')
        : '',
    [variantOptions],
  );

  const hasVariantInfo = !!variantLabel || !!varient?.sku;

  // ===== Reanimated animated styles (HORIZONTAL button) =====
  const processBtnStyle = useAnimatedStyle(() => ({
    width: btnWidth.value,
    borderRadius: btnRadius.value,
    backgroundColor: interpolateColor(
      btnBgPhase.value,
      [0, 1],
      [Color.theme1, '#22c55e'],
    ),
  }));

  const plusBgStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      btnBgPhase.value,
      [0, 1],
      [Color.theme1, '#22c55e'],
    ),
  }));

  const labelStyle = useAnimatedStyle(() => ({ opacity: labelOpacity.value }));
  const spinnerStyle = useAnimatedStyle(() => ({
    opacity: spinnerOpacity.value,
    transform: [{ rotate: `${spinnerRot.value}deg` }],
  }));
  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    opacity: checkScale.value,
  }));

  // ===== React Native Animated (mount/press/heart bounce/parallax) =====
  const mount = useRef(new RNAnimated.Value(0)).current;
  const pressScale = useRef(new RNAnimated.Value(1)).current;
  const heartScale = useRef(new RNAnimated.Value(1)).current;

  const elev = mount.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 3],
  });

  const staggerDelay = useMemo(() => {
    const base = 40;
    const seed = Number(String(item?.id || 0).slice(-2)) || 0;
    return (seed % 6) * base;
  }, [item?.id]);

  const imgScale = mount.interpolate({
    inputRange: [0, 1],
    outputRange: [0.98, 1],
  });

  useEffect(() => {
    RNAnimated.timing(mount, {
      toValue: 1,
      duration: 100,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
      // delay: staggerDelay + 80,
    }).start();
  }, [mount, staggerDelay]);

  const onPressInAnim = () => {
    RNAnimated.spring(pressScale, {
      toValue: 0.97,
      stiffness: 240,
      damping: 22,
      mass: 0.8,
      useNativeDriver: true,
    }).start();
  };

  const onPressOutAnim = () => {
    RNAnimated.spring(pressScale, {
      toValue: 1,
      stiffness: 220,
      damping: 16,
      mass: 0.8,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    if (isWishlist == null) return;
    RNAnimated.sequence([
      RNAnimated.spring(heartScale, {
        toValue: 1.15,
        stiffness: 300,
        damping: 12,
        mass: 0.7,
        useNativeDriver: true,
      }),
      RNAnimated.spring(heartScale, {
        toValue: 1,
        stiffness: 260,
        damping: 14,
        mass: 0.8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isWishlist]);

  // Reset quantity & group when initial props / focus change
  useEffect(() => {
    setQuantity(Number(initialQuantity) || 0);
    setQuantityGroup(initialQuantityGroup);
  }, [initialQuantity, initialQuantityGroup, isFocused]);

  const handleQuantityIncrease = () => {
    const newQuantity = Number(quantity) + 1;
    setQuantity(newQuantity);
    onQuantityChange && onQuantityChange(newQuantity, quantityGroup);
  };

  const handleQuantityDecrease = () => {
    if (Number(quantity) > 1) {
      const newQuantity = Number(quantity) - 1;
      setQuantity(newQuantity);
      onQuantityChange && onQuantityChange(newQuantity, quantityGroup);
    }
  };

  const handleDelete = () => onDelete && onDelete();
  const handleWishlist = () => onWishlist && onWishlist();

  const cardStyles = isHorizontal
    ? [styles.card, styles.horizontalCard, containerStyle]
    : [styles.card, styles.verticalCard, containerStyle];

  const imageStyles = isHorizontal
    ? [styles.image, styles.horizontalImage, imageStyle]
    : [styles.image, styles.verticalImage, imageStyle];

  const contentStyles = isHorizontal
    ? [styles.horizontalContent, horizontalContentStyle]
    : styles.verticalContent;

  const cartButtonStyles = isHorizontal
    ? styles.horizontalCartButton
    : styles.verticalCartButton;

  const animatedContainerStyle = {
    transform: [
      {
        translateY: mount.interpolate({
          inputRange: [0, 1],
          outputRange: [14, 0],
        }),
      },
      { scale: pressScale },
    ],
    opacity: mount,
    ...(Platform.OS === 'ios'
      ? {
          shadowOpacity: mount.interpolate({
            inputRange: [0, 1],
            outputRange: [0.04, 0.12],
          }),
          shadowRadius: mount.interpolate({
            inputRange: [0, 1],
            outputRange: [3, 10],
          }),
        }
      : {}),
  };

  // ===== Helpers for unit conversion =====
  const getUnitsPer = group => {
    const boxesPerCarton = Number(item?.product?.boxes_per_carton) || 0;
    const unitsPerBox = Number(item?.product?.units_per_box) || 0;

    if (group === 'Piece') return 1;

    if (group === 'Box') {
      return unitsPerBox > 0 ? unitsPerBox : 1;
    }

    if (group === 'Cartoon') {
      if (boxesPerCarton > 0 && unitsPerBox > 0) {
        return boxesPerCarton * unitsPerBox;
      }
      if (unitsPerBox > 0) return unitsPerBox;
      return 1;
    }

    return 1;
  };

  // ===== HORIZONTAL: Add-to-cart flow =====
  const onAddToCartPress = async () => {
    if (adding || !baseW) return;
    setAdding(true);

    btnBgPhase.value = 0;
    checkScale.value = 0;
    spinnerOpacity.value = 0;
    labelOpacity.value = 1;

    const BTN_H = height(50);

    labelOpacity.value = withTiming(0, { duration: 120 });
    btnWidth.value = withTiming(BTN_H, { duration: 240 });
    btnRadius.value = withTiming(BTN_H / 2, { duration: 240 }, () => {
      spinnerOpacity.value = withTiming(1, { duration: 80 });
      spinnerRot.value = 0;
      spinnerRot.value = withRepeat(withTiming(360, { duration: 800 }), -1);
    });

    const res = (await (addToCart
      ? addToCart()
      : Promise.resolve({ status: true }))) || { status: true };

    if (res?.status) {
      spinnerOpacity.value = withTiming(0, { duration: 120 });
      btnBgPhase.value = withTiming(1, { duration: 200 });
      checkScale.value = withSpring(1, { damping: 10, stiffness: 220 });

      setTimeout(() => {
        checkScale.value = withTiming(0, { duration: 120 });
        btnBgPhase.value = withTiming(0, { duration: 200 });
        btnWidth.value = withTiming(baseW, { duration: 260 });
        btnRadius.value = withTiming(radius(5), { duration: 260 });
        labelOpacity.value = withTiming(1, { duration: 140 });
        setAdding(false);
      }, 700);
    } else {
      spinnerOpacity.value = withTiming(0, { duration: 100 });
      btnWidth.value = withTiming(baseW, { duration: 220 });
      btnRadius.value = withTiming(radius(5), { duration: 220 });
      labelOpacity.value = withTiming(1, { duration: 140 });
      setAdding(false);
    }
  };

  // ===== VERTICAL: plus-circle with same animation =====
  const onAddToCartPressVertical = async () => {
    if (adding) return;
    setAdding(true);

    btnBgPhase.value = 0;
    checkScale.value = 0;
    spinnerOpacity.value = 0;
    labelOpacity.value = 1;

    labelOpacity.value = withTiming(0, { duration: 120 });
    spinnerOpacity.value = withTiming(1, { duration: 80 });
    spinnerRot.value = 0;
    spinnerRot.value = withRepeat(withTiming(360, { duration: 800 }), -1);

    const res = (await (addToCart
      ? addToCart()
      : Promise.resolve({ status: true }))) || { status: true };

    if (res?.status) {
      spinnerOpacity.value = withTiming(0, { duration: 120 });
      btnBgPhase.value = withTiming(1, { duration: 200 });
      checkScale.value = withSpring(1, { damping: 10, stiffness: 220 });

      setTimeout(() => {
        checkScale.value = withTiming(0, { duration: 120 });
        btnBgPhase.value = withTiming(0, { duration: 200 });
        labelOpacity.value = withTiming(1, { duration: 140 });
        setAdding(false);
      }, 700);
    } else {
      spinnerOpacity.value = withTiming(0, { duration: 100 });
      labelOpacity.value = withTiming(1, { duration: 140 });
      setAdding(false);
    }
  };

  const renderCompactWishlistAction = () => {
    if (!isHorizontal || !useCompactActions || !showWishlistIcon) return null;

    return (
      <Pressable onPress={handleWishlist} style={styles.compactWishlistButton}>
        <RNAnimated.View style={{ transform: [{ scale: heartScale }] }}>
          {isWishlist ? (
            <Ionicons name="heart" size={scale(22)} color={Color.Red} />
          ) : (
            <Ionicons
              name="heart-outline"
              size={scale(22)}
              color={Color.Black}
            />
          )}
        </RNAnimated.View>
      </Pressable>
    );
  };

  const renderCompactCartAction = () => {
    if (!isHorizontal || !useCompactActions || !addToCart) return null;

    if (item?.variants?.length > 0) {
      return (
        <ReAnimatedPressable
          style={[styles.verticalPlusCircle, plusBgStyle]}
          onPress={onPress}
        >
          <AntDesign name="eye" size={scale(20)} color={Color.White} />
        </ReAnimatedPressable>
      );
    }

    return (
      <ReAnimatedPressable
        onPress={onAddToCartPressVertical}
        disabled={adding}
        style={[styles.verticalPlusCircle, plusBgStyle]}
      >
        <ReAnimatedView style={labelStyle}>
          <Ionicons name="add" size={scale(18)} color={Color.White} />
        </ReAnimatedView>

        <ReAnimatedView style={[styles.spinnerSmall, spinnerStyle]} />

        <ReAnimatedView style={[styles.checkSmallWrap, checkStyle]}>
          <Ionicons name="checkmark" size={scale(18)} color={Color.White} />
        </ReAnimatedView>
      </ReAnimatedPressable>
    );
  };

  return (
    <RNAnimated.View
      style={[
        { elevation: Platform.OS === 'android' ? elev : 0 },
        animatedContainerStyle,
      ]}
    >
      <Shadow
        distance={5}
        startColor={Color.shadowColor1}
        finalColor={Color.shadowColor1}
      >
        <Pressable
          style={cardStyles}
          onPress={onPress}
          onPressIn={onPressInAnim}
          onPressOut={onPressOutAnim}
        >
          <RNAnimated.Image
            source={{ uri: image }}
            style={[imageStyles, { transform: [{ scale: imgScale }] }]}
          />

          {/* Wishlist button over image – horizontal only */}
          {showWishlistIcon && isHorizontal && !useCompactActions && (
            <Pressable style={styles.wishlistButton} onPress={handleWishlist}>
              <RNAnimated.View style={{ transform: [{ scale: heartScale }] }}>
                {isWishlist ? (
                  <Ionicons name="heart" size={scale(20)} color={Color.Red} />
                ) : (
                  <Ionicons
                    name="heart-outline"
                    size={scale(20)}
                    color={Color.Black}
                  />
                )}
              </RNAnimated.View>
            </Pressable>
          )}

          <View style={contentStyles}>
            {orderNumber && (
              <View style={styles.orderNumberAndStatusStyle}>
                <Text style={styles.orderNumberStyle}>{orderNumber}</Text>
                <Text
                  style={[
                    styles.orderStatusStyle,
                    { backgroundColor: statusColor },
                  ]}
                >
                  {orderStatus}
                </Text>
              </View>
            )}

            <View style={styles.headerRow}>
              <View style={styles.titleContainer}>
                <Text
                  numberOfLines={titleNumberOfLines || (isHorizontal ? 1 : 2)}
                  style={[styles.title, titleStyle]}
                >
                  {title}
                </Text>
              </View>

              {isHorizontal && showDeleteButton && (
                <Pressable style={styles.deleteButton} onPress={handleDelete}>
                  <Ionicons
                    name="trash-outline"
                    size={scale(20)}
                    color={Color.Red || '#FF4444'}
                  />
                </Pressable>
              )}

              {renderCompactWishlistAction()}
            </View>

            {productCode ? (
              <Text numberOfLines={1} style={[styles.code, productCodeStyle]}>
                Code: {productCode}
              </Text>
            ) : null}

            {category ? (
              <Text numberOfLines={1} style={[styles.category, categoryStyle]}>
                Category: {category}
              </Text>
            ) : null}

            {subCategory ? (
              <Text
                numberOfLines={1}
                style={[styles.subCategory, subCategoryStyle]}
              >
                Subcategory: {subCategory}
              </Text>
            ) : null}

            {/* Variant info */}
            {hasVariantInfo && (
              <View style={styles.variantContainer}>
                {variantLabel ? (
                  <Text numberOfLines={2} style={styles.variantOptionsText}>
                    {variantLabel}
                  </Text>
                ) : null}

                {varient?.sku ? (
                  <Text style={styles.variantSkuText}>SKU: {varient.sku}</Text>
                ) : null}
              </View>
            )}

            {useCompactActions && isHorizontal ? (
              <View style={styles.compactPriceActionRow}>
                {hidePrice !== 1 && priceOnly ? (
                  <Text style={[styles.price, priceStyle]}>₹{price}</Text>
                ) : hidePrice !== 1 && price && mrp ? (
                  <View style={styles.priceView}>
                    <Text style={[styles.price, priceStyle]}>₹{price}</Text>
                    <Text style={[styles.mrp, mrpStyle]}>₹{mrp}</Text>
                  </View>
                ) : hidePrice !== 1 ? (
                  <Text style={[styles.mrpAsPrice, mrpAsPriceStyle]}>
                    ₹{mrp}
                  </Text>
                ) : (
                  <View />
                )}
                {renderCompactCartAction()}
              </View>
            ) : hidePrice !== 1 && priceOnly ? (
              <Text style={[styles.price, priceStyle]}>₹{price}</Text>
            ) : hidePrice !== 1 && price && mrp ? (
              <View style={styles.priceView}>
                <Text style={[styles.price, priceStyle]}>₹{price}</Text>
                <Text style={[styles.mrp, mrpStyle]}>₹{mrp}</Text>
              </View>
            ) : hidePrice !== 1 ? (
              <Text style={[styles.mrpAsPrice, mrpAsPriceStyle]}>₹{mrp}</Text>
            ) : null}

            {orderDate && (
              <Text style={styles.date}>
                {moment(orderDate, 'DD-MM-YYYY HH:mm:ss').format(
                  'DD-MM-YYYY hh:mm A',
                )}
              </Text>
            )}

            {/* HORIZONTAL + Quantity controls + unit dropdown */}
            {isHorizontal && showQuantityControls && (
              <View style={styles.quantityContainer}>
                <Text style={styles.quantityLabel}>Qty:</Text>

                <View style={styles.quantityControls}>
                  <Pressable
                    style={[
                      styles.quantityButton,
                      Number(quantity) <= 1 && styles.disabledButton,
                    ]}
                    onPress={handleQuantityDecrease}
                    disabled={Number(quantity) <= 1}
                  >
                    <Ionicons
                      name="remove"
                      size={scale(14)}
                      color={
                        Number(quantity) <= 1 ? Color.mediumGray : Color.theme1
                      }
                    />
                  </Pressable>

                  <TextInput
                    style={[styles.quantityText]}
                    value={String(quantity) < 1 ? String(1) : String(quantity)}
                    keyboardType="numeric"
                    onChangeText={text => {
                      const cleaned = text.replace(/[^0-9]/g, '');
                      const numericValue = cleaned === '' ? 0 : Number(cleaned);

                      setQuantity(numericValue);

                      if (onQuantityChange) {
                        onQuantityChange(numericValue, quantityGroup);
                      }
                    }}
                  />

                  <Pressable
                    style={styles.quantityButton}
                    onPress={handleQuantityIncrease}
                  >
                    <Ionicons
                      name="add"
                      size={scale(14)}
                      color={Color.theme1}
                    />
                  </Pressable>
                </View>

                {/* Unit selector */}
                <CustomDropDown
                  data={data}
                  onSelect={dropdownItem => {
                    const newGroup = dropdownItem?.name;
                    const oldGroup = quantityGroup || initialQuantityGroup;

                    const oldFactor = getUnitsPer(oldGroup);
                    const newFactor = getUnitsPer(newGroup);

                    const basePieces = Number(quantity) * oldFactor;
                    const newQty =
                      newFactor > 0 ? basePieces / newFactor : Number(quantity);

                    console.log(
                      'unit change:',
                      oldGroup,
                      '->',
                      newGroup,
                      ' |',
                      'qty:',
                      quantity,
                      '->',
                      newQty,
                    );

                    setQuantity(newQty);
                    setQuantityGroup(newGroup);

                    onQuantityChange &&
                      onQuantityChange(
                        Number(newQty) < 1 ? 1 : Number(newQty),
                        newGroup,
                      );
                  }}
                  selected={quantityGroup}
                  labelKey={'name'}
                  buttonStyle={styles.dropdownBtn}
                  buttonTextStyle={{ color: Color.Black }}
                  arrowStyle={{ color: Color.Black }}
                  menuStyle={{ backgroundColor: Color.White }}
                  itemStyle={{
                    paddingVertical: verticalScale(10),
                    color: Color.Black,
                  }}
                  selectedItemStyle={{
                    backgroundColor: Color.theme1 + '50',
                    color: Color.White,
                  }}
                  placeholderStyle={{ color: Color.Gray }}
                />
              </View>
            )}

            {/* HORIZONTAL: full animated Add-to-Cart button */}
            {addToCart &&
              !showQuantityControls &&
              isHorizontal &&
              !useCompactActions && (
                <View
                  style={cartButtonStyles}
                  onLayout={e => {
                    const w = e.nativeEvent.layout.width;
                    if (w && w !== baseW) {
                      setBaseW(w);
                      btnWidth.value = w;
                    }
                  }}
                >
                  {baseW ? (
                    <ReAnimatedPressable
                      onPress={onAddToCartPress}
                      disabled={adding}
                      style={[styles.processBtn, processBtnStyle]}
                    >
                      <ReAnimatedText style={[styles.processLabel, labelStyle]}>
                        {strings?.addToCart || 'Add to Cart'}
                      </ReAnimatedText>

                      <ReAnimatedView style={[styles.checkWrap, checkStyle]}>
                        <Ionicons
                          name="checkmark"
                          size={scale(22)}
                          color={Color.White}
                        />
                      </ReAnimatedView>

                      <ReAnimatedView style={[styles.spinner, spinnerStyle]} />
                    </ReAnimatedPressable>
                  ) : (
                    <View
                      style={[
                        styles.processBtn,
                        { backgroundColor: Color.theme1 },
                      ]}
                    >
                      <Text style={styles.processLabel}>
                        {strings?.addToCart || 'Add to Cart'}
                      </Text>
                    </View>
                  )}
                </View>
              )}

            {/* VERTICAL: heart + plus-circle / eye */}
            {isVertical && (showWishlistIcon || addToCart) && (
              <View style={styles.verticalBottomRow}>
                {showWishlistIcon ? (
                  <Pressable onPress={handleWishlist}>
                    <RNAnimated.View
                      style={{ transform: [{ scale: heartScale }] }}
                    >
                      {isWishlist ? (
                        <Ionicons
                          name="heart"
                          size={scale(20)}
                          color={Color.Red}
                        />
                      ) : (
                        <Ionicons
                          name="heart-outline"
                          size={scale(20)}
                          color={Color.Black}
                        />
                      )}
                    </RNAnimated.View>
                  </Pressable>
                ) : (
                  <View style={{ width: scale(20) }} />
                )}

                {item?.variants?.length > 0 ? (
                  <ReAnimatedView
                    style={[styles.verticalPlusCircle, plusBgStyle]}
                    onPress={onPress}
                  >
                    <AntDesign
                      name="eye"
                      size={scale(20)}
                      color={Color.White}
                    />
                  </ReAnimatedView>
                ) : addToCart ? (
                  <ReAnimatedPressable
                    onPress={onAddToCartPressVertical}
                    disabled={adding}
                    style={[styles.verticalPlusCircle, plusBgStyle]}
                  >
                    <ReAnimatedView style={labelStyle}>
                      <Ionicons
                        name="add"
                        size={scale(18)}
                        color={Color.White}
                      />
                    </ReAnimatedView>

                    <ReAnimatedView
                      style={[styles.spinnerSmall, spinnerStyle]}
                    />

                    <ReAnimatedView style={[styles.checkSmallWrap, checkStyle]}>
                      <Ionicons
                        name="checkmark"
                        size={scale(18)}
                        color={Color.White}
                      />
                    </ReAnimatedView>
                  </ReAnimatedPressable>
                ) : null}
              </View>
            )}

            {children}
          </View>
        </Pressable>
      </Shadow>
    </RNAnimated.View>
  );
};

export default ProductCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: Color.White,
    borderRadius: radius(10),
    padding: margin(8),
    overflow: Platform.OS === 'ios' ? 'visible' : 'hidden',
  },

  verticalCard: {
    width: width(173),
    height: verticalScale(340),
  },

  horizontalCard: {
    flexDirection: 'row',
    paddingBottom: margin(8),
    minHeight: height(120),
    alignSelf: 'center',
    marginTop: verticalScale(5),
  },

  image: {
    borderRadius: radius(8),
  },

  verticalImage: {
    width: '100%',
    height: width(140),
  },

  wishlistButton: {
    position: 'absolute',
    top: verticalScale(12),
    right: scale(12),
    borderRadius: radius(15),
    backgroundColor: Color.LightGray || '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  horizontalImage: {
    width: width(100),
    height: width(100),
    marginRight: margin(10),
    alignSelf: 'center',
  },

  verticalContent: {
    flex: 1,
    paddingBottom: margin(10),
  },

  horizontalContent: {
    flex: 1,
    justifyContent: 'space-between',
  },

  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  titleContainer: {
    flex: 1,
    marginRight: margin(10),
  },

  title: {
    fontSize: font(15),
    fontFamily: Font.bold,
    color: Color.Black,
    marginTop: margin(6),
  },

  deleteButton: {
    padding: margin(5),
    borderRadius: radius(15),
    backgroundColor: Color.WhiteSmoke,
    alignItems: 'center',
    justifyContent: 'center',
  },

  code: {
    fontSize: font(14),
    fontFamily: Font.regular,
    color: Color.Gray,
    marginTop: margin(3),
  },

  category: {
    fontSize: font(14),
    fontFamily: Font.regular,
    color: Color.Gray,
    marginTop: margin(3),
  },

  subCategory: {
    fontSize: font(14),
    fontFamily: Font.regular,
    color: Color.mediumGray,
    marginTop: margin(3),
  },

  // Variant styles
  variantContainer: {
    marginTop: margin(4),
  },
  variantOptionsText: {
    fontSize: font(13),
    fontFamily: Font.semiBold,
    color: Color.mediumGray,
  },
  variantSkuText: {
    marginTop: margin(2),
    fontSize: font(12),
    fontFamily: Font.medium,
    color: Color.Gray,
  },

  priceView: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
    marginTop: margin(3),
  },

  price: {
    fontSize: font(15),
    fontFamily: Font.bold,
    color: Color.Primary,
  },

  mrp: {
    fontSize: font(14),
    fontFamily: Font.bold,
    color: 'rgba(255,0,0,0.3)',
    textDecorationLine: 'line-through',
  },

  mrpAsPrice: {
    fontSize: font(14),
    fontFamily: Font.bold,
    color: Color.Black,
  },

  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: margin(8),
  },

  quantityLabel: {
    fontSize: font(14),
    fontFamily: Font.medium,
    color: Color.Black,
    marginRight: margin(10),
  },

  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Color.LightGray || '#F5F5F5',
    borderRadius: radius(20),
    padding: padding(3),
    paddingVertical: 0,
  },

  quantityButton: {
    width: width(25),
    height: width(25),
    borderRadius: radius(12.5),
    backgroundColor: Color.White,
    alignItems: 'center',
    justifyContent: 'center',
    margin: margin(2),
  },

  disabledButton: {
    backgroundColor: Color.lightGray || '#F5F5F5',
  },

  quantityText: {
    fontSize: font(16),
    fontFamily: Font.bold,
    color: Color.Black,
    marginHorizontal: margin(5),
    minWidth: width(20),
    textAlign: 'center',
  },

  verticalCartButton: {
    position: 'absolute',
    bottom: verticalScale(0),
    alignSelf: 'center',
    width: '100%',
    alignItems: 'center',
  },

  horizontalCartButton: {
    alignSelf: 'flex-end',
    width: width(100),
  },

  orderNumberAndStatusStyle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: margin(-6),
  },

  orderNumberStyle: {
    fontSize: font(15),
    fontFamily: Font.bold,
    color: Color.theme1,
  },

  orderStatusStyle: {
    fontSize: font(11),
    fontFamily: Font.bold,
    color: Color.White,
    paddingVertical: verticalScale(3),
    paddingHorizontal: padding(10),
    borderRadius: radius(5),
    textTransform: 'uppercase',
  },

  date: { fontSize: font(15), fontFamily: Font.bold, color: Color.Gray },

  processBtn: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius(5),
    overflow: 'hidden',
    backgroundColor: Color.theme1,
  },

  processLabel: {
    color: Color.White,
    fontFamily: Font.bold,
    fontSize: font(15),
    paddingVertical: verticalScale(4),
  },

  spinner: {
    position: 'absolute',
    width: scale(22),
    height: scale(22),
    borderRadius: scale(11),
    borderWidth: scale(2),
    borderColor: 'rgba(255,255,255,0.35)',
    borderTopColor: Color.White,
  },

  checkWrap: {
    position: 'absolute',
    width: scale(22),
    height: scale(22),
    alignItems: 'center',
    justifyContent: 'center',
  },

  verticalBottomRow: {
    width: '100%',
    position: 'absolute',
    bottom: verticalScale(0),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  compactWishlistButton: {
    marginLeft: margin(8),
    paddingTop: margin(4),
  },

  compactPriceActionRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: margin(3),
  },

  verticalPlusCircle: {
    width: width(32),
    height: width(32),
    borderRadius: width(16),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  spinnerSmall: {
    position: 'absolute',
    width: scale(22),
    height: scale(22),
    borderRadius: scale(11),
    borderWidth: scale(2),
    borderColor: 'rgba(255,255,255,0.35)',
    borderTopColor: Color.White,
  },

  checkSmallWrap: {
    position: 'absolute',
    width: scale(22),
    height: scale(22),
    alignItems: 'center',
    justifyContent: 'center',
  },

  dropdownBtn: {
    backgroundColor: '#F9FAFB',
    width: scale(87),
    borderRadius: scale(20),
    height: verticalScale(43),
    marginLeft: scale(5),
  },
});

// import React, {
//   useCallback,
//   useEffect,
//   useMemo,
//   useRef,
//   useState,
// } from 'react';
// import {
//   Text,
//   StyleSheet,
//   Pressable,
//   View,
//   TextInput,
//   Easing,
//   Platform,
//   Animated as RNAnimated,
// } from 'react-native';
// import {
//   font,
//   height,
//   margin,
//   padding,
//   radius,
//   scale,
//   verticalScale,
//   width,
// } from '../../component/Responsive';
// import Color from '../Color';
// import Font from '../Font';
// import Ionicons from 'react-native-vector-icons/Ionicons';
// import AntDesign from 'react-native-vector-icons/AntDesign';
// import {
//   useFocusEffect,
//   useIsFocused,
//   useNavigation,
// } from '@react-navigation/native';
// import { useSettingsDetail } from '../../context/MobileSettingContext';
// import { Shadow } from 'react-native-shadow-2';
// import moment from 'moment';
// import ReAnimated, {
//   useSharedValue,
//   useAnimatedStyle,
//   withTiming,
//   withSpring,
//   withRepeat,
//   interpolateColor,
// } from 'react-native-reanimated';

// import { strings } from '../../language/strings';
// import CustomDropDown from '../../custome/CustomeDropdown';

// const ReAnimatedPressable = ReAnimated.createAnimatedComponent(Pressable);
// const ReAnimatedText = ReAnimated.createAnimatedComponent(Text);
// const ReAnimatedView = ReAnimated.createAnimatedComponent(View);

// const data = [{ name: 'Piece' }, { name: 'Box' }, { name: 'Cartoon' }];

// const ProductCard = ({
//   item,
//   image,
//   orderNumber,
//   title,
//   productCode,
//   category,
//   subCategory,
//   price,
//   priceOnly,
//   mrp,
//   stock,
//   orderDate,
//   orderStatus,
//   statusColor,
//   onPress,
//   addToCart,
//   onQuantityChange,
//   onDelete,
//   onWishlist,
//   isWishlist,
//   initialQuantity = 1,
//   initialQuantityGroup = 'Piece',
//   showQuantityControls = false,
//   showDeleteButton = false,
//   showWishlistIcon = false,
//   isHorizontal = false,
//   horizontalContentStyle,
//   containerStyle = {},
//   imageStyle = {},
//   titleStyle = {},
//   priceStyle = {},
//   mrpStyle = {},
//   mrpAsPriceStyle = {},
//   productCodeStyle = {},
//   categoryStyle = {},
//   subCategoryStyle = {},
//   screen,
//   varient,
//   children,
// }) => {
//   const isFocused = useIsFocused();
//   const navigation = useNavigation();
//   const [quantity, setQuantity] = useState(initialQuantity);
//   const [baseW, setBaseW] = useState(null);
//   const [adding, setAdding] = useState(false);
//   const [quantityGroup, setQuantityGroup] = useState('');
//   const [quantityGroupValue, setQuantityGroupValue] = useState('');

//   const isVertical = !isHorizontal;

//   // ===== Reanimated shared values (spinner/check/bg) =====
//   const btnWidth = useSharedValue(0);
//   const btnRadius = useSharedValue(radius(5));
//   const btnBgPhase = useSharedValue(0); // 0 = theme, 1 = success green
//   const labelOpacity = useSharedValue(1);
//   const spinnerOpacity = useSharedValue(0);
//   const spinnerRot = useSharedValue(0);
//   const checkScale = useSharedValue(0);

//   const { hidePrice } = useSettingsDetail();

//   // ===== Variant helpers (handles both old + new shapes) =====
//   const variantOptions = useMemo(() => {
//     if (!varient) return [];

//     // New shape: { options: [{name,value}, ...] }
//     if (Array.isArray(varient.options) && varient.options.length > 0) {
//       return varient.options;
//     }

//     // Old shape: { name, value }
//     if (varient.name && varient.value) {
//       return [{ name: varient.name, value: varient.value }];
//     }

//     return [];
//   }, [varient]);

//   const variantLabel = useMemo(
//     () =>
//       variantOptions.length > 0
//         ? variantOptions.map(o => `${o.name}: ${o.value}`).join(' • ')
//         : '',
//     [variantOptions],
//   );

//   const hasVariantInfo = !!variantLabel || !!varient?.sku;

//   // ===== Reanimated animated styles (HORIZONTAL button) =====
//   const processBtnStyle = useAnimatedStyle(() => ({
//     width: btnWidth.value,
//     borderRadius: btnRadius.value,
//     backgroundColor: interpolateColor(
//       btnBgPhase.value,
//       [0, 1],
//       [Color.theme1, '#22c55e'],
//     ),
//   }));

//   // Only background for VERTICAL plus circle
//   const plusBgStyle = useAnimatedStyle(() => ({
//     backgroundColor: interpolateColor(
//       btnBgPhase.value,
//       [0, 1],
//       [Color.theme1, '#22c55e'],
//     ),
//   }));

//   const labelStyle = useAnimatedStyle(() => ({ opacity: labelOpacity.value }));
//   const spinnerStyle = useAnimatedStyle(() => ({
//     opacity: spinnerOpacity.value,
//     transform: [{ rotate: `${spinnerRot.value}deg` }],
//   }));
//   const checkStyle = useAnimatedStyle(() => ({
//     transform: [{ scale: checkScale.value }],
//     opacity: checkScale.value,
//   }));

//   // ===== React Native Animated (mount/press/heart bounce/parallax) =====
//   const mount = useRef(new RNAnimated.Value(0)).current;
//   const pressScale = useRef(new RNAnimated.Value(1)).current;
//   const heartScale = useRef(new RNAnimated.Value(1)).current;

//   const elev = mount.interpolate({
//     inputRange: [0, 1],
//     outputRange: [1, 3],
//   });

//   const staggerDelay = useMemo(() => {
//     const base = 40;
//     const seed = Number(String(item?.id || 0).slice(-2)) || 0;
//     return (seed % 6) * base;
//   }, [item?.id]);

//   const imgScale = mount.interpolate({
//     inputRange: [0, 1],
//     outputRange: [0.98, 1],
//   });

//   useEffect(() => {
//     RNAnimated.timing(mount, {
//       toValue: 1,
//       duration: 100,
//       easing: Easing.out(Easing.cubic),
//       useNativeDriver: true,
//       // delay: staggerDelay + 80,
//     }).start();
//   }, [mount, staggerDelay]);

//   const onPressInAnim = () => {
//     RNAnimated.spring(pressScale, {
//       toValue: 0.97,
//       stiffness: 240,
//       damping: 22,
//       mass: 0.8,
//       useNativeDriver: true,
//     }).start();
//   };

//   const onPressOutAnim = () => {
//     RNAnimated.spring(pressScale, {
//       toValue: 1,
//       stiffness: 220,
//       damping: 16,
//       mass: 0.8,
//       useNativeDriver: true,
//     }).start();
//   };

//   useEffect(() => {
//     // bounce when wishlist toggles
//     RNAnimated.sequence([
//       RNAnimated.spring(heartScale, {
//         toValue: 1.15,
//         stiffness: 300,
//         damping: 12,
//         mass: 0.7,
//         useNativeDriver: true,
//       }),
//       RNAnimated.spring(heartScale, {
//         toValue: 1,
//         stiffness: 260,
//         damping: 14,
//         mass: 0.8,
//         useNativeDriver: true,
//       }),
//     ]).start();
//   }, [isWishlist]);

//   useEffect(() => {
//     setQuantity(initialQuantity);
//     setQuantityGroupValue(initialQuantity);
//   }, [initialQuantity, isFocused]);

//   useEffect(() => {
//     setQuantityGroup(initialQuantityGroup);
//   }, [initialQuantityGroup, isFocused]);

//   const handleQuantityIncrease = () => {
//     const newQuantity = Number(quantity) + 1;
//     setQuantity(newQuantity);
//     onQuantityChange && onQuantityChange(newQuantity, quantityGroup);
//   };

//   const handleQuantityDecrease = () => {
//     if (Number(quantity) > 1) {
//       const newQuantity = Number(quantity) - 1;
//       setQuantity(newQuantity);
//       onQuantityChange && onQuantityChange(newQuantity, quantityGroup);
//     }
//   };

//   const handleDelete = () => onDelete && onDelete();
//   const handleWishlist = () => onWishlist && onWishlist();

//   const cardStyles = isHorizontal
//     ? [styles.card, styles.horizontalCard, containerStyle]
//     : [styles.card, styles.verticalCard, containerStyle];

//   const imageStyles = isHorizontal
//     ? [styles.image, styles.horizontalImage, imageStyle]
//     : [styles.image, styles.verticalImage, imageStyle];

//   const contentStyles = isHorizontal
//     ? [styles.horizontalContent, horizontalContentStyle]
//     : styles.verticalContent;

//   const cartButtonStyles = isHorizontal
//     ? styles.horizontalCartButton
//     : styles.verticalCartButton;

//   const animatedContainerStyle = {
//     transform: [
//       {
//         translateY: mount.interpolate({
//           inputRange: [0, 1],
//           outputRange: [14, 0],
//         }),
//       },
//       { scale: pressScale },
//     ],
//     opacity: mount,
//     ...(Platform.OS === 'ios'
//       ? {
//           shadowOpacity: mount.interpolate({
//             inputRange: [0, 1],
//             outputRange: [0.04, 0.12],
//           }),
//           shadowRadius: mount.interpolate({
//             inputRange: [0, 1],
//             outputRange: [3, 10],
//           }),
//         }
//       : {}),
//   };

//   // ===== HORIZONTAL: Add-to-cart flow =====
//   const onAddToCartPress = async () => {
//     if (adding || !baseW) return;
//     setAdding(true);

//     btnBgPhase.value = 0;
//     checkScale.value = 0;
//     spinnerOpacity.value = 0;
//     labelOpacity.value = 1;

//     const BTN_H = height(50);

//     labelOpacity.value = withTiming(0, { duration: 120 });
//     btnWidth.value = withTiming(BTN_H, { duration: 240 });
//     btnRadius.value = withTiming(BTN_H / 2, { duration: 240 }, () => {
//       spinnerOpacity.value = withTiming(1, { duration: 80 });
//       spinnerRot.value = 0;
//       spinnerRot.value = withRepeat(withTiming(360, { duration: 800 }), -1);
//     });

//     // Call parent's addToCart
//     const res = (await (addToCart
//       ? addToCart()
//       : Promise.resolve({ status: true }))) || { status: true };

//     if (res?.status) {
//       spinnerOpacity.value = withTiming(0, { duration: 120 });
//       btnBgPhase.value = withTiming(1, { duration: 200 });
//       checkScale.value = withSpring(1, { damping: 10, stiffness: 220 });

//       setTimeout(() => {
//         checkScale.value = withTiming(0, { duration: 120 });
//         btnBgPhase.value = withTiming(0, { duration: 200 });
//         btnWidth.value = withTiming(baseW, { duration: 260 });
//         btnRadius.value = withTiming(radius(5), { duration: 260 });
//         labelOpacity.value = withTiming(1, { duration: 140 });
//         setAdding(false);
//       }, 700);
//     } else {
//       spinnerOpacity.value = withTiming(0, { duration: 100 });
//       btnWidth.value = withTiming(baseW, { duration: 220 });
//       btnRadius.value = withTiming(radius(5), { duration: 220 });
//       labelOpacity.value = withTiming(1, { duration: 140 });
//       setAdding(false);
//     }
//   };

//   // ===== VERTICAL: plus-circle with same animation =====
//   const onAddToCartPressVertical = async () => {
//     if (adding) return;
//     setAdding(true);

//     btnBgPhase.value = 0;
//     checkScale.value = 0;
//     spinnerOpacity.value = 0;
//     labelOpacity.value = 1;

//     labelOpacity.value = withTiming(0, { duration: 120 });
//     spinnerOpacity.value = withTiming(1, { duration: 80 });
//     spinnerRot.value = 0;
//     spinnerRot.value = withRepeat(withTiming(360, { duration: 800 }), -1);

//     const res = (await (addToCart
//       ? addToCart()
//       : Promise.resolve({ status: true }))) || { status: true };

//     if (res?.status) {
//       spinnerOpacity.value = withTiming(0, { duration: 120 });
//       btnBgPhase.value = withTiming(1, { duration: 200 });
//       checkScale.value = withSpring(1, { damping: 10, stiffness: 220 });

//       setTimeout(() => {
//         checkScale.value = withTiming(0, { duration: 120 });
//         btnBgPhase.value = withTiming(0, { duration: 200 });
//         labelOpacity.value = withTiming(1, { duration: 140 });
//         setAdding(false);
//       }, 700);
//     } else {
//       spinnerOpacity.value = withTiming(0, { duration: 100 });
//       labelOpacity.value = withTiming(1, { duration: 140 });
//       setAdding(false);
//     }
//   };

//   return (
//     <RNAnimated.View
//       style={[
//         { elevation: Platform.OS === 'android' ? elev : 0 },
//         animatedContainerStyle,
//       ]}
//     >
//       <Shadow
//         distance={5}
//         startColor={Color.shadowColor1}
//         finalColor={Color.shadowColor1}
//       >
//         <Pressable
//           style={cardStyles}
//           onPress={onPress}
//           onPressIn={onPressInAnim}
//           onPressOut={onPressOutAnim}
//         >
//           <RNAnimated.Image
//             source={{ uri: image }}
//             style={[imageStyles, { transform: [{ scale: imgScale }] }]}
//           />

//           {/* Wishlist button over image – horizontal only */}
//           {showWishlistIcon && isHorizontal && (
//             <Pressable style={styles.wishlistButton} onPress={handleWishlist}>
//               <RNAnimated.View style={{ transform: [{ scale: heartScale }] }}>
//                 {isWishlist ? (
//                   <Ionicons name="heart" size={scale(20)} color={Color.Red} />
//                 ) : (
//                   <Ionicons
//                     name="heart-outline"
//                     size={scale(20)}
//                     color={Color.Black}
//                   />
//                 )}
//               </RNAnimated.View>
//             </Pressable>
//           )}

//           <View style={contentStyles}>
//             {orderNumber && (
//               <View style={styles.orderNumberAndStatusStyle}>
//                 <Text style={styles.orderNumberStyle}>{orderNumber}</Text>
//                 <Text
//                   style={[
//                     styles.orderStatusStyle,
//                     { backgroundColor: statusColor },
//                   ]}
//                 >
//                   {orderStatus}
//                 </Text>
//               </View>
//             )}

//             <View style={styles.headerRow}>
//               <View style={styles.titleContainer}>
//                 <Text
//                   numberOfLines={isHorizontal ? 1 : 2}
//                   style={[styles.title, titleStyle]}
//                 >
//                   {title}
//                 </Text>
//               </View>

//               {isHorizontal && showDeleteButton && (
//                 <Pressable style={styles.deleteButton} onPress={handleDelete}>
//                   <Ionicons
//                     name="trash-outline"
//                     size={scale(20)}
//                     color={Color.Red || '#FF4444'}
//                   />
//                 </Pressable>
//               )}
//             </View>

//             {productCode ? (
//               <Text numberOfLines={1} style={[styles.code, productCodeStyle]}>
//                 Code: {productCode}
//               </Text>
//             ) : null}

//             {category ? (
//               <Text numberOfLines={1} style={[styles.category, categoryStyle]}>
//                 Category: {category}
//               </Text>
//             ) : null}

//             {subCategory ? (
//               <Text
//                 numberOfLines={1}
//                 style={[styles.subCategory, subCategoryStyle]}
//               >
//                 Subcategory: {subCategory}
//               </Text>
//             ) : null}

//             {/* ✅ Variant info (WooCommerce style) */}
//             {hasVariantInfo && (
//               <View style={styles.variantContainer}>
//                 {variantLabel ? (
//                   <Text numberOfLines={2} style={styles.variantOptionsText}>
//                     {variantLabel}
//                   </Text>
//                 ) : null}

//                 {varient?.sku ? (
//                   <Text style={styles.variantSkuText}>SKU: {varient.sku}</Text>
//                 ) : null}
//               </View>
//             )}

//             {hidePrice !== 1 &&
//               (priceOnly ? (
//                 <Text style={[styles.price, priceStyle]}>₹{price}</Text>
//               ) : price && mrp ? (
//                 <View style={styles.priceView}>
//                   <Text style={[styles.price, priceStyle]}>₹{price}</Text>
//                   <Text style={[styles.mrp, mrpStyle]}>₹{mrp}</Text>
//                 </View>
//               ) : (
//                 <Text style={[styles.mrpAsPrice, mrpAsPriceStyle]}>₹{mrp}</Text>
//               ))}

//             {orderDate && (
//               <Text style={styles.date}>
//                 {moment(orderDate, 'DD-MM-YYYY HH:mm:ss').format(
//                   'DD-MM-YYYY hh:mm A',
//                 )}
//               </Text>
//             )}

//             {isHorizontal && showQuantityControls && (
//               <View style={styles.quantityContainer}>
//                 <Text style={styles.quantityLabel}>Qty:</Text>
//                 <View style={styles.quantityControls}>
//                   <Pressable
//                     style={[
//                       styles.quantityButton,
//                       Number(quantity) <= 1 && styles.disabledButton,
//                     ]}
//                     onPress={handleQuantityDecrease}
//                     disabled={Number(quantity) <= 1}
//                   >
//                     <Ionicons
//                       name="remove"
//                       size={scale(14)}
//                       color={
//                         Number(quantity) <= 1 ? Color.mediumGray : Color.theme1
//                       }
//                     />
//                   </Pressable>

//                   <TextInput
//                     style={[styles.quantityText, styles.quantityInput]}
//                     value={String(quantityGroupValue)}
//                     keyboardType="numeric"
//                     onChangeText={text => {
//                       const numericValue = parseInt(text, 10);
//                       setQuantity(text.replace(/[^0-9]/g, ''));
//                       if (!isNaN(numericValue) && onQuantityChange) {
//                         onQuantityChange(numericValue);
//                       }
//                     }}
//                   />

//                   <Pressable
//                     style={styles.quantityButton}
//                     onPress={handleQuantityIncrease}
//                   >
//                     <Ionicons
//                       name="add"
//                       size={scale(14)}
//                       color={Color.theme1}
//                     />
//                   </Pressable>
//                 </View>
//                 <CustomDropDown
//                   data={data}
//                   onSelect={dropdownItem => {
//                     setQuantityGroup(dropdownItem?.name);
//                     const cartoonQuantity =
//                       item?.product?.boxes_per_carton *
//                       item?.product?.units_per_box;
//                     var qty =
//                       dropdownItem?.name === 'Cartoon'
//                         ? Number(quantity) / Number(cartoonQuantity)
//                         : dropdownItem?.name === 'Box'
//                         ? Number(quantity) /
//                           Number(item?.product?.units_per_box)
//                         : Number(quantity);
//                     console.log('quantity', qty);
//                     setQuantity(qty);
//                     setQuantityGroupValue(qty);
//                     onQuantityChange(Number(qty), dropdownItem?.name);
//                   }}
//                   selected={quantityGroup}
//                   labelKey={'name'}
//                   buttonStyle={styles.dropdownBtn}
//                   buttonTextStyle={{ color: Color.Black }}
//                   arrowStyle={{ color: Color.Black }}
//                   menuStyle={{ backgroundColor: Color.White }}
//                   itemStyle={{
//                     paddingVertical: verticalScale(10),
//                     color: Color.Black,
//                   }}
//                   selectedItemStyle={{
//                     backgroundColor: Color.theme1 + '50',
//                     color: Color.White,
//                   }}
//                   placeholderStyle={{ color: Color.Gray }}
//                 />
//               </View>
//             )}

//             {/* HORIZONTAL: full animated Add-to-Cart button */}
//             {addToCart && !showQuantityControls && isHorizontal && (
//               <View
//                 style={cartButtonStyles}
//                 onLayout={e => {
//                   const w = e.nativeEvent.layout.width;
//                   if (w && w !== baseW) {
//                     setBaseW(w);
//                     btnWidth.value = w;
//                   }
//                 }}
//               >
//                 {baseW ? (
//                   <ReAnimatedPressable
//                     onPress={onAddToCartPress}
//                     disabled={adding}
//                     style={[styles.processBtn, processBtnStyle]}
//                   >
//                     <ReAnimatedText style={[styles.processLabel, labelStyle]}>
//                       {strings?.addToCart || 'Add to Cart'}
//                     </ReAnimatedText>

//                     <ReAnimatedView style={[styles.checkWrap, checkStyle]}>
//                       <Ionicons
//                         name="checkmark"
//                         size={scale(22)}
//                         color={Color.White}
//                       />
//                     </ReAnimatedView>

//                     <ReAnimatedView style={[styles.spinner, spinnerStyle]} />
//                   </ReAnimatedPressable>
//                 ) : (
//                   <View
//                     style={[
//                       styles.processBtn,
//                       { backgroundColor: Color.theme1 },
//                     ]}
//                   >
//                     <Text style={styles.processLabel}>
//                       {strings?.addToCart || 'Add to Cart'}
//                     </Text>
//                   </View>
//                 )}
//               </View>
//             )}

//             {/* VERTICAL: heart + plus-circle */}
//             {isVertical && (showWishlistIcon || addToCart) && (
//               <View style={styles.verticalBottomRow}>
//                 {showWishlistIcon ? (
//                   <Pressable onPress={handleWishlist}>
//                     <RNAnimated.View
//                       style={{ transform: [{ scale: heartScale }] }}
//                     >
//                       {isWishlist ? (
//                         <Ionicons
//                           name="heart"
//                           size={scale(20)}
//                           color={Color.Red}
//                         />
//                       ) : (
//                         <Ionicons
//                           name="heart-outline"
//                           size={scale(20)}
//                           color={Color.Black}
//                         />
//                       )}
//                     </RNAnimated.View>
//                   </Pressable>
//                 ) : (
//                   <View style={{ width: scale(20) }} />
//                 )}

//                 {item?.variants?.length > 0 ? (
//                   <ReAnimatedView
//                     style={[styles.verticalPlusCircle, plusBgStyle]}
//                     onPress={onPress}
//                   >
//                     <AntDesign
//                       name="eye"
//                       size={scale(20)}
//                       color={Color.White}
//                     />
//                   </ReAnimatedView>
//                 ) : addToCart ? (
//                   <ReAnimatedPressable
//                     onPress={onAddToCartPressVertical}
//                     disabled={adding}
//                     style={[styles.verticalPlusCircle, plusBgStyle]}
//                   >
//                     <ReAnimatedView style={labelStyle}>
//                       <Ionicons
//                         name="add"
//                         size={scale(18)}
//                         color={Color.White}
//                       />
//                     </ReAnimatedView>

//                     <ReAnimatedView
//                       style={[styles.spinnerSmall, spinnerStyle]}
//                     />

//                     <ReAnimatedView style={[styles.checkSmallWrap, checkStyle]}>
//                       <Ionicons
//                         name="checkmark"
//                         size={scale(18)}
//                         color={Color.White}
//                       />
//                     </ReAnimatedView>
//                   </ReAnimatedPressable>
//                 ) : (
//                   ''
//                 )}
//               </View>
//             )}

//             {children}
//           </View>
//         </Pressable>
//       </Shadow>
//     </RNAnimated.View>
//   );
// };

// export default ProductCard;

// const styles = StyleSheet.create({
//   card: {
//     backgroundColor: Color.White,
//     borderRadius: radius(10),
//     padding: margin(8),
//     overflow: Platform.OS === 'ios' ? 'visible' : 'hidden',
//   },

//   verticalCard: {
//     width: width(173),
//     height: verticalScale(340),
//   },

//   horizontalCard: {
//     flexDirection: 'row',
//     paddingBottom: margin(8),
//     minHeight: height(120),
//     alignSelf: 'center',
//     marginTop: verticalScale(5),
//   },

//   image: {
//     borderRadius: radius(8),
//   },

//   verticalImage: {
//     width: '100%',
//     height: width(140),
//   },

//   wishlistButton: {
//     position: 'absolute',
//     top: verticalScale(12),
//     right: scale(12),
//     borderRadius: radius(15),
//     backgroundColor: Color.LightGray || '#F5F5F5',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },

//   horizontalImage: {
//     width: width(100),
//     height: width(100),
//     marginRight: margin(10),
//     alignSelf: 'center',
//   },

//   verticalContent: {
//     flex: 1,
//     paddingBottom: margin(10),
//   },

//   horizontalContent: {
//     flex: 1,
//     justifyContent: 'space-between',
//   },

//   headerRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'flex-start',
//   },

//   titleContainer: {
//     flex: 1,
//     marginRight: margin(10),
//   },

//   title: {
//     fontSize: font(15),
//     fontFamily: Font.bold,
//     color: Color.Black,
//     marginTop: margin(6),
//   },

//   deleteButton: {
//     padding: margin(5),
//     borderRadius: radius(15),
//     backgroundColor: Color.WhiteSmoke,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },

//   code: {
//     fontSize: font(14),
//     fontFamily: Font.regular,
//     color: Color.Gray,
//     marginTop: margin(3),
//   },

//   category: {
//     fontSize: font(14),
//     fontFamily: Font.regular,
//     color: Color.Gray,
//     marginTop: margin(3),
//   },

//   subCategory: {
//     fontSize: font(14),
//     fontFamily: Font.regular,
//     color: Color.mediumGray,
//     marginTop: margin(3),
//   },

//   // ✅ Variant styles
//   variantContainer: {
//     marginTop: margin(4),
//   },
//   variantOptionsText: {
//     fontSize: font(13),
//     fontFamily: Font.semiBold,
//     color: Color.mediumGray,
//   },
//   variantSkuText: {
//     marginTop: margin(2),
//     fontSize: font(12),
//     fontFamily: Font.medium,
//     color: Color.Gray,
//   },

//   priceView: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: scale(10),
//     marginTop: margin(3),
//   },

//   price: {
//     fontSize: font(15),
//     fontFamily: Font.bold,
//     color: Color.Primary,
//   },

//   mrp: {
//     fontSize: font(14),
//     fontFamily: Font.bold,
//     color: 'rgba(255,0,0,0.3)',
//     textDecorationLine: 'line-through',
//   },

//   mrpAsPrice: {
//     fontSize: font(14),
//     fontFamily: Font.bold,
//     color: Color.Black,
//   },

//   quantityContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginTop: margin(8),
//   },

//   quantityLabel: {
//     fontSize: font(14),
//     fontFamily: Font.medium,
//     color: Color.Black,
//     marginRight: margin(10),
//   },

//   quantityControls: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: Color.LightGray || '#F5F5F5',
//     borderRadius: radius(20),
//     padding: padding(3),
//     paddingVertical: 0,
//   },

//   quantityButton: {
//     width: width(25),
//     height: width(25),
//     borderRadius: radius(12.5),
//     backgroundColor: Color.White,
//     alignItems: 'center',
//     justifyContent: 'center',
//     margin: margin(2),
//   },

//   disabledButton: {
//     backgroundColor: Color.lightGray || '#F5F5F5',
//   },

//   quantityText: {
//     fontSize: font(16),
//     fontFamily: Font.bold,
//     color: Color.Black,
//     marginHorizontal: margin(5),
//     minWidth: width(20),
//     textAlign: 'center',
//   },

//   verticalCartButton: {
//     position: 'absolute',
//     bottom: verticalScale(0),
//     alignSelf: 'center',
//     width: '100%',
//     alignItems: 'center',
//   },

//   horizontalCartButton: {
//     alignSelf: 'flex-end',
//     width: width(100),
//   },

//   orderNumberAndStatusStyle: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'flex-end',
//     marginBottom: margin(-6),
//   },

//   orderNumberStyle: {
//     fontSize: font(15),
//     fontFamily: Font.bold,
//     color: Color.theme1,
//   },

//   orderStatusStyle: {
//     fontSize: font(11),
//     fontFamily: Font.bold,
//     color: Color.White,
//     paddingVertical: verticalScale(3),
//     paddingHorizontal: padding(10),
//     borderRadius: radius(5),
//     textTransform: 'uppercase',
//   },

//   date: { fontSize: font(15), fontFamily: Font.bold, color: Color.Gray },

//   processBtn: {
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderRadius: radius(5),
//     overflow: 'hidden',
//     backgroundColor: Color.theme1,
//   },

//   processLabel: {
//     color: Color.White,
//     fontFamily: Font.bold,
//     fontSize: font(15),
//     paddingVertical: verticalScale(4),
//   },

//   spinner: {
//     position: 'absolute',
//     width: scale(22),
//     height: scale(22),
//     borderRadius: scale(11),
//     borderWidth: scale(2),
//     borderColor: 'rgba(255,255,255,0.35)',
//     borderTopColor: Color.White,
//   },

//   checkWrap: {
//     position: 'absolute',
//     width: scale(22),
//     height: scale(22),
//     alignItems: 'center',
//     justifyContent: 'center',
//   },

//   verticalBottomRow: {
//     width: '100%',
//     position: 'absolute',
//     bottom: verticalScale(0),
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//   },

//   verticalPlusCircle: {
//     width: width(32),
//     height: width(32),
//     borderRadius: width(16),
//     alignItems: 'center',
//     justifyContent: 'center',
//     overflow: 'hidden',
//   },

//   spinnerSmall: {
//     position: 'absolute',
//     width: scale(22),
//     height: scale(22),
//     borderRadius: scale(11),
//     borderWidth: scale(2),
//     borderColor: 'rgba(255,255,255,0.35)',
//     borderTopColor: Color.White,
//   },

//   checkSmallWrap: {
//     position: 'absolute',
//     width: scale(22),
//     height: scale(22),
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   dropdownBtn: {
//     backgroundColor: '#F9FAFB',
//     width: scale(87),
//     borderRadius: scale(20),
//     height: verticalScale(43),
//     marginLeft: scale(5),
//   },
// });
