// import {
//   Dimensions,
//   Image,
//   Pressable,
//   StyleSheet,
//   Text,
//   View,
//   ScrollView,
//   Linking,
//   BackHandler,
// } from 'react-native';
// import React, { useCallback, useEffect, useRef, useState } from 'react';
// import RenderHtml from 'react-native-render-html';
// import Color from '../../component/Color';
// import Font from '../../component/Font';
// import Feather from 'react-native-vector-icons/Feather';
// import { Share } from 'react-native';
// import CustomHeader from '../../custome/CustomeHeader';
// import { Images } from '../../component/Images';
// import { screenName, TabName } from '../../component/NavigationKey';
// import {
//   useFocusEffect,
//   useIsFocused,
//   useNavigation,
//   useRoute,
// } from '@react-navigation/native';
// import { strings } from '../../language/strings';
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
// import { apiGet, apiPost } from '../../api/ApiService';
// import Api from '../../api/EndPoint';
// import { useUserDetail } from '../../context/UserContext';
// import Carousel from 'react-native-reanimated-carousel';
// import Ionicons from 'react-native-vector-icons/Ionicons';
// import showMessageonTheScreen from '../../component/ShowMessageOnTheScreen';
// import CustomeBottomsheet from '../../custome/CustomeBottomsheet';
// import ProductDetailSkeleton from '../../skeleton/product/ProductDetailSkeleton';
// import { useSettingsDetail } from '../../context/MobileSettingContext';

// // ---- Reanimated imports ----
// import Animated, {
//   useSharedValue,
//   useAnimatedStyle,
//   withTiming,
//   withSpring,
//   withRepeat,
//   interpolateColor,
//   runOnJS,
//   interpolate,
//   withDelay,
// } from 'react-native-reanimated';

// const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// const screenWidth = Dimensions.get('window').width;

// /* -------------------------------------------------------------------------- */
// /*                          Reusable staggered wrapper                        */
// /* -------------------------------------------------------------------------- */

// const FadeInStaggerItem = ({ index = 0, children, style }) => {
//   const appear = useSharedValue(0);

//   useEffect(() => {
//     appear.value = withDelay(
//       index * 80,
//       withTiming(1, {
//         duration: 260,
//       }),
//     );
//   }, [index, appear]);

//   const aStyle = useAnimatedStyle(() => {
//     const opacity = appear.value;
//     const translateY = interpolate(appear.value, [0, 1], [14, 0]);
//     return {
//       opacity,
//       transform: [{ translateY }],
//     };
//   });

//   return <Animated.View style={[aStyle, style]}>{children}</Animated.View>;
// };

// /* -------------------------------------------------------------------------- */
// /*                          Product Detail Screen                             */
// /* -------------------------------------------------------------------------- */

// const ProductDetailScreen = () => {
//   const route = useRoute();
//   const navigation = useNavigation();
//   const isFocused = useIsFocused();
//   const bannerRef = useRef(null);
//   const varientSheetRef = useRef();

//   const [visible, setVisible] = useState(false);
//   const [productData, setProductData] = useState({});
//   const [price, setPrice] = useState('');
//   const [mrp, setMrp] = useState('');
//   const [activeIndex, setActiveIndex] = useState(0);

//   // WooCommerce-style variant state
//   const [selectedOptions, setSelectedOptions] = useState({}); // { Size: '11 inch', Color: 'Red' }
//   const [selectedVariant, setSelectedVariant] = useState(null); // the chosen combination
//   const [selectedVariantId, setSelectedVariantId] = useState(null);
//   const [activeAttributeForSheet, setActiveAttributeForSheet] = useState(null);

//   const { token } = useUserDetail();
//   const { setProductDetailActive, setOrderDetailActive, setScannerActive } =
//     useSettingsDetail();

//   const { productId, screen } = route.params || {};

//   // helper: attributes & combinations from backend
//   const attributes =
//     productData?.variant_attributes || productData?.variants || [];
//   const combinations = productData?.variant_combinations || [];

//   const isVariableProduct =
//     Array.isArray(attributes) &&
//     attributes.length > 0 &&
//     Array.isArray(combinations) &&
//     combinations.length > 0;

//   // -------------------------------- life cycle --------------------------------

//   useEffect(() => {
//     // reset variant state when product changes / screen refocus
//     setSelectedOptions({});
//     setSelectedVariant(null);
//     setSelectedVariantId(null);
//     getProductData();
//   }, [getProductData, isFocused]);

//   useFocusEffect(
//     useCallback(() => {
//       const backHandler = BackHandler.addEventListener(
//         'hardwareBackPress',
//         () => {
//           // clear selection when leaving
//           setSelectedOptions({});
//           setSelectedVariant(null);
//           setSelectedVariantId(null);

//           screen === 'ShopScreen'
//             ? navigation.navigate(TabName.shopScreen)
//             : screen === 'CartScreen'
//             ? navigation.navigate(TabName.cartScreen)
//             : screen === 'WishlistScreen'
//             ? navigation.navigate(screenName.wishlist)
//             : screen === 'orderDetailScreen'
//             ? navigation.navigate(screenName.orderDetail)
//             : screen === 'Scanner'
//             ? navigation.navigate(TabName.shopScreen)
//             : navigation.navigate(TabName.homeScreen);

//           return true;
//         },
//       );

//       setProductDetailActive(true);
//       setScannerActive(false);
//       setOrderDetailActive(false);

//       return () => {
//         if (screen === 'orderDetailScreen') {
//           setOrderDetailActive(true);
//         }
//         setProductDetailActive(false);
//         backHandler.remove();
//       };
//     }, [
//       navigation,
//       screen,
//       setOrderDetailActive,
//       setProductDetailActive,
//       setScannerActive,
//     ]),
//   );

//   const shareContent = async () => {
//     try {
//       const content = {
//         message: `${productData?.share_message}\n${productData?.share_url}`,
//       };
//       await Share.share(content);
//     } catch (error) {
//       console.error('Error sharing:', error?.message);
//     }
//   };

//   // ========================================= Api ======================================== //

//   const getProductData = useCallback(
//     async (refetch = false) => {
//       try {
//         if (!refetch) setVisible(true);
//         if (!productId) {
//           setVisible(false);
//           return;
//         }

//         const response = await apiGet(
//           `${Api.productDetail}/${productId}`,
//           token,
//         );

//         console.log('response product detail ===>', response);

//         if (response.status) {
//           const p = response.product;
//           setProductData(p);

//           // default price = product-level
//           if (p?.discount_price) {
//             setPrice(p.discount_price);
//             setMrp(p.price);
//           } else {
//             setPrice('');
//             setMrp(p?.price ?? '');
//           }

//           // reset variant selection
//           setSelectedOptions({});
//           setSelectedVariant(null);
//           setSelectedVariantId(null);
//         }
//       } catch (error) {
//         console.log('error in get product detail api', error);
//       } finally {
//         setVisible(false);
//       }
//     },
//     [token, productId],
//   );

//   const addToCart = useCallback(async () => {
//     const formData = new FormData();
//     formData.append('product_id', String(productData?.id));

//     if (isVariableProduct && selectedVariantId) {
//       formData.append('variant_id', String(selectedVariantId));
//     }

//     // current behaviour: 1 unit quantity, boxes/cartons optional
//     formData.append('quantity', '1');

//     try {
//       const response = await apiPost(Api.addToCart, token, formData);
//       return response;
//     } catch (error) {
//       console.log('error in add to cart api', error);
//       return { status: false, message: 'Something went wrong' };
//     }
//   }, [token, productData, selectedVariantId, isVariableProduct]);

//   const addToWishlist = useCallback(async () => {
//     const formData = new FormData();
//     formData.append('product_id', String(productData?.id));

//     try {
//       const response = await apiPost(Api.addToWishlist, token, formData);
//       if (response.status) {
//         getProductData(true);
//       }
//       showMessageonTheScreen(response.message);
//     } catch (error) {
//       console.log('error in add to wishlist api', error);
//     }
//   }, [token, getProductData, productData]);

//   const removeFromWishlist = useCallback(async () => {
//     const formData = new FormData();
//     formData.append('product_id', String(productData?.id));

//     try {
//       const response = await apiPost(Api.removeFromWishlist, token, formData);
//       if (response?.status) {
//         getProductData(true);
//       }
//       showMessageonTheScreen(response?.message);
//     } catch (error) {
//       console.log('error in remove from wishlist api', error);
//     }
//   }, [token, getProductData, productData]);

//   // ========================================= Variant helpers ======================================== //

//   const findMatchingVariant = useCallback(
//     optionsMap => {
//       if (!Array.isArray(combinations) || combinations.length === 0) {
//         return null;
//       }

//       // all attributes must be selected
//       const attrNames = (attributes || []).map(a => a.name);
//       const allSelected = attrNames.every(
//         name => optionsMap[name] && optionsMap[name].length > 0,
//       );
//       if (!allSelected) return null;

//       // match combination where every option matches
//       const candidate = combinations.find(c => {
//         if (!Array.isArray(c.options)) return false;
//         return (
//           c.options.length === attrNames.length &&
//           c.options.every(opt => optionsMap[opt.name] === opt.value)
//         );
//       });

//       return candidate || null;
//     },
//     [attributes, combinations],
//   );

//   const handleSelectOption = useCallback(
//     (attributeName, value) => {
//       const next = {
//         ...selectedOptions,
//         [attributeName]: value,
//       };
//       setSelectedOptions(next);

//       const match = findMatchingVariant(next);

//       if (match) {
//         setSelectedVariant(match);
//         setSelectedVariantId(match.id);

//         // pricing logic: mimic WooCommerce – show discount if exists
//         if (match.discount_price) {
//           setPrice(match.discount_price);
//           setMrp(match.price ?? match.final_price ?? '');
//         } else if (match.final_price) {
//           setPrice(match.final_price);
//           setMrp('');
//         } else {
//           setPrice(match.price ?? '');
//           setMrp('');
//         }
//       } else {
//         // no valid combination for this selection
//         setSelectedVariant(null);
//         setSelectedVariantId(null);

//         // fallback to product price
//         if (productData?.discount_price) {
//           setPrice(productData.discount_price);
//           setMrp(productData.price);
//         } else {
//           setPrice('');
//           setMrp(productData?.price ?? '');
//         }

//         showMessageonTheScreen('This combination is not available.');
//       }

//       // close sheet after select
//       onCloseBottomsheet();
//     },
//     [selectedOptions, findMatchingVariant, productData],
//   );

//   const getSelectedValueForAttribute = name => selectedOptions?.[name] || '';

//   const getVariantSummaryLabel = () => {
//     if (!attributes || attributes.length === 0) return '';
//     const parts = [];
//     attributes.forEach(a => {
//       if (selectedOptions[a.name]) {
//         parts.push(`${a.name}: ${selectedOptions[a.name]}`);
//       }
//     });
//     return parts.join(' • ');
//   };

//   // ========================================= Animation: Add to Cart PROCESS ======================================== //

//   const BASE_W = Math.round(screenWidth * 0.9);
//   const LOADER_W = scale(56);

//   const btnWidth = useSharedValue(BASE_W);
//   const btnRadius = useSharedValue(radius(5));
//   const btnBgPhase = useSharedValue(0);
//   const labelOpacity = useSharedValue(1);

//   const spinnerOpacity = useSharedValue(0);
//   const spinnerRot = useSharedValue(0);

//   const checkScale = useSharedValue(0);
//   const [adding, setAdding] = useState(false);

//   const processBtnStyle = useAnimatedStyle(() => ({
//     width: btnWidth.value,
//     borderRadius: btnRadius.value,
//     backgroundColor: interpolateColor(
//       btnBgPhase.value,
//       [0, 1],
//       [Color.theme1, '#22c55e'],
//     ),
//   }));

//   const labelStyle = useAnimatedStyle(() => ({
//     opacity: labelOpacity.value,
//   }));

//   const spinnerStyle = useAnimatedStyle(() => ({
//     opacity: spinnerOpacity.value,
//     transform: [{ rotate: `${spinnerRot.value}deg` }],
//   }));

//   const checkStyle = useAnimatedStyle(() => ({
//     transform: [{ scale: checkScale.value }],
//     opacity: checkScale.value,
//   }));

//   const onAddToCartProcess = () => {
//     if (adding) return;

//     // validate variant for variable products
//     if (isVariableProduct && !selectedVariantId) {
//       attributes?.forEach(attr => {
//         if (!selectedOptions[attr.name]) {
//           showMessageonTheScreen(`Please select ${attr.name}`);
//         }
//       });
//       return;
//     }

//     setAdding(true);

//     btnBgPhase.value = 0;
//     checkScale.value = 0;
//     spinnerOpacity.value = 0;

//     labelOpacity.value = withTiming(0, { duration: 200 });
//     btnWidth.value = withTiming(LOADER_W, { duration: 400 });
//     btnRadius.value = withTiming(LOADER_W / 2, { duration: 400 }, () => {
//       spinnerOpacity.value = withTiming(1, { duration: 100 });
//       spinnerRot.value = withRepeat(withTiming(360, { duration: 1000 }), -1);
//     });

//     (async () => {
//       const res = await addToCart();

//       if (res?.status) {
//         runOnJS(showMessageonTheScreen)(res.message);

//         spinnerOpacity.value = withTiming(0, { duration: 200 });
//         btnBgPhase.value = withTiming(1, { duration: 380 });
//         checkScale.value = withSpring(1, { damping: 10, stiffness: 400 });

//         setTimeout(() => {
//           checkScale.value = withTiming(0, { duration: 400 });
//           btnBgPhase.value = withTiming(0, { duration: 380 });
//           btnWidth.value = withTiming(BASE_W, { duration: 430 });
//           btnRadius.value = withTiming(radius(5), { duration: 430 });
//           labelOpacity.value = withTiming(1, { duration: 220 });
//           setAdding(false);
//         }, 700);
//       } else {
//         runOnJS(showMessageonTheScreen)(res?.message || 'Failed to add');
//         spinnerOpacity.value = withTiming(0, { duration: 200 });
//         btnWidth.value = withTiming(BASE_W, { duration: 400 });
//         btnRadius.value = withTiming(radius(5), { duration: 400 });
//         labelOpacity.value = withTiming(1, { duration: 220 });
//         setAdding(false);
//       }
//     })();
//   };

//   // ========================================= Bottomsheet ======================================== //

//   const onOpenBottomsheet = attributeName => {
//     setActiveAttributeForSheet(attributeName);
//     varientSheetRef.current?.show();
//   };

//   const onCloseBottomsheet = () => {
//     varientSheetRef.current?.hide();
//   };

//   const carousalRenderItem = useCallback(({ item }) => {
//     return (
//       <View style={styles.imageContainer}>
//         <Image
//           source={{ uri: item }}
//           style={styles.image}
//           resizeMode="contain"
//         />
//       </View>
//     );
//   }, []);

//   // HTML config
//   const htmlConfig = {
//     contentWidth: screenWidth - 30,
//     tagsStyles: {
//       h1: {
//         fontSize: font(24),
//         fontFamily: Font.bold,
//         color: Color.Black,
//         marginBottom: margin(15),
//         marginTop: margin(20),
//       },
//       h2: {
//         fontSize: font(20),
//         fontFamily: Font.semiBold,
//         color: Color.Black,
//         marginBottom: margin(10),
//         marginTop: margin(15),
//       },
//       h3: {
//         fontSize: font(18),
//         fontFamily: Font.semiBold,
//         color: Color.Black,
//         marginBottom: margin(8),
//         marginTop: margin(12),
//       },
//       h4: {
//         fontSize: font(16),
//         fontFamily: Font.semiBold,
//         color: Color.Black,
//         marginBottom: margin(8),
//         marginTop: margin(10),
//       },
//       h5: {
//         fontSize: font(15),
//         fontFamily: Font.semiBold,
//         color: Color.Black,
//         marginBottom: margin(6),
//         marginTop: margin(8),
//       },
//       h6: {
//         fontSize: font(14),
//         fontFamily: Font.semiBold,
//         color: Color.Black,
//         marginBottom: margin(5),
//         marginTop: margin(6),
//       },
//       p: {
//         fontSize: font(14),
//         fontFamily: Font.regular,
//         color: Color.Black,
//         lineHeight: verticalScale(20),
//         marginBottom: margin(10),
//       },
//       strong: {
//         fontFamily: Font.bold,
//         color: Color.Black,
//       },
//       em: {
//         fontStyle: 'italic',
//         color: Color.Black,
//       },
//       u: {
//         textDecorationLine: 'underline',
//         color: Color.Black,
//       },
//       s: {
//         textDecorationLine: 'line-through',
//         color: Color.Gray,
//       },
//       code: {
//         fontFamily: 'monospace',
//         backgroundColor: Color.Gray + '20',
//         paddingHorizontal: scale(4),
//         paddingVertical: scale(2),
//         borderRadius: radius(3),
//         fontSize: font(13),
//       },
//       blockquote: {
//         backgroundColor: Color.Gray + '10',
//         borderLeftWidth: 4,
//         borderLeftColor: Color.Primary,
//         paddingHorizontal: padding(15),
//         paddingVertical: padding(10),
//         marginVertical: margin(10),
//         fontStyle: 'italic',
//       },
//       ul: {
//         marginLeft: margin(10),
//         marginBottom: margin(10),
//       },
//       ol: {
//         marginLeft: margin(10),
//         marginBottom: margin(10),
//       },
//       li: {
//         fontSize: font(14),
//         fontFamily: Font.regular,
//         color: Color.Black,
//         lineHeight: verticalScale(22),
//         marginBottom: margin(5),
//       },
//       a: {
//         color: Color.Primary,
//         textDecorationLine: 'underline',
//       },
//       table: {
//         borderWidth: 1,
//         borderColor: Color.Gray + '40',
//         borderRadius: radius(5),
//         marginVertical: margin(10),
//       },
//       th: {
//         backgroundColor: Color.Gray + '20',
//         padding: padding(10),
//         fontSize: font(14),
//         fontFamily: Font.semiBold,
//         color: Color.Black,
//         borderBottomWidth: 1,
//         borderBottomColor: Color.Gray + '30',
//       },
//       td: {
//         padding: padding(10),
//         fontSize: font(14),
//         fontFamily: Font.regular,
//         color: Color.Black,
//         borderBottomWidth: 1,
//         borderBottomColor: Color.Gray + '20',
//       },
//       tr: {
//         borderBottomWidth: 1,
//         borderBottomColor: Color.Gray + '30',
//       },
//     },
//     systemFonts: [Font.regular, Font.bold, Font.semiBold],
//     renderersProps: {
//       a: {
//         onPress: (_event, href) => {
//           Linking.openURL(href).catch(err =>
//             console.error('Error opening URL:', err),
//           );
//         },
//       },
//     },
//   };

//   const variantsCount = attributes?.length || 0;

//   return (
//     <View style={styles.container}>
//       <CustomHeader
//         showMenu={true}
//         title={strings.product}
//         rightIcons={[
//           {
//             icon: Images.wishlistIcon,
//             onPress: () => navigation.navigate(screenName.wishlist),
//           },
//         ]}
//       />

//       {visible ? (
//         <ProductDetailSkeleton isLoading={visible} />
//       ) : (
//         <View style={{ flex: 1 }}>
//           <ScrollView
//             style={styles.scrollContainer}
//             showsVerticalScrollIndicator={false}
//           >
//             <View style={styles.subContainer}>
//               {/* Carousel */}
//               <FadeInStaggerItem index={0}>
//                 <>
//                   {Array.isArray(productData?.images) &&
//                     productData.images.length > 0 && (
//                       <Carousel
//                         ref={bannerRef}
//                         width={screenWidth}
//                         height={verticalScale(400)}
//                         data={productData?.images}
//                         loop
//                         autoPlay={false}
//                         pagingEnabled
//                         scrollAnimationDuration={2000}
//                         defaultIndex={0}
//                         renderItem={carousalRenderItem}
//                         onProgressChange={(_, absoluteProgress) => {
//                           const idx = Math.round(absoluteProgress);
//                           if (idx !== activeIndex) setActiveIndex(idx);
//                         }}
//                       />
//                     )}

//                   <View style={styles.dotsWrap}>
//                     {productData?.images?.map((_, i) => {
//                       const isActive = i === activeIndex;
//                       return (
//                         <Pressable
//                           key={`dot-${i}`}
//                           onPress={() =>
//                             bannerRef.current?.scrollTo?.({
//                               index: i,
//                               animated: true,
//                             })
//                           }
//                           hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
//                           style={[styles.dot, isActive && styles.dotActive]}
//                         />
//                       );
//                     })}
//                   </View>
//                 </>
//               </FadeInStaggerItem>

//               {/* Product name */}
//               <FadeInStaggerItem index={1}>
//                 <Text style={styles.productName}>{productData?.name}</Text>
//               </FadeInStaggerItem>

//               {/* Price row + wishlist/share */}
//               {Object.keys(productData || {}).length > 0 && (
//                 <FadeInStaggerItem index={2}>
//                   <View style={styles.productInfoContainer}>
//                     {price ? (
//                       <View style={styles.priceView}>
//                         <Text style={styles.price}>₹{price}</Text>
//                         {mrp ? <Text style={styles.mrp}>₹{mrp}</Text> : null}
//                       </View>
//                     ) : (
//                       <View style={styles.priceView}>
//                         {mrp ? (
//                           <Text style={styles.mrpAsPrice}>₹{mrp}</Text>
//                         ) : null}
//                       </View>
//                     )}

//                     <View style={styles.iconView}>
//                       <Pressable
//                         onPress={() => {
//                           if (productData.wishlist) {
//                             removeFromWishlist();
//                           } else {
//                             addToWishlist();
//                           }
//                         }}
//                       >
//                         {productData.wishlist ? (
//                           <Ionicons
//                             name="heart"
//                             size={scale(22)}
//                             color={Color.Red}
//                           />
//                         ) : (
//                           <Ionicons
//                             name="heart-outline"
//                             size={scale(22)}
//                             color={Color.Black}
//                           />
//                         )}
//                       </Pressable>

//                       <Feather
//                         name="share-2"
//                         size={scale(23)}
//                         color={Color.Black}
//                         onPress={shareContent}
//                       />
//                     </View>
//                   </View>
//                 </FadeInStaggerItem>
//               )}

//               {/* Variant summary (under price) */}
//               {isVariableProduct && getVariantSummaryLabel().length > 0 && (
//                 <FadeInStaggerItem index={2.5}>
//                   <Text style={styles.variantSummary}>
//                     {getVariantSummaryLabel()}
//                   </Text>
//                 </FadeInStaggerItem>
//               )}

//               {/* Attribute selectors (like WooCommerce) */}
//               {attributes?.map((attr, index) => (
//                 <FadeInStaggerItem key={attr?.name || index} index={3 + index}>
//                   <View style={styles.row}>
//                     <Text style={styles.label}>{attr.name}</Text>
//                     <Pressable onPress={() => onOpenBottomsheet(attr.name)}>
//                       <View style={styles.variantButton}>
//                         <Text style={styles.variantButtonText}>
//                           {getSelectedValueForAttribute(attr.name) ||
//                             `Select ${attr.name}`}
//                         </Text>
//                       </View>
//                     </Pressable>
//                   </View>
//                 </FadeInStaggerItem>
//               ))}

//               {/* Description */}
//               {productData?.description && (
//                 <FadeInStaggerItem index={3 + variantsCount}>
//                   <View style={styles.descriptionSection}>
//                     <Text style={styles.sectionTitle}>
//                       {strings.productDescription || 'Product Description'}
//                     </Text>
//                     <RenderHtml
//                       contentWidth={screenWidth - 30}
//                       source={{ html: productData.description }}
//                       {...htmlConfig}
//                     />
//                   </View>
//                 </FadeInStaggerItem>
//               )}
//             </View>
//           </ScrollView>

//           {/* Add to cart animated button */}
//           <View
//             style={{
//               position: 'absolute',
//               left: 0,
//               right: 0,
//               bottom: verticalScale(0),
//             }}
//           >
//             <FadeInStaggerItem
//               index={4 + variantsCount}
//               style={{ alignItems: 'center' }}
//             >
//               <AnimatedPressable
//                 onPress={onAddToCartProcess}
//                 disabled={adding}
//                 style={[styles.processBtn, processBtnStyle]}
//               >
//                 <Animated.Text style={[styles.processLabel, labelStyle]}>
//                   {strings.addToCart}
//                 </Animated.Text>

//                 {/* <Animated.View style={[styles.spinner, spinnerStyle]} /> */}

//                 <Animated.View style={[styles.checkWrap, checkStyle]}>
//                   <Ionicons
//                     name="checkmark"
//                     size={scale(22)}
//                     color={Color.White}
//                   />
//                 </Animated.View>
//               </AnimatedPressable>

//               <View style={{ height: verticalScale(10) }} />
//             </FadeInStaggerItem>
//           </View>
//         </View>
//       )}

//       {/* ---- Variant bottom sheet: one attribute at a time ---- */}
//       {/* <CustomeBottomsheet
//         ref={varientSheetRef}
//         gestureEnabled={false}
//         backgroundColor="#FFFFFF"
//         indicatorColor="#E0E0E0"
//         indicatorWidth={60}
//         onClose={onCloseBottomsheet}
//         containerStyle={styles.varientBottomSheetContainer}
//       >
//         {activeAttributeForSheet ? (
//           <View>
//             <Text style={styles.bottomsheetHeading}>
//               {`Select ${activeAttributeForSheet}`}
//             </Text>
//             {attributes
//               ?.find(a => a.name === activeAttributeForSheet)
//               ?.values?.map(val => (
//                 <Pressable
//                   key={`${activeAttributeForSheet}-${val}`}
//                   onPress={() =>
//                     handleSelectOption(activeAttributeForSheet, val)
//                   }
//                   style={styles.varientPressable}
//                 >
//                   <Text style={styles.varientText}>{val}</Text>
//                 </Pressable>
//               ))}
//           </View>
//         ) : null}
//       </CustomeBottomsheet> */}

//       {/* ---- Variant bottom sheet: one attribute at a time ---- */}
//       <CustomeBottomsheet
//         ref={varientSheetRef}
//         gestureEnabled={false}
//         backgroundColor="#FFFFFF"
//         indicatorColor="#E0E0E0"
//         indicatorWidth={60}
//         onClose={onCloseBottomsheet}
//         containerStyle={styles.varientBottomSheetContainer}
//       >
//         {activeAttributeForSheet
//           ? (() => {
//               const currentAttribute = attributes?.find(
//                 a => a.name === activeAttributeForSheet,
//               );
//               if (!currentAttribute) return null;

//               const selectedValue = getSelectedValueForAttribute(
//                 activeAttributeForSheet,
//               );

//               return (
//                 <View>
//                   {/* Header */}
//                   <View style={styles.variantSheetHeader}>
//                     <View style={styles.sheetHandle} />

//                     <View style={styles.sheetTitleRow}>
//                       <View>
//                         <Text style={styles.sheetTitle}>
//                           {activeAttributeForSheet}
//                         </Text>
//                         <Text style={styles.sheetSubtitle}>
//                           {selectedValue
//                             ? `Selected: ${selectedValue}`
//                             : 'Choose one option to continue'}
//                         </Text>
//                       </View>

//                       {selectedValue ? (
//                         <Pressable
//                           hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
//                           onPress={() =>
//                             handleSelectOption(activeAttributeForSheet, '')
//                           }
//                         >
//                           <Text style={styles.clearSelectionText}>Clear</Text>
//                         </Pressable>
//                       ) : null}
//                     </View>
//                   </View>

//                   {/* Pills */}
//                   <ScrollView
//                     showsVerticalScrollIndicator={false}
//                     contentContainerStyle={styles.variantPillsWrap}
//                   >
//                     {currentAttribute?.values?.map(val => {
//                       const isSelected = selectedValue === val;
//                       return (
//                         <Pressable
//                           key={`${activeAttributeForSheet}-${val}`}
//                           onPress={() =>
//                             handleSelectOption(activeAttributeForSheet, val)
//                           }
//                           style={[
//                             styles.variantPill,
//                             isSelected && styles.variantPillSelected,
//                           ]}
//                         >
//                           <Text
//                             style={[
//                               styles.variantPillText,
//                               isSelected && styles.variantPillTextSelected,
//                             ]}
//                           >
//                             {val}
//                           </Text>

//                           {isSelected && (
//                             <View style={styles.variantPillCheck}>
//                               <Ionicons
//                                 name="checkmark"
//                                 size={scale(14)}
//                                 color={Color.White}
//                               />
//                             </View>
//                           )}
//                         </Pressable>
//                       );
//                     })}
//                   </ScrollView>

//                   {/* Bottom action */}
//                   <Pressable
//                     onPress={onCloseBottomsheet}
//                     style={styles.sheetCloseButton}
//                   >
//                     <Text style={styles.sheetCloseButtonText}>Done</Text>
//                   </Pressable>
//                 </View>
//               );
//             })()
//           : null}
//       </CustomeBottomsheet>
//     </View>
//   );
// };

// export default ProductDetailScreen;

// /* -------------------------------------------------------------------------- */
// /*                                   Styles                                   */
// /* -------------------------------------------------------------------------- */

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: Color.White,
//   },
//   scrollContainer: {
//     flex: 1,
//     marginBottom: verticalScale(70),
//   },
//   subContainer: {
//     paddingBottom: verticalScale(20),
//   },
//   imageContainer: {
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   image: {
//     height: height(388),
//     width: width(327),
//     borderRadius: radius(20),
//   },
//   productName: {
//     fontSize: font(20),
//     color: Color.Black,
//     fontFamily: Font.semiBold,
//     marginTop: margin(13),
//     lineHeight: verticalScale(29),
//     paddingHorizontal: padding(15),
//   },
//   productInfoContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginTop: margin(10),
//     paddingHorizontal: padding(15),
//   },
//   priceView: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: scale(10),
//     marginTop: margin(3),
//   },
//   price: {
//     fontSize: font(17),
//     fontFamily: Font.bold,
//     color: Color.Primary,
//   },
//   mrp: {
//     fontSize: font(16),
//     fontFamily: Font.bold,
//     color: 'rgba(255,0,0,0.3)',
//     textDecorationLine: 'line-through',
//   },
//   mrpAsPrice: {
//     fontSize: font(16),
//     fontFamily: Font.bold,
//     color: Color.Black,
//   },
//   iconView: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: scale(15),
//   },

//   variantSummary: {
//     fontSize: font(13),
//     color: '#4B5563',
//     fontFamily: Font.semiBold,
//     paddingHorizontal: padding(15),
//     marginTop: margin(4),
//   },

//   descriptionSection: {
//     marginTop: margin(25),
//     paddingTop: padding(20),
//     borderTopWidth: 1,
//     borderTopColor: Color.Gray + '30',
//     paddingHorizontal: padding(15),
//   },
//   sectionTitle: {
//     fontSize: font(18),
//     fontFamily: Font.semiBold,
//     color: Color.Black,
//     marginBottom: margin(15),
//   },

//   row: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginVertical: margin(10),
//     marginHorizontal: margin(15),
//   },
//   label: {
//     width: '30%',
//     fontSize: font(17),
//     fontFamily: Font.bold,
//     color: Color.Black,
//   },

//   variantButton: {
//     width: scale(240),
//     height: height(40),
//     borderRadius: radius(5),
//     borderWidth: scale(1),
//     borderColor: Color.mediumGray,
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: Color.transparent,
//   },
//   variantButtonText: {
//     fontSize: font(17),
//     fontFamily: Font.semiBold,
//     color: Color.Black,
//   },

//   bottomsheetHeading: {
//     fontSize: scale(15),
//     color: Color.Black,
//     fontFamily: Font.bold,
//     marginBottom: margin(8),
//   },
//   varientBottomSheetContainer: {
//     paddingTop: padding(10),
//     paddingBottom: padding(-5),
//     paddingHorizontal: padding(15),
//   },
//   varientPressable: {
//     borderBottomWidth: StyleSheet.hairlineWidth,
//     borderBottomColor: '#E5E7EB',
//   },
//   varientText: {
//     fontSize: font(17),
//     color: Color.Black,
//     fontFamily: Font.semiBold,
//     paddingVertical: padding(10),
//   },

//   dotsWrap: {
//     flexDirection: 'row',
//     alignSelf: 'center',
//     alignItems: 'center',
//     marginTop: verticalScale(10),
//     gap: scale(6),
//   },
//   dot: {
//     width: scale(8),
//     height: scale(8),
//     borderRadius: scale(4),
//     backgroundColor: Color.mediumGray,
//     opacity: 0.6,
//   },
//   dotActive: {
//     width: scale(18),
//     height: scale(8),
//     borderRadius: scale(4),
//     backgroundColor: Color.theme1,
//     opacity: 1,
//   },

//   processBtn: {
//     height: height(50),
//     justifyContent: 'center',
//     alignItems: 'center',
//     overflow: 'hidden',
//     width: Math.round(screenWidth * 0.9),
//   },
//   processLabel: {
//     color: Color.White,
//     fontFamily: Font.bold,
//     fontSize: font(20),
//   },
//   spinner: {
//     position: 'absolute',
//     width: scale(22),
//     height: scale(22),
//     borderRadius: scale(11),
//     borderWidth: scale(2),
//     borderColor: 'rgba(255,255,255,0.35)',
//     borderTopColor: Color.White,
//     right: scale(16),
//   },
//   checkWrap: {
//     position: 'absolute',
//     right: scale(16),
//     width: scale(22),
//     height: scale(22),
//     borderRadius: scale(11),
//     justifyContent: 'center',
//     alignItems: 'center',
//   },

//   /* ---------- New modern sheet styles ---------- */

//   variantSheetHeader: {
//     marginBottom: margin(10),
//   },
//   sheetHandle: {
//     width: scale(40),
//     height: scale(4),
//     borderRadius: radius(999),
//     backgroundColor: Color.Gray + '60',
//     alignSelf: 'center',
//     marginBottom: margin(10),
//   },
//   sheetTitleRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//   },
//   sheetTitle: {
//     fontSize: font(18),
//     fontFamily: Font.bold,
//     color: Color.Black,
//   },
//   sheetSubtitle: {
//     marginTop: margin(4),
//     fontSize: font(13),
//     fontFamily: Font.regular,
//     color: Color.mediumGray,
//   },
//   clearSelectionText: {
//     fontSize: font(14),
//     fontFamily: Font.semiBold,
//     color: Color.theme1,
//   },

//   variantPillsWrap: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: scale(10),
//     // marginTop: margin(18),
//     paddingBottom: padding(10),
//   },
//   variantPill: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: padding(14),
//     paddingVertical: padding(8),
//     borderRadius: radius(999),
//     borderWidth: 1,
//     borderColor: Color.mediumGray,
//     backgroundColor: Color.White,
//   },
//   variantPillSelected: {
//     borderColor: Color.theme1,
//     backgroundColor: Color.theme1 + '15',
//   },
//   variantPillText: {
//     fontSize: font(15),
//     fontFamily: Font.semiBold,
//     color: Color.Black,
//   },
//   variantPillTextSelected: {
//     color: Color.theme1,
//   },
//   variantPillCheck: {
//     marginLeft: scale(6),
//     width: scale(18),
//     height: scale(18),
//     borderRadius: scale(9),
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: Color.theme1,
//   },

//   sheetCloseButton: {
//     marginTop: margin(16),
//     marginBottom: margin(6),
//     height: height(44),
//     borderRadius: radius(10),
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: Color.Black,
//   },
//   sheetCloseButtonText: {
//     fontSize: font(15),
//     fontFamily: Font.bold,
//     color: Color.White,
//   },
// });

import {
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  ScrollView,
  Linking,
  BackHandler,
  TextInput,
} from 'react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import RenderHtml from 'react-native-render-html';
import Color from '../../component/Color';
import Font from '../../component/Font';
import Feather from 'react-native-vector-icons/Feather';
import { Share } from 'react-native';
import CustomHeader from '../../custome/CustomeHeader';
import { Images } from '../../component/Images';
import { screenName, TabName } from '../../component/NavigationKey';
import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { strings } from '../../language/strings';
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
import { apiGet, apiPost } from '../../api/ApiService';
import Api from '../../api/EndPoint';
import { useUserDetail } from '../../context/UserContext';
import Carousel from 'react-native-reanimated-carousel';
import Ionicons from 'react-native-vector-icons/Ionicons';
import showMessageonTheScreen from '../../component/ShowMessageOnTheScreen';
import CustomeBottomsheet from '../../custome/CustomeBottomsheet';
import ProductDetailSkeleton from '../../skeleton/product/ProductDetailSkeleton';
import { useSettingsDetail } from '../../context/MobileSettingContext';

// ---- Reanimated imports ----
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withRepeat,
  interpolateColor,
  runOnJS,
  interpolate,
  withDelay,
} from 'react-native-reanimated';
import CustomDropDown from '../../custome/CustomeDropdown';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const screenWidth = Dimensions.get('window').width;

const data = [{ name: 'Piece' }, { name: 'Box' }, { name: 'Cartoon' }];

/* -------------------------------------------------------------------------- */
/*                          Reusable staggered wrapper                        */
/* -------------------------------------------------------------------------- */

const FadeInStaggerItem = ({ index = 0, children, style }) => {
  const appear = useSharedValue(0);

  useEffect(() => {
    appear.value = withDelay(
      index * 80,
      withTiming(1, {
        duration: 260,
      }),
    );
  }, [index, appear]);

  const aStyle = useAnimatedStyle(() => {
    const opacity = appear.value;
    const translateY = interpolate(appear.value, [0, 1], [14, 0]);
    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  return <Animated.View style={[aStyle, style]}>{children}</Animated.View>;
};

/* -------------------------------------------------------------------------- */
/*                          Product Detail Screen                             */
/* -------------------------------------------------------------------------- */

const ProductDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const bannerRef = useRef(null);
  const varientSheetRef = useRef();

  const [visible, setVisible] = useState(false);
  const [productData, setProductData] = useState({});
  const [price, setPrice] = useState('');
  const [mrp, setMrp] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  // WooCommerce-style variant state
  const [selectedOptions, setSelectedOptions] = useState({}); // { Size: '11 inch', Color: 'Red' }
  const [selectedVariant, setSelectedVariant] = useState(null); // the chosen combination
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [activeAttributeForSheet, setActiveAttributeForSheet] = useState(null);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [quantityGroup, setQuantityGroup] = useState('Piece');

  const { token } = useUserDetail();
  const { setProductDetailActive, setOrderDetailActive, setScannerActive } =
    useSettingsDetail();

  const { productId, screen } = route.params || {};

  // helper: attributes & combinations from backend
  const attributes =
    productData?.variant_attributes || productData?.variants || [];
  const combinations = productData?.variant_combinations || [];

  const isVariableProduct =
    Array.isArray(attributes) &&
    attributes.length > 0 &&
    Array.isArray(combinations) &&
    combinations.length > 0;

  // -------------------------------- life cycle --------------------------------

  useEffect(() => {
    // reset variant state when product changes / screen refocus
    setSelectedOptions({});
    setSelectedVariant(null);
    setSelectedVariantId(null);
    setQuantity(1);
    setQuantityGroup('Piece');
    getProductData();
  }, [getProductData, isFocused]);

  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          // clear selection when leaving
          setSelectedOptions({});
          setSelectedVariant(null);
          setSelectedVariantId(null);

          screen === 'ShopScreen'
            ? navigation.navigate(TabName.shopScreen)
            : screen === 'CartScreen'
            ? navigation.navigate(TabName.cartScreen)
            : screen === 'WishlistScreen'
            ? navigation.navigate(screenName.wishlist)
            : screen === 'orderDetailScreen'
            ? navigation.navigate(screenName.orderDetail)
            : screen === 'Scanner'
            ? navigation.navigate(TabName.shopScreen)
            : navigation.navigate(TabName.homeScreen);

          return true;
        },
      );

      setProductDetailActive(true);
      setScannerActive(false);
      setOrderDetailActive(false);

      return () => {
        if (screen === 'orderDetailScreen') {
          setOrderDetailActive(true);
        }
        setProductDetailActive(false);
        backHandler.remove();
      };
    }, [
      navigation,
      screen,
      setOrderDetailActive,
      setProductDetailActive,
      setScannerActive,
    ]),
  );

  const shareContent = async () => {
    try {
      const content = {
        message: `${productData?.share_message}\n${productData?.share_url}`,
      };
      await Share.share(content);
    } catch (error) {
      console.error('Error sharing:', error?.message);
    }
  };

  // ========================================= Api ======================================== //

  const getProductData = useCallback(
    async (refetch = false) => {
      try {
        if (!refetch) setVisible(true);
        if (!productId) {
          setVisible(false);
          return;
        }

        const response = await apiGet(
          `${Api.productDetail}/${productId}`,
          token,
        );

        console.log('response product detail ===>', response);

        if (response.status) {
          const p = response.product;
          setProductData(p);

          // default price = product-level
          if (p?.discount_price) {
            setPrice(p.discount_price);
            setMrp(p.price);
          } else {
            setPrice('');
            setMrp(p?.price ?? '');
          }

          // reset variant selection
          setSelectedOptions({});
          setSelectedVariant(null);
          setSelectedVariantId(null);
        }
      } catch (error) {
        console.log('error in get product detail api', error);
      } finally {
        setVisible(false);
      }
    },
    [token, productId],
  );

  const addToCart = useCallback(async () => {
    const formData = new FormData();
    formData.append('product_id', String(productData?.id));

    if (isVariableProduct && selectedVariantId) {
      formData.append('variant_id', String(selectedVariantId));
    }

    // current behaviour: 1 unit quantity, boxes/cartons optional
    if (quantityGroup === 'Box') {
      formData.append('box_count', Number(quantity));
    } else if (quantityGroup === 'Cartoon') {
      formData.append('carton_count', Number(quantity));
    } else {
      formData.append('quantity', Number(quantity));
    }

    try {
      const response = await apiPost(Api.addToCart, token, formData);
      return response;
    } catch (error) {
      console.log('error in add to cart api', error);
      return { status: false, message: 'Something went wrong' };
    }
  }, [
    token,
    productData,
    selectedVariantId,
    isVariableProduct,
    quantity,
    quantityGroup,
  ]);

  const addToWishlist = useCallback(async () => {
    const formData = new FormData();
    formData.append('product_id', String(productData?.id));

    try {
      const response = await apiPost(Api.addToWishlist, token, formData);
      if (response.status) {
        getProductData(true);
      }
      showMessageonTheScreen(response.message);
    } catch (error) {
      console.log('error in add to wishlist api', error);
    }
  }, [token, getProductData, productData]);

  const removeFromWishlist = useCallback(async () => {
    const formData = new FormData();
    formData.append('product_id', String(productData?.id));

    try {
      const response = await apiPost(Api.removeFromWishlist, token, formData);
      if (response?.status) {
        getProductData(true);
      }
      showMessageonTheScreen(response?.message);
    } catch (error) {
      console.log('error in remove from wishlist api', error);
    }
  }, [token, getProductData, productData]);

  // ========================================= Variant helpers ======================================== //

  const handleQuantityIncrease = () => {
    const newQuantity = Number(quantity) + 1;
    setQuantity(newQuantity);
  };

  const handleQuantityDecrease = () => {
    if (Number(quantity) > 1) {
      const newQuantity = Number(quantity) - 1;
      setQuantity(newQuantity);
    }
  };

  const findMatchingVariant = useCallback(
    optionsMap => {
      if (!Array.isArray(combinations) || combinations.length === 0) {
        return null;
      }

      // all attributes must be selected
      const attrNames = (attributes || []).map(a => a.name);
      const allSelected = attrNames.every(
        name => optionsMap[name] && optionsMap[name].length > 0,
      );
      if (!allSelected) return null;

      // match combination where every option matches
      const candidate = combinations.find(c => {
        if (!Array.isArray(c.options)) return false;
        return (
          c.options.length === attrNames.length &&
          c.options.every(opt => optionsMap[opt.name] === opt.value)
        );
      });

      return candidate || null;
    },
    [attributes, combinations],
  );

  const handleSelectOption = useCallback(
    (attributeName, value, options = {}) => {
      const { skipMatch = false, closeSheet = true } = options;

      const next = {
        ...selectedOptions,
        [attributeName]: value,
      };
      setSelectedOptions(next);

      if (!skipMatch) {
        const match = findMatchingVariant(next);

        if (match) {
          setSelectedVariant(match);
          setSelectedVariantId(match.id);

          // pricing logic: mimic WooCommerce – show discount if exists
          if (match.discount_price) {
            setPrice(match.discount_price);
            setMrp(match.price ?? match.final_price ?? '');
          } else if (match.final_price) {
            setPrice(match.final_price);
            setMrp('');
          } else {
            setPrice(match.price ?? '');
            setMrp('');
          }
        } else {
          // no valid combination for this selection
          setSelectedVariant(null);
          setSelectedVariantId(null);

          // fallback to product price
          if (productData?.discount_price) {
            setPrice(productData.discount_price);
            setMrp(productData.price);
          } else {
            setPrice('');
            setMrp(productData?.price ?? '');
          }

          showMessageonTheScreen('This combination is not available.');
        }
      } else {
        // just clear selection for that attribute, revert to base product price
        setSelectedVariant(null);
        setSelectedVariantId(null);

        if (productData?.discount_price) {
          setPrice(productData.discount_price);
          setMrp(productData.price);
        } else {
          setPrice('');
          setMrp(productData?.price ?? '');
        }
      }

      if (closeSheet) {
        onCloseBottomsheet();
      }
    },
    [selectedOptions, findMatchingVariant, productData],
  );

  const getSelectedValueForAttribute = name => selectedOptions?.[name] || '';

  const getVariantSummaryLabel = () => {
    if (!attributes || attributes.length === 0) return '';
    const parts = [];
    attributes.forEach(a => {
      if (selectedOptions[a.name]) {
        parts.push(`${a.name}: ${selectedOptions[a.name]}`);
      }
    });
    return parts.join(' • ');
  };

  // ========================================= Animation: Add to Cart PROCESS ======================================== //

  const BASE_W = Math.round(screenWidth * 0.9);
  const LOADER_W = scale(56);

  const btnWidth = useSharedValue(BASE_W);
  const btnRadius = useSharedValue(radius(5));
  const btnBgPhase = useSharedValue(0);
  const labelOpacity = useSharedValue(1);

  const spinnerOpacity = useSharedValue(0);
  const spinnerRot = useSharedValue(0);

  const checkScale = useSharedValue(0);
  const [adding, setAdding] = useState(false);

  const processBtnStyle = useAnimatedStyle(() => ({
    width: btnWidth.value,
    borderRadius: btnRadius.value,
    backgroundColor: interpolateColor(
      btnBgPhase.value,
      [0, 1],
      [Color.theme1, '#22c55e'],
    ),
  }));

  const labelStyle = useAnimatedStyle(() => ({
    opacity: labelOpacity.value,
  }));

  const spinnerStyle = useAnimatedStyle(() => ({
    opacity: spinnerOpacity.value,
    transform: [{ rotate: `${spinnerRot.value}deg` }],
  }));

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    opacity: checkScale.value,
  }));

  const onAddToCartProcess = () => {
    if (adding) return;

    // validate variant for variable products
    if (isVariableProduct && !selectedVariantId) {
      attributes?.forEach(attr => {
        if (!selectedOptions[attr.name]) {
          showMessageonTheScreen(`Please select ${attr.name}`);
        }
      });
      return;
    }

    setAdding(true);

    btnBgPhase.value = 0;
    checkScale.value = 0;
    spinnerOpacity.value = 0;

    labelOpacity.value = withTiming(0, { duration: 200 });
    btnWidth.value = withTiming(LOADER_W, { duration: 400 });
    btnRadius.value = withTiming(LOADER_W / 2, { duration: 400 }, () => {
      spinnerOpacity.value = withTiming(1, { duration: 100 });
      spinnerRot.value = withRepeat(withTiming(360, { duration: 1000 }), -1);
    });

    (async () => {
      const res = await addToCart();

      if (res?.status) {
        runOnJS(showMessageonTheScreen)(res.message);

        spinnerOpacity.value = withTiming(0, { duration: 200 });
        btnBgPhase.value = withTiming(1, { duration: 380 });
        checkScale.value = withSpring(1, { damping: 10, stiffness: 400 });

        setTimeout(() => {
          checkScale.value = withTiming(0, { duration: 400 });
          btnBgPhase.value = withTiming(0, { duration: 380 });
          btnWidth.value = withTiming(BASE_W, { duration: 430 });
          btnRadius.value = withTiming(radius(5), { duration: 430 });
          labelOpacity.value = withTiming(1, { duration: 220 });
          setAdding(false);
        }, 700);
      } else {
        runOnJS(showMessageonTheScreen)(res?.message || 'Failed to add');
        spinnerOpacity.value = withTiming(0, { duration: 200 });
        btnWidth.value = withTiming(BASE_W, { duration: 400 });
        btnRadius.value = withTiming(radius(5), { duration: 400 });
        labelOpacity.value = withTiming(1, { duration: 220 });
        setAdding(false);
      }
    })();
  };

  // ========================================= Bottomsheet ======================================== //

  const onOpenBottomsheet = attributeName => {
    setActiveAttributeForSheet(attributeName);
    varientSheetRef.current?.show();
  };

  const onCloseBottomsheet = () => {
    varientSheetRef.current?.hide();
  };

  const carousalRenderItem = useCallback(({ item }) => {
    return (
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: item }}
          style={styles.image}
          resizeMode="contain"
        />
      </View>
    );
  }, []);

  // HTML config
  const htmlConfig = {
    contentWidth: screenWidth - 30,
    tagsStyles: {
      h1: {
        fontSize: font(24),
        fontFamily: Font.bold,
        color: Color.Black,
        marginBottom: margin(15),
        marginTop: margin(20),
      },
      h2: {
        fontSize: font(20),
        fontFamily: Font.semiBold,
        color: Color.Black,
        marginBottom: margin(10),
        marginTop: margin(15),
      },
      h3: {
        fontSize: font(18),
        fontFamily: Font.semiBold,
        color: Color.Black,
        marginBottom: margin(8),
        marginTop: margin(12),
      },
      h4: {
        fontSize: font(16),
        fontFamily: Font.semiBold,
        color: Color.Black,
        marginBottom: margin(8),
        marginTop: margin(10),
      },
      h5: {
        fontSize: font(15),
        fontFamily: Font.semiBold,
        color: Color.Black,
        marginBottom: margin(6),
        marginTop: margin(8),
      },
      h6: {
        fontSize: font(14),
        fontFamily: Font.semiBold,
        color: Color.Black,
        marginBottom: margin(5),
        marginTop: margin(6),
      },
      p: {
        fontSize: font(14),
        fontFamily: Font.regular,
        color: Color.Black,
        lineHeight: verticalScale(20),
        marginBottom: margin(10),
      },
      strong: {
        fontFamily: Font.bold,
        color: Color.Black,
      },
      em: {
        fontStyle: 'italic',
        color: Color.Black,
      },
      u: {
        textDecorationLine: 'underline',
        color: Color.Black,
      },
      s: {
        textDecorationLine: 'line-through',
        color: Color.Gray,
      },
      code: {
        fontFamily: 'monospace',
        backgroundColor: Color.Gray + '20',
        paddingHorizontal: scale(4),
        paddingVertical: scale(2),
        borderRadius: radius(3),
        fontSize: font(13),
      },
      blockquote: {
        backgroundColor: Color.Gray + '10',
        borderLeftWidth: 4,
        borderLeftColor: Color.Primary,
        paddingHorizontal: padding(15),
        paddingVertical: padding(10),
        marginVertical: margin(10),
        fontStyle: 'italic',
      },
      ul: {
        marginLeft: margin(10),
        marginBottom: margin(10),
      },
      ol: {
        marginLeft: margin(10),
        marginBottom: margin(10),
      },
      li: {
        fontSize: font(14),
        fontFamily: Font.regular,
        color: Color.Black,
        lineHeight: verticalScale(22),
        marginBottom: margin(5),
      },
      a: {
        color: Color.Primary,
        textDecorationLine: 'underline',
      },
      table: {
        borderWidth: 1,
        borderColor: Color.Gray + '40',
        borderRadius: radius(5),
        marginVertical: margin(10),
      },
      th: {
        backgroundColor: Color.Gray + '20',
        padding: padding(10),
        fontSize: font(14),
        fontFamily: Font.semiBold,
        color: Color.Black,
        borderBottomWidth: 1,
        borderBottomColor: Color.Gray + '30',
      },
      td: {
        padding: padding(10),
        fontSize: font(14),
        fontFamily: Font.regular,
        color: Color.Black,
        borderBottomWidth: 1,
        borderBottomColor: Color.Gray + '20',
      },
      tr: {
        borderBottomWidth: 1,
        borderBottomColor: Color.Gray + '30',
      },
    },
    systemFonts: [Font.regular, Font.bold, Font.semiBold],
    renderersProps: {
      a: {
        onPress: (_event, href) => {
          Linking.openURL(href).catch(err =>
            console.error('Error opening URL:', err),
          );
        },
      },
    },
  };

  const variantsCount = attributes?.length || 0;

  return (
    <View style={styles.container}>
      <CustomHeader
        showMenu={true}
        title={strings.product}
        rightIcons={[
          {
            icon: Images.wishlistIcon,
            onPress: () => navigation.navigate(screenName.wishlist),
          },
        ]}
      />

      {visible ? (
        <ProductDetailSkeleton isLoading={visible} />
      ) : (
        <View style={{ flex: 1 }}>
          <ScrollView
            style={styles.scrollContainer}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.subContainer}>
              {/* Carousel */}
              <FadeInStaggerItem index={0}>
                <>
                  {Array.isArray(productData?.images) &&
                    productData.images.length > 0 && (
                      <Carousel
                        ref={bannerRef}
                        width={screenWidth}
                        height={verticalScale(400)}
                        data={productData?.images}
                        loop
                        autoPlay={false}
                        pagingEnabled
                        scrollAnimationDuration={2000}
                        defaultIndex={0}
                        renderItem={carousalRenderItem}
                        onProgressChange={(_, absoluteProgress) => {
                          const idx = Math.round(absoluteProgress);
                          if (idx !== activeIndex) setActiveIndex(idx);
                        }}
                      />
                    )}

                  <View style={styles.dotsWrap}>
                    {productData?.images?.map((_, i) => {
                      const isActive = i === activeIndex;
                      return (
                        <Pressable
                          key={`dot-${i}`}
                          onPress={() =>
                            bannerRef.current?.scrollTo?.({
                              index: i,
                              animated: true,
                            })
                          }
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          style={[styles.dot, isActive && styles.dotActive]}
                        />
                      );
                    })}
                  </View>
                </>
              </FadeInStaggerItem>

              {/* Product name */}
              <FadeInStaggerItem index={1}>
                <Text style={styles.productName}>{productData?.name}</Text>
              </FadeInStaggerItem>

              {/* Price row + wishlist/share */}
              {Object.keys(productData || {}).length > 0 && (
                <FadeInStaggerItem index={2}>
                  <View style={styles.productInfoContainer}>
                    {price ? (
                      <View style={styles.priceView}>
                        <Text style={styles.price}>₹{price}</Text>
                        {mrp ? <Text style={styles.mrp}>₹{mrp}</Text> : null}
                      </View>
                    ) : (
                      <View style={styles.priceView}>
                        {mrp ? (
                          <Text style={styles.mrpAsPrice}>₹{mrp}</Text>
                        ) : null}
                      </View>
                    )}

                    <View style={styles.iconView}>
                      <Pressable
                        onPress={() => {
                          if (productData.wishlist) {
                            removeFromWishlist();
                          } else {
                            addToWishlist();
                          }
                        }}
                      >
                        {productData.wishlist ? (
                          <Ionicons
                            name="heart"
                            size={scale(22)}
                            color={Color.Red}
                          />
                        ) : (
                          <Ionicons
                            name="heart-outline"
                            size={scale(22)}
                            color={Color.Black}
                          />
                        )}
                      </Pressable>

                      <Feather
                        name="share-2"
                        size={scale(23)}
                        color={Color.Black}
                        onPress={shareContent}
                      />
                    </View>
                  </View>
                </FadeInStaggerItem>
              )}

              {/* Variant summary (under price) */}
              {isVariableProduct && getVariantSummaryLabel().length > 0 && (
                <FadeInStaggerItem index={2.5}>
                  <Text style={styles.variantSummary}>
                    {getVariantSummaryLabel()}
                  </Text>
                </FadeInStaggerItem>
              )}

              {/* Attribute selectors - modern cards */}
              {attributes?.map((attr, index) => {
                const selectedValue = getSelectedValueForAttribute(attr.name);
                return (
                  <FadeInStaggerItem
                    key={attr?.name || index}
                    index={3 + index}
                  >
                    <Pressable
                      onPress={() => onOpenBottomsheet(attr.name)}
                      style={styles.attrCard}
                    >
                      <View style={styles.attrLeft}>
                        <Text style={styles.attrLabel}>{attr.name}</Text>
                        <Text style={styles.attrHint}>
                          {selectedValue
                            ? `Selected: ${selectedValue}`
                            : `Tap to select ${attr.name}`}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.attrValueChip,
                          selectedValue && styles.attrValueChipSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.attrValueText,
                            selectedValue && styles.attrValueTextSelected,
                          ]}
                          numberOfLines={1}
                        >
                          {selectedValue || 'Select'}
                        </Text>
                        <Ionicons
                          name="chevron-up-outline"
                          size={scale(16)}
                          color={
                            selectedValue ? Color.theme1 : Color.mediumGray
                          }
                        />
                      </View>
                    </Pressable>
                  </FadeInStaggerItem>
                );
              })}

              <View style={styles.quantityContainer}>
                <Text style={styles.quantityLabel}>Qantity:</Text>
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
                    style={[styles.quantityText, styles.quantityInput]}
                    value={String(quantity)}
                    keyboardType="numeric"
                    onChangeText={text => {
                      const numericValue = parseInt(text, 10);
                      setQuantity(text.replace(/[^0-9]/g, ''));
                      if (!isNaN(numericValue)) {
                        setQuantity(numericValue);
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

                <CustomDropDown
                  data={data}
                  onSelect={item => setQuantityGroup(item?.name)}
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

              <View style={styles.info}>
                <Text style={styles.infoText}>{strings.unitPerBoxes}:</Text>
                <Text style={styles.infoValue}>
                  {productData?.units_per_box}
                </Text>
              </View>

              <View style={styles.info}>
                <Text style={styles.infoText}>{strings.boxesPerCount}:</Text>
                <Text style={styles.infoValue}>
                  {productData?.boxes_per_carton}
                </Text>
              </View>

              {/* Description
              {productData?.description && (
                <FadeInStaggerItem index={3 + variantsCount}>
                  <View style={styles.descriptionSection}>
                    <Text style={styles.sectionTitle}>
                      {strings.productDescription || 'Product Description'}
                    </Text>
                    <RenderHtml
                      contentWidth={screenWidth - 30}
                      source={{ html: productData.description }}
                      {...htmlConfig}
                    />
                  </View>
                </FadeInStaggerItem>
              )} */}

              {productData?.description && (
                <FadeInStaggerItem index={3 + variantsCount}>
                  <View style={styles.descriptionSection}>
                    {/* Header row */}
                    <View style={styles.descriptionHeaderRow}>
                      <View style={styles.descriptionTitleWrap}>
                        <Ionicons
                          name="information-circle-outline"
                          size={scale(18)}
                          color={Color.theme1}
                        />
                        <Text style={styles.sectionTitle}>
                          {strings.productDescription || 'Product Description'}
                        </Text>
                      </View>
                    </View>

                    {/* Card with collapsible body */}
                    <View
                      style={[
                        styles.descriptionBody,
                        !isDescriptionExpanded &&
                          styles.descriptionBodyCollapsed,
                      ]}
                    >
                      <RenderHtml
                        contentWidth={screenWidth - 30}
                        source={{ html: productData.description }}
                        {...htmlConfig}
                      />
                    </View>

                    {/* Soft fade when collapsed */}
                    {!isDescriptionExpanded && (
                      <View
                        pointerEvents="none"
                        style={styles.descriptionFadeOverlay}
                      />
                    )}

                    {/* Read more / Show less button */}
                    <Pressable
                      style={styles.descriptionToggle}
                      onPress={() => setIsDescriptionExpanded(prev => !prev)}
                    >
                      <Text style={styles.descriptionToggleText}>
                        {isDescriptionExpanded ? 'Show less' : 'Read more'}
                      </Text>
                      <Ionicons
                        name={
                          isDescriptionExpanded ? 'chevron-up' : 'chevron-down'
                        }
                        size={scale(16)}
                        color={Color.theme1}
                      />
                    </Pressable>
                  </View>
                </FadeInStaggerItem>
              )}
            </View>
          </ScrollView>

          {/* Add to cart animated button */}
          <View
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: verticalScale(0),
            }}
          >
            <FadeInStaggerItem
              index={4 + variantsCount}
              style={{ alignItems: 'center' }}
            >
              <AnimatedPressable
                onPress={onAddToCartProcess}
                disabled={adding}
                style={[styles.processBtn, processBtnStyle]}
              >
                <Animated.Text style={[styles.processLabel, labelStyle]}>
                  {strings.addToCart}
                </Animated.Text>

                {/* <Animated.View style={[styles.spinner, spinnerStyle]} /> */}

                <Animated.View style={[styles.checkWrap, checkStyle]}>
                  <Ionicons
                    name="checkmark"
                    size={scale(22)}
                    color={Color.White}
                  />
                </Animated.View>
              </AnimatedPressable>

              <View style={{ height: verticalScale(10) }} />
            </FadeInStaggerItem>
          </View>
        </View>
      )}

      {/* ---- Variant bottom sheet: one attribute at a time ---- */}
      <CustomeBottomsheet
        ref={varientSheetRef}
        gestureEnabled={false}
        backgroundColor="#FFFFFF"
        indicatorColor="#E0E0E0"
        indicatorWidth={60}
        onClose={onCloseBottomsheet}
        containerStyle={styles.varientBottomSheetContainer}
      >
        {activeAttributeForSheet
          ? (() => {
              const currentAttribute = attributes?.find(
                a => a.name === activeAttributeForSheet,
              );
              if (!currentAttribute) return null;

              const selectedValue = getSelectedValueForAttribute(
                activeAttributeForSheet,
              );

              return (
                <View>
                  {/* Header */}
                  <View style={styles.variantSheetHeader}>
                    <View style={styles.sheetHandle} />

                    <View style={styles.sheetTitleRow}>
                      <View>
                        <Text style={styles.sheetTitle}>
                          {activeAttributeForSheet}
                        </Text>
                        <Text style={styles.sheetSubtitle}>
                          {selectedValue
                            ? `Selected: ${selectedValue}`
                            : 'Choose one option to continue'}
                        </Text>
                      </View>

                      {selectedValue ? (
                        <Pressable
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          onPress={() =>
                            handleSelectOption(activeAttributeForSheet, '', {
                              skipMatch: true,
                              closeSheet: false,
                            })
                          }
                        >
                          <Text style={styles.clearSelectionText}>Clear</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  </View>

                  {/* Pills */}
                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.variantPillsWrap}
                  >
                    {currentAttribute?.values?.map(val => {
                      const isSelected = selectedValue === val;
                      return (
                        <Pressable
                          key={`${activeAttributeForSheet}-${val}`}
                          onPress={() =>
                            handleSelectOption(activeAttributeForSheet, val, {
                              skipMatch: false,
                              closeSheet: true,
                            })
                          }
                          style={[
                            styles.variantPill,
                            isSelected && styles.variantPillSelected,
                          ]}
                        >
                          <Text
                            style={[
                              styles.variantPillText,
                              isSelected && styles.variantPillTextSelected,
                            ]}
                          >
                            {val}
                          </Text>

                          {isSelected && (
                            <View style={styles.variantPillCheck}>
                              <Ionicons
                                name="checkmark"
                                size={scale(14)}
                                color={Color.White}
                              />
                            </View>
                          )}
                        </Pressable>
                      );
                    })}
                  </ScrollView>

                  {/* Bottom action */}
                  {/* <Pressable
                    onPress={onCloseBottomsheet}
                    style={styles.sheetCloseButton}
                  >
                    <Text style={styles.sheetCloseButtonText}>Done</Text>
                  </Pressable> */}
                </View>
              );
            })()
          : null}
      </CustomeBottomsheet>
    </View>
  );
};

export default ProductDetailScreen;

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Color.White,
  },
  scrollContainer: {
    flex: 1,
    marginBottom: verticalScale(70),
  },
  subContainer: {
    paddingBottom: verticalScale(20),
  },
  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    height: height(388),
    width: width(327),
    borderRadius: radius(20),
  },
  productName: {
    fontSize: font(20),
    color: Color.Black,
    fontFamily: Font.semiBold,
    marginTop: margin(13),
    lineHeight: verticalScale(29),
    paddingHorizontal: padding(15),
  },
  productInfoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: margin(10),
    paddingHorizontal: padding(15),
  },
  priceView: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
    marginTop: margin(3),
  },
  price: {
    fontSize: font(17),
    fontFamily: Font.bold,
    color: Color.Primary,
  },
  mrp: {
    fontSize: font(16),
    fontFamily: Font.bold,
    color: 'rgba(255,0,0,0.3)',
    textDecorationLine: 'line-through',
  },
  mrpAsPrice: {
    fontSize: font(16),
    fontFamily: Font.bold,
    color: Color.Black,
  },
  iconView: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(15),
  },

  variantSummary: {
    fontSize: font(13),
    color: '#4B5563',
    fontFamily: Font.semiBold,
    paddingHorizontal: padding(15),
    marginTop: margin(4),
  },

  descriptionSection: {
    marginTop: margin(25),
    paddingTop: padding(20),
    borderTopWidth: 1,
    borderTopColor: Color.Gray + '30',
    paddingHorizontal: padding(15),
  },
  sectionTitle: {
    fontSize: font(18),
    fontFamily: Font.semiBold,
    color: Color.Black,
  },
  dotsWrap: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    marginTop: verticalScale(10),
    gap: scale(6),
  },
  dot: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: Color.mediumGray,
    opacity: 0.6,
  },
  dotActive: {
    width: scale(18),
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: Color.theme1,
    opacity: 1,
  },

  processBtn: {
    height: height(50),
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    width: Math.round(screenWidth * 0.9),
  },
  processLabel: {
    color: Color.White,
    fontFamily: Font.bold,
    fontSize: font(20),
  },
  spinner: {
    position: 'absolute',
    width: scale(22),
    height: scale(22),
    borderRadius: scale(11),
    borderWidth: scale(2),
    borderColor: 'rgba(255,255,255,0.35)',
    borderTopColor: Color.White,
    right: scale(16),
  },
  checkWrap: {
    position: 'absolute',
    right: scale(16),
    width: scale(22),
    height: scale(22),
    borderRadius: scale(11),
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* ---------- Attribute cards on product page ---------- */

  attrCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: margin(15),
    marginTop: margin(10),
    paddingHorizontal: padding(14),
    paddingVertical: padding(12),
    borderRadius: radius(12),
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: Color.Gray + '25',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  attrLeft: {
    flex: 1,
    paddingRight: padding(10),
  },
  attrLabel: {
    fontSize: font(15),
    fontFamily: Font.semiBold,
    color: Color.Black,
  },
  attrHint: {
    marginTop: margin(3),
    fontSize: font(12),
    fontFamily: Font.regular,
    color: Color.mediumGray,
  },
  attrValueChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: padding(12),
    paddingVertical: padding(6),
    borderRadius: radius(999),
    borderWidth: 1,
    borderColor: Color.mediumGray,
    backgroundColor: Color.White,
    maxWidth: '45%',
  },
  attrValueChipSelected: {
    borderColor: Color.theme1,
    backgroundColor: Color.theme1 + '10',
  },
  attrValueText: {
    fontSize: font(13),
    fontFamily: Font.semiBold,
    color: Color.mediumGray,
    marginRight: scale(4),
  },
  attrValueTextSelected: {
    color: Color.theme1,
  },

  /* ---------- Bottom sheet styles ---------- */

  varientBottomSheetContainer: {
    paddingTop: padding(8),
    paddingBottom: padding(20),
    paddingHorizontal: padding(16),
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: radius(18),
    borderTopRightRadius: radius(18),
  },

  variantSheetHeader: {
    marginBottom: margin(10),
  },
  sheetHandle: {
    width: scale(40),
    height: scale(4),
    borderRadius: radius(999),
    backgroundColor: Color.Gray + '60',
    alignSelf: 'center',
    marginBottom: margin(10),
  },
  sheetTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontSize: font(18),
    fontFamily: Font.bold,
    color: Color.Black,
  },
  sheetSubtitle: {
    marginTop: margin(4),
    fontSize: font(13),
    fontFamily: Font.regular,
    color: Color.mediumGray,
  },
  clearSelectionText: {
    fontSize: font(14),
    fontFamily: Font.semiBold,
    color: Color.theme1,
  },

  variantPillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(10),
    marginTop: margin(18),
    paddingBottom: padding(10),
  },
  variantPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: padding(14),
    paddingVertical: padding(8),
    borderRadius: radius(999),
    borderWidth: 1,
    borderColor: Color.mediumGray,
    backgroundColor: Color.White,
  },
  variantPillSelected: {
    borderColor: Color.theme1,
    backgroundColor: Color.theme1 + '15',
  },
  variantPillText: {
    fontSize: font(15),
    fontFamily: Font.semiBold,
    color: Color.Black,
  },
  variantPillTextSelected: {
    color: Color.theme1,
  },
  variantPillCheck: {
    marginLeft: scale(6),
    width: scale(18),
    height: scale(18),
    borderRadius: scale(9),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Color.theme1,
  },

  sheetCloseButton: {
    marginTop: margin(16),
    marginBottom: margin(6),
    height: height(44),
    borderRadius: radius(10),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Color.Black,
  },
  sheetCloseButtonText: {
    fontSize: font(15),
    fontFamily: Font.bold,
    color: Color.White,
  },
  descriptionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: margin(10),
  },
  descriptionTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },

  descriptionBody: {
    borderRadius: radius(14),
    backgroundColor: '#F9FAFB',
    paddingHorizontal: padding(14),
    paddingVertical: padding(12),
    overflow: 'hidden',
    position: 'relative',
  },
  // Height when collapsed (tweak if needed)
  descriptionBodyCollapsed: {
    maxHeight: verticalScale(160),
  },
  descriptionFadeOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: verticalScale(40),
    // fake gradient feel using background + shadow
    // backgroundColor: 'rgba(249,250,251,0.96)',
    // shadowColor: '#F9FAFB',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.9,
    shadowRadius: 10,
  },

  descriptionToggle: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: margin(10),
    paddingHorizontal: padding(10),
    paddingVertical: padding(6),
    borderRadius: radius(999),
    backgroundColor: Color.theme1 + '10',
  },
  descriptionToggleText: {
    fontSize: font(13),
    fontFamily: Font.semiBold,
    color: Color.theme1,
    marginRight: scale(4),
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: margin(15),
    marginHorizontal: scale(15),
  },

  quantityLabel: {
    fontSize: font(15),
    fontFamily: Font.semiBold,
    color: Color.Black,
    marginRight: margin(10),
  },

  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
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
  quantityText: {
    fontSize: font(16),
    fontFamily: Font.bold,
    color: Color.Black,
    marginHorizontal: margin(15),
    minWidth: width(20),
    textAlign: 'center',
  },
  dropdownBtn: {
    backgroundColor: '#F9FAFB',
    width: scale(100),
    borderRadius: scale(20),
    height: verticalScale(43),
    marginLeft: scale(10),
  },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
    paddingTop: verticalScale(5),
    paddingHorizontal: scale(15),
  },
});
