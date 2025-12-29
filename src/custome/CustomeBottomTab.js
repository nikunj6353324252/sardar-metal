import React, { memo, useMemo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { PlatformPressable } from '@react-navigation/elements';
import { useLinkBuilder, CommonActions } from '@react-navigation/native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Shadow } from 'react-native-shadow-2';

import Color from '../component/Color';
import Font from '../component/Font';
import {
  font,
  height,
  margin,
  padding,
  scale,
  verticalScale,
  width,
} from '../component/Responsive';
import { useSettingsDetail } from '../context/MobileSettingContext';
import { TabName } from '../component/NavigationKey';

const TAB_H = height(80);
const LINE_H = height(3);
const MID_W = width(10);
const MID_H = height(3);
const MID_GAP = width(8);
const BASE_UNDERLINE_RATIO = 0.3;
const LEAD_OVERSHOOT = 0.18;
const TRAIL_DELAY_MS = 70;
const SETTLE_MS = 140;

const CustomeBottomTab = memo(({ state, descriptors, navigation }) => {
  const { buildHref } = useLinkBuilder();
  const { catalogVisible } = useSettingsDetail();

  // Expect setters from your context; fall back to no-ops if absent
  const detailCtx = useSettingsDetail() || {};
  const {
    orderDetailActive = false,
    productDetailActive = false,
    scannerActive = false,
    setOrderDetailActive = () => {},
    setProductDetailActive = () => {},
    setScannerActive = () => {},
  } = detailCtx;

  const ORDERS_ROUTE_NAME = (TabName && TabName.orderScreen) || 'Order';
  const SHOP_ROUTE_NAME = (TabName && TabName.shopScreen) || 'Shop';
  const HOME_ROUTE_NAME = (TabName && TabName.homeScreen) || 'Home';
  const CART_ROUTE_NAME = (TabName && TabName.cartScreen) || 'Cart';

  // Visible routes
  const routesAll = state?.routes ?? [];
  //   const routes = useMemo(() => routesAll.slice(0, 5), [routesAll]);
  const visibleTabLength = catalogVisible === 1 ? 5 : 4;
  const routes = useMemo(
    () =>
      routesAll
        // hide Catalog tab if catalogVisible !== 1
        .filter(route => {
          if (
            route.name === 'Catalog' ||
            route.name === (TabName && TabName.catalog)
          ) {
            return catalogVisible === 1;
          }
          return true;
        })
        .slice(0, visibleTabLength),
    [routesAll, catalogVisible, visibleTabLength],
  );

  // Actual active name
  const activeRouteName =
    routesAll?.[state?.index ?? 0]?.name || routes?.[0]?.name || '';

  // Visual focus override while inside detail screens
  const visualRouteName =
    productDetailActive || scannerActive
      ? SHOP_ROUTE_NAME
      : orderDetailActive
      ? ORDERS_ROUTE_NAME
      : activeRouteName;

  let visualIndex = routes.findIndex(r => r?.name === visualRouteName);
  if (visualIndex === 0) visualIndex = 0;
  if (visualIndex < 0) visualIndex = -1;

  // Geometry
  const W = useSharedValue(0);
  const tabW = useDerivedValue(
    () => (routes.length ? W.value / routes.length : 0),
    [routes.length],
  );
  const baseW = useDerivedValue(() => tabW.value * BASE_UNDERLINE_RATIO);

  const leftX = useSharedValue(0);
  const rightX = useSharedValue(0);
  const midCx = useSharedValue(0);
  const midOpacity = useSharedValue(0);

  const uiIndex = useSharedValue(visualIndex);
  const focusIndex = useSharedValue(visualIndex);
  const prevIndex = useSharedValue(visualIndex);

  const onLayout = e => {
    W.value = e?.nativeEvent?.layout?.width ?? 0;
    const count = routes.length || 1;
    const vi = uiIndex.value;
    const tw = count ? W.value / count : 0;
    const cx = vi * tw + tw * 0.5;
    const bw = baseW.value || 0;

    leftX.value = cx - bw / 2;
    rightX.value = cx + bw / 2;
    midCx.value = cx;
    prevIndex.value = vi;
    focusIndex.value = vi;
  };

  // React to visual index
  useEffect(() => {
    uiIndex.value = visualIndex;
    focusIndex.value = withTiming(visualIndex, {
      duration: 190,
      easing: Easing.out(Easing.quad),
    });
  }, [visualIndex]);

  // Underline travel anim
  useDerivedValue(() => {
    if (!tabW.value) return;
    const curr = prevIndex.value;
    const next = uiIndex.value;
    if (curr === next) return;

    const dir = Math.sign(next - curr);
    const cx = next * tabW.value + tabW.value * 0.5;
    const L = cx - baseW.value / 2;
    const R = cx + baseW.value / 2;
    const overshoot = tabW.value * LEAD_OVERSHOOT;

    midCx.value = withTiming(cx, {
      duration: 260,
      easing: Easing.out(Easing.cubic),
    });
    midOpacity.value = withSequence(
      withTiming(1, { duration: 90 }),
      withDelay(220, withTiming(0, { duration: 140 })),
    );

    if (dir > 0) {
      rightX.value = withSequence(
        withTiming(R + overshoot, {
          duration: 160,
          easing: Easing.out(Easing.cubic),
        }),
        withTiming(R, { duration: SETTLE_MS, easing: Easing.out(Easing.quad) }),
      );
      leftX.value = withDelay(
        TRAIL_DELAY_MS,
        withSpring(L, { stiffness: 300, damping: 20, mass: 0.8 }),
      );
    } else {
      leftX.value = withSequence(
        withTiming(L - overshoot, {
          duration: 160,
          easing: Easing.out(Easing.cubic),
        }),
        withTiming(L, { duration: SETTLE_MS, easing: Easing.out(Easing.quad) }),
      );
      rightX.value = withDelay(
        TRAIL_DELAY_MS,
        withSpring(R, { stiffness: 300, damping: 20, mass: 0.8 }),
      );
    }
    prevIndex.value = next;
  });

  // Styles
  const underlineAS = useAnimatedStyle(() => {
    const l = leftX.value;
    const r = rightX.value;
    const w = Math.max(0, r - l);
    return { transform: [{ translateX: l }], width: w };
  });
  const midLeftAS = useAnimatedStyle(() => ({
    opacity: midOpacity.value,
    transform: [{ translateX: midCx.value - MID_GAP / 2 - MID_W }],
  }));
  const midRightAS = useAnimatedStyle(() => ({
    opacity: midOpacity.value,
    transform: [{ translateX: midCx.value + MID_GAP / 2 }],
  }));

  // Root screens (adjust to your stack roots)
  const ROOT_SCREENS = {
    [ORDERS_ROUTE_NAME]: 'OrderScreen',
    [SHOP_ROUTE_NAME]: 'ShopScreen',
    [HOME_ROUTE_NAME]: 'HomeScreen',
    [CART_ROUTE_NAME]: 'CartScreen',
    Profile: 'ProfileScreen',
  };

  // Go to tab root
  const openTabRoot = tabName => {
    const root = ROOT_SCREENS[tabName];
    if (root) {
      navigation.dispatch(
        CommonActions.navigate({ name: tabName, params: { screen: root } }),
      );
    } else {
      navigation.navigate(tabName);
    }
  };

  // Clear detail overrides so visual focus follows the real active tab
  const clearDetailFlags = () => {
    if (productDetailActive) setProductDetailActive(false);
    if (orderDetailActive) setOrderDetailActive(false);
    if (scannerActive) setScannerActive(false);
  };

  return (
    <View style={styles.root} onLayout={onLayout}>
      <Shadow
        distance={5}
        startColor={Color.shadowColor}
        finalColor={Color.shadowColor}
        offset={[0, -1]}
        corners={scale(16)}
        paintInside
        sides={{ top: true, bottom: false, start: false, end: false }}
        style={styles.shadowWrap}
      >
        <View style={styles.container}>
          <Animated.View
            pointerEvents="none"
            style={[styles.underline, underlineAS]}
          />
          <Animated.View
            pointerEvents="none"
            style={[styles.midDash, midLeftAS]}
          />
          <Animated.View
            pointerEvents="none"
            style={[styles.midDash, midRightAS]}
          />

          {routes.map((route, index) => {
            if (!route) return null;
            const descriptor = descriptors?.[route.key] || {};
            const options = descriptor.options || {};
            const label = options.tabBarLabel ?? options.title ?? route.name;
            const isVisuallyFocused = index === visualIndex;
            const iconUrl = getIcon(route.name);

            const onPress = () => {
              const evt = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (evt.defaultPrevented) return;

              // Clear overrides so highlight updates to the newly active tab
              clearDetailFlags();

              // Always open the pressed tab at its root
              openTabRoot(route.name);
            };

            const onLongPress = () => {
              navigation.emit({ type: 'tabLongPress', target: route.key });
            };

            const iconAS = useAnimatedStyle(() => {
              const dist = Math.abs(focusIndex.value - index);
              const p = 1 - Math.min(1, dist);
              const ty = interpolate(p, [0, 1], [0, -10], Extrapolation.CLAMP);
              const sc = interpolate(
                p,
                [0, 1],
                [0.9, 1.18],
                Extrapolation.CLAMP,
              );
              const tint = interpolateColor(
                p,
                [0, 1],
                [Color.Gray, Color.theme1],
              );
              return {
                transform: [{ translateY: ty }, { scale: sc }],
                opacity: interpolate(p, [0, 1], [0.6, 1]),
                tintColor: tint,
              };
            });

            const labelWrapAS = useAnimatedStyle(() => {
              const dist = Math.abs(focusIndex.value - index);
              const p = 1 - Math.min(1, dist);
              return {
                opacity: interpolate(p, [0, 1], [0, 1]),
                transform: [{ translateY: interpolate(p, [0, 1], [8, 0]) }],
              };
            });

            const labelColorAS = useAnimatedStyle(() => {
              const dist = Math.abs(focusIndex.value - index);
              const p = 1 - Math.min(1, dist);
              return {
                color: interpolateColor(
                  p,
                  [0, 1],
                  [Color.mediumGray, Color.theme1],
                ),
              };
            });

            return (
              <PlatformPressable
                key={route.key}
                href={
                  buildHref ? buildHref(route.name, route.params) : undefined
                }
                onPress={onPress}
                onLongPress={onLongPress}
                style={styles.tab}
                android_ripple={{
                  color: Color.theme1 + '18',
                  borderless: true,
                }}
                accessibilityState={isVisuallyFocused ? { selected: true } : {}}
              >
                <Animated.Image
                  source={iconUrl}
                  resizeMode="contain"
                  style={[
                    styles.icon,
                    iconAS,
                    {
                      marginBottom: isVisuallyFocused
                        ? margin(-15)
                        : margin(-28),
                    },
                  ]}
                />
                <Animated.View style={[styles.labelWrap, labelWrapAS]}>
                  <Animated.Text style={[styles.label, labelColorAS]}>
                    {label}
                  </Animated.Text>
                </Animated.View>
              </PlatformPressable>
            );
          })}
        </View>
      </Shadow>
    </View>
  );
});

const getIcon = name => {
  switch (name) {
    case 'Home':
    case TabName && TabName.homeScreen:
      return require('../assets/images/home.png');
    case 'Catalog':
    case TabName && TabName.catalog:
      return require('../assets/images/catalog.png');
    case 'Shop':
    case TabName && TabName.shopScreen:
      return require('../assets/images/shop.png');
    case 'Order':
    case TabName && TabName.orderScreen:
      return require('../assets/images/order.png');
    case 'Cart':
    case TabName && TabName.cartScreen:
      return require('../assets/images/cart.png');
    case 'Profile':
      return require('../assets/images/profile.png');
    default:
      return require('../assets/images/home.png');
  }
};

export default CustomeBottomTab;

const styles = StyleSheet.create({
  root: { width: '100%' },
  shadowWrap: { width: '100%' },
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    height: TAB_H,
    alignItems: 'center',
  },
  tab: {
    flex: 1,
    height: TAB_H,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: padding(8),
  },
  underline: {
    position: 'absolute',
    bottom: height(8),
    left: 0,
    height: LINE_H,
    borderRadius: LINE_H / 2,
    backgroundColor: Color.theme1,
  },
  midDash: {
    position: 'absolute',
    bottom: height(8),
    width: MID_W,
    height: MID_H,
    borderRadius: MID_H / 2,
    backgroundColor: Color.theme1,
  },
  icon: { width: width(27), height: height(27) },
  labelWrap: { marginTop: margin(4), overflow: 'hidden', alignItems: 'center' },
  label: {
    fontSize: font(12),
    fontFamily: Font.semiBold,
    marginTop: verticalScale(8),
  },
});

// import React, { memo, useMemo, useEffect } from 'react';
// import { StyleSheet, View } from 'react-native';
// import { PlatformPressable } from '@react-navigation/elements';
// import { useLinkBuilder, CommonActions } from '@react-navigation/native';
// import Animated, {
//   Easing,
//   Extrapolation,
//   interpolate,
//   interpolateColor,
//   useAnimatedStyle,
//   useDerivedValue,
//   useSharedValue,
//   withDelay,
//   withSequence,
//   withSpring,
//   withTiming,
// } from 'react-native-reanimated';
// import { Shadow } from 'react-native-shadow-2';

// import Color from '../component/Color';
// import Font from '../component/Font';
// import {
//   font,
//   height,
//   margin,
//   padding,
//   scale,
//   verticalScale,
//   width,
// } from '../component/Responsive';
// import { useSettingsDetail } from '../context/MobileSettingContext';
// import { TabName } from '../component/NavigationKey';

// const TAB_H = height(80);
// const LINE_H = height(3);
// const MID_W = width(10);
// const MID_H = height(3);
// const MID_GAP = width(8);
// const BASE_UNDERLINE_RATIO = 0.3;
// const LEAD_OVERSHOOT = 0.18;
// const TRAIL_DELAY_MS = 70;
// const SETTLE_MS = 140;

// const CustomeBottomTab = memo(({ state, descriptors, navigation }) => {
//   const { buildHref } = useLinkBuilder();
//   const { catalogVisible } = useSettingsDetail();

//   // Expect setters from your context; fall back to no-ops if absent
//   const detailCtx = useSettingsDetail() || {};
//   const {
//     orderDetailActive = false,
//     productDetailActive = false,
//     scannerActive = false,
//     setOrderDetailActive = () => {},
//     setProductDetailActive = () => {},
//     setScannerActive = () => {},
//   } = detailCtx;

//   const ORDERS_ROUTE_NAME = (TabName && TabName.orderScreen) || 'Order';
//   const SHOP_ROUTE_NAME = (TabName && TabName.shopScreen) || 'Shop';
//   const HOME_ROUTE_NAME = (TabName && TabName.homeScreen) || 'Home';
//   const CART_ROUTE_NAME = (TabName && TabName.cartScreen) || 'Cart';

//   // ======================= ROUTES / INDEXES ======================= //

//   const routesAll = state?.routes ?? [];

//   const visibleTabLength = catalogVisible === 1 ? 5 : 4;
//   const routes = useMemo(
//     () =>
//       routesAll
//         // hide Catalog tab if catalogVisible !== 1
//         .filter(route => {
//           if (
//             route.name === 'Catalog' ||
//             route.name === (TabName && TabName.catalog)
//           ) {
//             return catalogVisible === 1;
//           }
//           return true;
//         })
//         .slice(0, visibleTabLength),
//     [routesAll, catalogVisible, visibleTabLength],
//   );

//   // Real active tab index from navigation state
//   const baseIndex = state?.index ?? 0;

//   // Indexes of Shop / Orders in the currently visible tab list
//   const shopIndex = useMemo(
//     () => routes.findIndex(r => r?.name === SHOP_ROUTE_NAME),
//     [routes, SHOP_ROUTE_NAME],
//   );

//   const ordersIndex = useMemo(
//     () => routes.findIndex(r => r?.name === ORDERS_ROUTE_NAME),
//     [routes, ORDERS_ROUTE_NAME],
//   );

//   // Decide what should be visually highlighted
//   const visualIndex = useMemo(() => {
//     if (scannerActive || productDetailActive) {
//       // Scanner OR product detail → highlight Shop tab
//       return shopIndex !== -1 ? shopIndex : baseIndex;
//     }
//     if (orderDetailActive) {
//       // Order detail → highlight Orders tab
//       return ordersIndex !== -1 ? ordersIndex : baseIndex;
//     }
//     // Normal case → follow real active tab
//     return baseIndex;
//   }, [
//     scannerActive,
//     productDetailActive,
//     orderDetailActive,
//     shopIndex,
//     ordersIndex,
//     baseIndex,
//   ]);

//   // ======================= GEOMETRY / ANIM STATE ======================= //

//   const W = useSharedValue(0);
//   const tabW = useDerivedValue(
//     () => (routes.length ? W.value / routes.length : 0),
//     [routes.length],
//   );
//   const baseW = useDerivedValue(() => tabW.value * BASE_UNDERLINE_RATIO);

//   const leftX = useSharedValue(0);
//   const rightX = useSharedValue(0);
//   const midCx = useSharedValue(0);
//   const midOpacity = useSharedValue(0);

//   const uiIndex = useSharedValue(visualIndex);
//   const focusIndex = useSharedValue(visualIndex);
//   const prevIndex = useSharedValue(visualIndex);

//   const onLayout = e => {
//     W.value = e?.nativeEvent?.layout?.width ?? 0;
//     const count = routes.length || 1;
//     const vi = uiIndex.value < 0 ? 0 : uiIndex.value;
//     const tw = count ? W.value / count : 0;
//     const cx = vi * tw + tw * 0.5;
//     const bw = baseW.value || 0;

//     leftX.value = cx - bw / 2;
//     rightX.value = cx + bw / 2;
//     midCx.value = cx;
//     prevIndex.value = vi;
//     focusIndex.value = vi;
//   };

//   // React to visual index changes
//   useEffect(() => {
//     if (visualIndex < 0) return;
//     uiIndex.value = visualIndex;
//     focusIndex.value = withTiming(visualIndex, {
//       duration: 190,
//       easing: Easing.out(Easing.quad),
//     });
//   }, [visualIndex]);

//   // Underline travel animation
//   useDerivedValue(() => {
//     if (!tabW.value) return;
//     const curr = prevIndex.value;
//     const next = uiIndex.value;
//     if (curr === next || next < 0) return;

//     const dir = Math.sign(next - curr);
//     const cx = next * tabW.value + tabW.value * 0.5;
//     const L = cx - baseW.value / 2;
//     const R = cx + baseW.value / 2;
//     const overshoot = tabW.value * LEAD_OVERSHOOT;

//     midCx.value = withTiming(cx, {
//       duration: 260,
//       easing: Easing.out(Easing.cubic),
//     });
//     midOpacity.value = withSequence(
//       withTiming(1, { duration: 90 }),
//       withDelay(220, withTiming(0, { duration: 140 })),
//     );

//     if (dir > 0) {
//       // Move right
//       rightX.value = withSequence(
//         withTiming(R + overshoot, {
//           duration: 160,
//           easing: Easing.out(Easing.cubic),
//         }),
//         withTiming(R, { duration: SETTLE_MS, easing: Easing.out(Easing.quad) }),
//       );
//       leftX.value = withDelay(
//         TRAIL_DELAY_MS,
//         withSpring(L, { stiffness: 300, damping: 20, mass: 0.8 }),
//       );
//     } else {
//       // Move left
//       leftX.value = withSequence(
//         withTiming(L - overshoot, {
//           duration: 160,
//           easing: Easing.out(Easing.cubic),
//         }),
//         withTiming(L, { duration: SETTLE_MS, easing: Easing.out(Easing.quad) }),
//       );
//       rightX.value = withDelay(
//         TRAIL_DELAY_MS,
//         withSpring(R, { stiffness: 300, damping: 20, mass: 0.8 }),
//       );
//     }
//     prevIndex.value = next;
//   });

//   // ======================= ANIMATED STYLES ======================= //

//   const underlineAS = useAnimatedStyle(() => {
//     const l = leftX.value;
//     const r = rightX.value;
//     const w = Math.max(0, r - l);
//     return { transform: [{ translateX: l }], width: w };
//   });

//   const midLeftAS = useAnimatedStyle(() => ({
//     opacity: midOpacity.value,
//     transform: [{ translateX: midCx.value - MID_GAP / 2 - MID_W }],
//   }));

//   const midRightAS = useAnimatedStyle(() => ({
//     opacity: midOpacity.value,
//     transform: [{ translateX: midCx.value + MID_GAP / 2 }],
//   }));

//   // Root screens (adjust to your stack roots)
//   const ROOT_SCREENS = {
//     [ORDERS_ROUTE_NAME]: 'OrderScreen',
//     [SHOP_ROUTE_NAME]: 'ShopScreen',
//     [HOME_ROUTE_NAME]: 'HomeScreen',
//     [CART_ROUTE_NAME]: 'CartScreen',
//     Profile: 'ProfileScreen',
//   };

//   // Go to tab root
//   const openTabRoot = tabName => {
//     const root = ROOT_SCREENS[tabName];
//     if (root) {
//       navigation.dispatch(
//         CommonActions.navigate({ name: tabName, params: { screen: root } }),
//       );
//     } else {
//       navigation.navigate(tabName);
//     }
//   };

//   // Clear detail overrides so visual focus follows the real active tab
//   const clearDetailFlags = () => {
//     if (productDetailActive) setProductDetailActive(false);
//     if (orderDetailActive) setOrderDetailActive(false);
//     if (scannerActive) setScannerActive(false);
//   };

//   // ======================= RENDER ======================= //

//   return (
//     <View style={styles.root} onLayout={onLayout}>
//       <Shadow
//         distance={5}
//         startColor={Color.shadowColor}
//         finalColor={Color.shadowColor}
//         offset={[0, -1]}
//         corners={scale(16)}
//         paintInside
//         sides={{ top: true, bottom: false, start: false, end: false }}
//         style={styles.shadowWrap}
//       >
//         <View style={styles.container}>
//           {/* Bottom underline */}
//           <Animated.View
//             pointerEvents="none"
//             style={[styles.underline, underlineAS]}
//           />
//           {/* Little center dashes */}
//           <Animated.View
//             pointerEvents="none"
//             style={[styles.midDash, midLeftAS]}
//           />
//           <Animated.View
//             pointerEvents="none"
//             style={[styles.midDash, midRightAS]}
//           />

//           {routes.map((route, index) => {
//             if (!route) return null;
//             const descriptor = descriptors?.[route.key] || {};
//             const options = descriptor.options || {};
//             const label = options.tabBarLabel ?? options.title ?? route.name;
//             const isVisuallyFocused = index === visualIndex;
//             const iconUrl = getIcon(route.name);

//             const onPress = () => {
//               const evt = navigation.emit({
//                 type: 'tabPress',
//                 target: route.key,
//                 canPreventDefault: true,
//               });
//               if (evt.defaultPrevented) return;

//               // Clear overrides so highlight updates to the newly active tab
//               clearDetailFlags();

//               // Always open the pressed tab at its root
//               openTabRoot(route.name);
//             };

//             const onLongPress = () => {
//               navigation.emit({ type: 'tabLongPress', target: route.key });
//             };

//             const iconAS = useAnimatedStyle(() => {
//               const dist = Math.abs(focusIndex.value - index);
//               const p = 1 - Math.min(1, dist);
//               const ty = interpolate(p, [0, 1], [0, -10], Extrapolation.CLAMP);
//               const sc = interpolate(
//                 p,
//                 [0, 1],
//                 [0.9, 1.18],
//                 Extrapolation.CLAMP,
//               );
//               const tint = interpolateColor(
//                 p,
//                 [0, 1],
//                 [Color.Gray, Color.theme1],
//               );
//               return {
//                 transform: [{ translateY: ty }, { scale: sc }],
//                 opacity: interpolate(p, [0, 1], [0.6, 1]),
//                 tintColor: tint,
//               };
//             });

//             const labelWrapAS = useAnimatedStyle(() => {
//               const dist = Math.abs(focusIndex.value - index);
//               const p = 1 - Math.min(1, dist);
//               return {
//                 opacity: interpolate(p, [0, 1], [0, 1]),
//                 transform: [{ translateY: interpolate(p, [0, 1], [8, 0]) }],
//               };
//             });

//             const labelColorAS = useAnimatedStyle(() => {
//               const dist = Math.abs(focusIndex.value - index);
//               const p = 1 - Math.min(1, dist);
//               return {
//                 color: interpolateColor(
//                   p,
//                   [0, 1],
//                   [Color.mediumGray, Color.theme1],
//                 ),
//               };
//             });

//             return (
//               <PlatformPressable
//                 key={route.key}
//                 href={
//                   buildHref ? buildHref(route.name, route.params) : undefined
//                 }
//                 onPress={onPress}
//                 onLongPress={onLongPress}
//                 style={styles.tab}
//                 android_ripple={{
//                   color: Color.theme1 + '18',
//                   borderless: true,
//                 }}
//                 accessibilityState={isVisuallyFocused ? { selected: true } : {}}
//               >
//                 <Animated.Image
//                   source={iconUrl}
//                   resizeMode="contain"
//                   style={[
//                     styles.icon,
//                     iconAS,
//                     {
//                       marginBottom: isVisuallyFocused
//                         ? margin(-15)
//                         : margin(-28),
//                     },
//                   ]}
//                 />
//                 <Animated.View style={[styles.labelWrap, labelWrapAS]}>
//                   <Animated.Text style={[styles.label, labelColorAS]}>
//                     {label}
//                   </Animated.Text>
//                 </Animated.View>
//               </PlatformPressable>
//             );
//           })}
//         </View>
//       </Shadow>
//     </View>
//   );
// });

// const getIcon = name => {
//   switch (name) {
//     case 'Home':
//     case TabName && TabName.homeScreen:
//       return require('../assets/images/home.png');
//     case 'Catalog':
//     case TabName && TabName.catalog:
//       return require('../assets/images/catalog.png');
//     case 'Shop':
//     case TabName && TabName.shopScreen:
//       return require('../assets/images/shop.png');
//     case 'Order':
//     case TabName && TabName.orderScreen:
//       return require('../assets/images/order.png');
//     case 'Cart':
//     case TabName && TabName.cartScreen:
//       return require('../assets/images/cart.png');
//     case 'Profile':
//       return require('../assets/images/profile.png');
//     default:
//       return require('../assets/images/home.png');
//   }
// };

// export default CustomeBottomTab;

// const styles = StyleSheet.create({
//   root: { width: '100%' },
//   shadowWrap: { width: '100%' },
//   container: {
//     flexDirection: 'row',
//     backgroundColor: '#fff',
//     height: TAB_H,
//     alignItems: 'center',
//   },
//   tab: {
//     flex: 1,
//     height: TAB_H,
//     alignItems: 'center',
//     justifyContent: 'center',
//     paddingVertical: padding(8),
//   },
//   underline: {
//     position: 'absolute',
//     bottom: height(8),
//     left: 0,
//     height: LINE_H,
//     borderRadius: LINE_H / 2,
//     backgroundColor: Color.theme1,
//   },
//   midDash: {
//     position: 'absolute',
//     bottom: height(8),
//     width: MID_W,
//     height: MID_H,
//     borderRadius: MID_H / 2,
//     backgroundColor: Color.theme1,
//   },
//   icon: { width: width(27), height: height(27) },
//   labelWrap: { marginTop: margin(4), overflow: 'hidden', alignItems: 'center' },
//   label: {
//     fontSize: font(12),
//     fontFamily: Font.semiBold,
//     marginTop: verticalScale(8),
//   },
// });
