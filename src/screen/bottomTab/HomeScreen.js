import {
  Animated,
  Dimensions,
  Easing,
  FlatList,
  Image,
  Linking,
  NativeModules,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import CustomHeader from '../../custome/CustomeHeader';
import Color from '../../component/Color';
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
import { screenName, TabName } from '../../component/NavigationKey';
import Font from '../../component/Font';
import ProductCard from '../../component/product/ProductCard';
import { Images } from '../../component/Images';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Loader from '../../component/DynemicLoader';
import { useSettingsDetail } from '../../context/MobileSettingContext';
import showMessageonTheScreen from '../../component/ShowMessageOnTheScreen';
import CustomButton from '../../custome/CustomeButton';
import ForceLocationPermission from '../../component/ForceLocationPermission';
import { check, PERMISSIONS } from 'react-native-permissions';
import CategorySkelton from '../../skeleton/homescreen/CategorySkelton';
import SliderSkeleton from '../../skeleton/homescreen/SliderSkeleton';
import ProductCardSkeleton from '../../skeleton/product/ProductCardSkeleton';

const screenWidth = Dimensions.get('window').width;

const HomeScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const bannerRef = useRef(null);

  const [visible, setVisible] = useState(false);
  const [bannerData, setBannerData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [featuredProductData, setFeaturedProductData] = useState([]);
  const [bestSellerProductData, setBestSellerProductData] = useState([]);
  const [newestProductData, setNewestProductData] = useState([]);
  const [showLocationModal, setShowLocationModal] = useState(false);

  const { token, loginRefreshData, userType } = useUserDetail();
  const {
    bestSellerProduct,
    featuredProduct,
    newestProduct,
    setProductDetailActive,
  } = useSettingsDetail();

  useLayoutEffect(() => {
    loginRefreshData();
    if (token) {
      getBannerData();
      getCategoryData();
      featuredProduct !== 0 && getProductData('is_featured');
      bestSellerProduct !== 0 && getProductData('best_seller');
      newestProduct !== 0 && getProductData('newest');
    }
  }, [
    getBannerData,
    getCategoryData,
    getProductData,
    loginRefreshData,
    // isFocused,
    token,
    featuredProduct,
    bestSellerProduct,
    newestProduct,
    saveSalesPersonPrefs,
  ]);

  useEffect(() => {
    const handleDeepLink = ({ url }) => {
      const parsed = new URL(url); // built-in URL class
      const path = parsed.pathname.slice(1); // remove leading "/"
      // path = "product/1"
      if (path.startsWith('product/')) {
        const id = path.split('/')[1];
        navigation.navigate(screenName.productDetail, {
          productId: Number(id),
        });
      }
    };

    // initial open
    Linking.getInitialURL().then(url => {
      if (url) handleDeepLink({ url });
    });

    // subsequent opens
    const subscription = Linking.addEventListener('url', handleDeepLink);

    return () => subscription.remove();
  }, [navigation]);

  useEffect(() => {
    if (userType && token !== null) {
      saveSalesPersonPrefs();
      if (userType === 'CUSTOMER') {
        NativeModules.MyNativeModule.stopLocationService();
      }
    }
  }, [token, userType, saveSalesPersonPrefs]);

  useEffect(() => {
    if (isFocused) {
      if (userType === 'SALES_PERSON') {
        setTimeout(async () => {
          const permission =
            Platform.OS === 'android'
              ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
              : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;

          const status = await check(permission);
          if (status === 'granted') {
            setShowLocationModal(false);
          } else {
            setShowLocationModal(true);
          }
        }, 1500);
      }
    }
  }, [isFocused, userType]);

  const saveSalesPersonPrefs = useCallback(async () => {
    const today = new Date().toISOString().split('T')[0];

    if (Platform.OS === 'android') {
      try {
        NativeModules.MyNativeModule.saveUserPrefs(userType, today, token);
        console.log('Saved to native SharedPreferences:', {
          userType,
          today,
          token,
        });
      } catch (err) {
        console.error('Failed to call saveUserPrefs:', err);
      }
    }
  }, [token, userType]);

  // ========================================= Api ======================================== //

  const getBannerData = useCallback(async () => {
    try {
      setVisible(true);
      const response = await apiGet(Api.banners, token);
      if (response.status) {
        setBannerData(response?.banners);
      }
    } catch (error) {
      console.log('error in get banner data api', error);
    } finally {
      setVisible(false);
    }
  }, [token]);

  const getCategoryData = useCallback(async () => {
    try {
      setVisible(true);
      const response = await apiGet(Api.categories, token);
      if (response.status) {
        setCategoryData(response?.categories);
      }
    } catch (error) {
      console.log('error in get category data api', error);
    } finally {
      setVisible(false);
    }
  }, [token]);

  const getProductData = useCallback(
    async (params, refetch = false) => {
      try {
        if (!refetch) {
          setVisible(true);
        }
        const response = await apiGet(
          `${Api.products}?${params}=${1}&page=${1}&per_page=${
            params === 'is_featured'
              ? featuredProduct
              : params === 'best_seller'
              ? bestSellerProduct
              : params === 'newest'
              ? newestProduct
              : ''
          }`,
          token,
        );
        if (response.status) {
          params === 'is_featured' &&
            setFeaturedProductData(response?.products);
          params === 'best_seller' &&
            setBestSellerProductData(response?.products);
          params === 'newest' && setNewestProductData(response?.products);
        }
      } catch (error) {
        console.log('error in getProduct data api', error);
      } finally {
        setVisible(false);
      }
    },
    [featuredProduct, token, bestSellerProduct, newestProduct],
  );

  const addToCart = useCallback(
    async productId => {
      const formData = new FormData();
      formData.append('product_id', productId);
      formData.append('quantity', 1);

      try {
        const response = await apiPost(Api.addToCart, token, formData);
        if (response.status) {
          showMessageonTheScreen(response.message);
        } else {
          showMessageonTheScreen(response.message);
        }
      } catch (error) {
        console.log('error in add to token api', error);
      }
    },
    [token],
  );

  const addToWishlist = useCallback(
    async (productId, params) => {
      const formData = new FormData();
      formData.append('product_id', productId);

      try {
        const response = await apiPost(Api.addToWishlist, token, formData);
        if (response.status) {
          params === 'is_featured' && getProductData('is_featured', true);
          params === 'best_seller' && getProductData('best_seller', true);
          params === 'newest' && getProductData('newest', true);
          showMessageonTheScreen(response.message);
        } else {
          showMessageonTheScreen(response.message);
        }
      } catch (error) {
        console.log('error in add to wihlist api', error);
      }
    },
    [token, getProductData],
  );

  const removeFromWishlist = useCallback(
    async (productId, params) => {
      const formData = new FormData();
      formData.append('product_id', productId);

      try {
        const response = await apiPost(Api.removeFromWishlist, token, formData);
        if (response?.status) {
          params === 'is_featured' && getProductData('is_featured', true);
          params === 'best_seller' && getProductData('best_seller', true);
          params === 'newest' && getProductData('newest', true);
          showMessageonTheScreen(response?.message);
        } else {
          showMessageonTheScreen(response?.message);
        }
      } catch (error) {
        console.log('error in remove from wishlist api', error);
      }
    },
    [token, getProductData],
  );

  // ========================================= End ======================================== //

  const carousalRenderItem = useCallback(({ item }) => {
    return (
      <View style={styles.carousalView}>
        <Image
          source={{ uri: item?.image }}
          style={styles.img}
          resizeMode="stretch"
        />
        <Text style={styles.carousalTitle}>{item?.title}</Text>
      </View>
    );
  }, []);

  const CategoryChip = React.memo(({ item, index, lastIndex, onPress }) => {
    const appear = React.useRef(new Animated.Value(0)).current; // 0 -> 1 on mount
    const press = React.useRef(new Animated.Value(1)).current; // 1 -> 0.95 on press

    useEffect(() => {
      // Stagger from rightmost to leftmost
      const reversed = Math.max(0, (lastIndex ?? index) - index);
      Animated.timing(appear, {
        toValue: 1,
        duration: 1500,
        delay: reversed * 80,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }, [appear, index, lastIndex]);

    const onPressIn = () => {
      Animated.spring(press, {
        toValue: 0.95,
        speed: 24,
        bounciness: 6,
        useNativeDriver: true,
      }).start();
    };
    const onPressOut = () => {
      Animated.spring(press, {
        toValue: 1,
        speed: 24,
        bounciness: 8,
        useNativeDriver: true,
      }).start();
    };

    const animatedStyle = {
      opacity: appear,
      transform: [
        // 👉 right-to-left slide
        {
          translateX: appear.interpolate({
            inputRange: [0, 1],
            outputRange: [16, 0], // start 16px to the RIGHT, slide to 0
          }),
        },
        // tiny scale in + press feedback
        {
          scale: Animated.multiply(
            appear.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }),
            press,
          ),
        },
      ],
    };

    return (
      <Animated.View style={animatedStyle}>
        <Pressable
          style={styles.categoryView}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          onPress={onPress}
        >
          <Image
            source={{ uri: item?.image_url }}
            style={styles.categoryImage}
          />
          <Text style={styles.categoryName}>{item?.name}</Text>
        </Pressable>
      </Animated.View>
    );
  });

  const renderCategoryItem = React.useCallback(
    ({ item, index }) => (
      <CategoryChip
        item={item}
        index={index}
        lastIndex={(categoryData?.length ?? 1) - 1}
        onPress={() =>
          navigation.navigate(TabName.shopScreen, { cateoryId: item?.id })
        }
      />
    ),
    [navigation, categoryData?.length],
  );

  // const renderCategoryItem = useCallback(
  //   ({ item }) => {
  //     return (
  //       <Pressable
  //         style={styles.categoryView}
  //         onPress={() =>
  //           navigation.navigate(TabName.shopScreen, {
  //             cateoryId: item?.id,
  //           })
  //         }
  //       >
  //         <Image
  //           source={{ uri: item?.image_url }}
  //           style={styles.categoryImage}
  //         />
  //         <Text style={styles.categoryName}>{item?.name}</Text>
  //       </Pressable>
  //     );
  //   },
  //   [navigation],
  // );

  const renderProductItem = ({ item }) => (
    <ProductCard
      loading={visible}
      item={item}
      image={item?.images[0]}
      title={item?.name}
      productCode={item?.product_code}
      category={item.category}
      subCategory={item.subcategory}
      price={item?.discount_price}
      mrp={item?.price}
      stock={item?.stock}
      addToCart={() => addToCart(item?.id)}
      showWishlistIcon={true}
      isWishlist={item?.wishlist}
      onWishlist={() => {
        const params =
          item?.featured === 1
            ? 'is_featured'
            : item?.best_seller === 1
            ? 'best_seller'
            : item?.newest === 1
            ? 'newest'
            : '';
        if (item?.wishlist) {
          removeFromWishlist(item?.id, params);
        } else {
          addToWishlist(item?.id, params);
        }
      }}
      onPress={() => {
        setProductDetailActive(true);
        navigation.navigate(screenName.productDetail, { productId: item?.id });
      }}
    />
  );

  return (
    <View style={styles.container}>
      <CustomHeader
        title={strings.home}
        showMenu={true}
        rightIcons={[
          {
            icon: Images.wishlistIcon,
            onPress: () => navigation.navigate(screenName.wishlist),
          },
        ]}
      />

      <ScrollView>
        {visible ? (
          <SliderSkeleton />
        ) : (
          <View>
            <Carousel
              ref={bannerRef}
              width={screenWidth}
              height={verticalScale(190)}
              data={bannerData}
              loop={true}
              autoPlay={true}
              pagingEnabled
              scrollAnimationDuration={2000}
              defaultIndex={0}
              renderItem={carousalRenderItem}
            />
          </View>
        )}

        {visible ? (
          <CategorySkelton />
        ) : (
          <View>
            {categoryData?.length > 0 && (
              <Text style={styles.title}>{strings.categories}</Text>
            )}
            <FlatList
              data={categoryData}
              renderItem={renderCategoryItem}
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoryFlatlist}
            />
          </View>
        )}

        {featuredProduct !== 0 && (
          <View>
            {featuredProductData?.length > 0 && (
              <View style={styles.headingView}>
                <Text style={styles.title}>{strings.featuredProduct}</Text>
                <CustomButton
                  title={strings.viewMore}
                  buttonWidth={width(80)}
                  buttonHeight={height(30)}
                  buttonColor={Color.transparent}
                  fontSize={font(14)}
                  fontFamily={Font.bold}
                  fontColor={Color.theme1}
                  borderRadius={radius(5)}
                  paddingVertical={0}
                  paddingHorizontal={5}
                  marginRight={margin(15)}
                  marginBottom={margin(-18)}
                  alignSelf={'center'}
                  onPress={() =>
                    navigation.navigate(TabName.shopScreen, {
                      category: 'featured',
                    })
                  }
                />
              </View>
            )}
            {visible ? (
              <ProductCardSkeleton isHorizontal={false} count={2} />
            ) : (
              <FlatList
                data={featuredProductData}
                renderItem={renderProductItem}
                keyExtractor={item => item.id}
                numColumns={2}
                columnWrapperStyle={styles.row}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        )}

        {bestSellerProduct !== 0 && (
          <View>
            {bestSellerProductData?.length > 0 && (
              <View style={styles.headingView}>
                <Text style={styles.title}>{strings.bestSellerProduct}</Text>
                <CustomButton
                  title={strings.viewMore}
                  buttonWidth={width(80)}
                  buttonHeight={height(30)}
                  buttonColor={Color.transparent}
                  fontSize={font(14)}
                  fontFamily={Font.bold}
                  fontColor={Color.theme1}
                  borderRadius={radius(5)}
                  paddingVertical={0}
                  paddingHorizontal={5}
                  marginRight={margin(15)}
                  marginBottom={margin(-18)}
                  alignSelf={'center'}
                  onPress={() =>
                    navigation.navigate(TabName.shopScreen, {
                      category: 'bestSeller',
                    })
                  }
                />
              </View>
            )}
            {visible ? (
              <ProductCardSkeleton isHorizontal={false} count={2} />
            ) : (
              <FlatList
                data={bestSellerProductData}
                renderItem={renderProductItem}
                keyExtractor={item => item.id}
                numColumns={2}
                columnWrapperStyle={styles.row}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        )}

        {newestProduct !== 0 && (
          <View>
            {newestProductData?.length > 0 && (
              <View style={styles.headingView}>
                <Text style={styles.title}>{strings.newestProduct}</Text>
                <CustomButton
                  title={strings.viewMore}
                  buttonWidth={width(80)}
                  buttonHeight={height(30)}
                  buttonColor={Color.transparent}
                  fontSize={font(14)}
                  fontFamily={Font.bold}
                  fontColor={Color.theme1}
                  borderRadius={radius(5)}
                  paddingVertical={0}
                  paddingHorizontal={5}
                  marginRight={margin(15)}
                  marginBottom={margin(-18)}
                  alignSelf={'center'}
                  onPress={() =>
                    navigation.navigate(TabName.shopScreen, {
                      category: 'newest',
                    })
                  }
                />
              </View>
            )}
            {visible ? (
              <ProductCardSkeleton isHorizontal={false} count={2} />
            ) : (
              <FlatList
                data={newestProductData}
                renderItem={renderProductItem}
                keyExtractor={item => item.id}
                numColumns={2}
                columnWrapperStyle={styles.row}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        )}
      </ScrollView>
      <ForceLocationPermission
        showLocationModal={showLocationModal}
        setShowLocationModal={setShowLocationModal}
        userType={userType}
      />
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Color.White },
  searchInput: {
    backgroundColor: Color.WhiteDefault,
    marginHorizontal: margin(15),
    marginVertical: margin(5),
    borderWidth: 0,
  },
  carousalView: {
    marginHorizontal: margin(5),
    marginTop: margin(10),
  },
  img: {
    height: height(150),
    width: '100%',
    borderRadius: radius(20),
  },
  carousalTitle: {
    marginTop: margin(5),
    fontSize: font(17),
    color: Color.Black,
    fontFamily: Font.regular,
    textAlign: 'center',
  },
  title: {
    fontSize: font(20),
    color: Color.Black,
    fontFamily: Font.bold,
    paddingHorizontal: padding(15),
    paddingTop: padding(15),
  },
  categoryFlatlist: {
    marginHorizontal: margin(10),
  },
  categoryView: {
    marginRight: margin(10),
    alignItems: 'center',
    marginTop: margin(15),
    // height: height(150),
  },
  categoryImage: {
    width: width(100),
    height: width(100),
    borderRadius: radius(50),
    borderWidth: width(2),
    borderColor: Color.LightGray,
  },
  categoryName: {
    fontSize: font(17),
    color: Color.Black,
    fontFamily: Font.regular,
    width: width(100),
    textAlign: 'center',
    paddingTop: padding(7),
  },
  row: {
    marginLeft: margin(9),
    marginVertical: verticalScale(5),
    gap: scale(10),
  },
  headingView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
