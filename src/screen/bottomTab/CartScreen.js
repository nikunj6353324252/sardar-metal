import {
  Alert,
  FlatList,
  Linking,
  Platform,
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
import { strings } from '../../language/strings';
import { Images } from '../../component/Images';
import { screenName, TabName } from '../../component/NavigationKey';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { apiGet, apiPost } from '../../api/ApiService';
import Api from '../../api/EndPoint';
import { useUserDetail } from '../../context/UserContext';
import ProductCard from '../../component/product/ProductCard';
import {
  font,
  height,
  margin,
  padding,
  radius,
  scale,
  verticalScale,
} from '../../component/Responsive';
import Color from '../../component/Color';
import Font from '../../component/Font';
import Loader from '../../component/DynemicLoader';
import showMessageonTheScreen from '../../component/ShowMessageOnTheScreen';
import NoDataFound from '../../component/NoDataFound';
import CustomButton from '../../custome/CustomeButton';
import { useSettingsDetail } from '../../context/MobileSettingContext';
import CustomeBottomsheet from '../../custome/CustomeBottomsheet';
import SalesPersonForm from '../../component/cart/SalesPersonForm';
import { check, PERMISSIONS, RESULTS } from 'react-native-permissions';
import Geolocation from 'react-native-geolocation-service';
import ProductCardSkeleton from '../../skeleton/product/ProductCardSkeleton';

const CartScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const SheetRef = useRef();

  const [visible, setVisible] = useState(false);
  const [cartData, setCartData] = useState([]);
  const [total, setTotal] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [permissionStatus, setPermissionStatus] = useState(null);
  const [location, setLocation] = useState('');
  const [quantityGroupValue, setQuantityGroupValue] = useState('');

  const { token, userType } = useUserDetail();
  const {
    whatsAppNumber,
    hidePrice,
    whatsappOrderContinue,
    setProductDetailActive,
  } = useSettingsDetail();

  // useEffect(() => {
  //   getCartData();
  //   checkPermissionStatus();
  // }, [getCartData, isFocused, checkPermissionStatus]);

  useLayoutEffect(() => {
    getCartData(); // first load shows skeleton
    checkPermissionStatus();
  }, [isFocused, getCartData, checkPermissionStatus]);

  useEffect(() => {
    if (permissionStatus === RESULTS.GRANTED) {
      Geolocation.getCurrentPosition(
        pos => {
          setLocation(pos?.coords);
        },
        err => console.log('Geo error:', err),
      );
    }
  }, [permissionStatus]);

  const checkPermissionStatus = useCallback(async () => {
    const permission =
      Platform.OS === 'android'
        ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
        : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;

    const status = await check(permission);
    setPermissionStatus(status);
  }, []);

  // ========================================= End ======================================== //

  // const getCartData = useCallback(
  //   async (refetch = false) => {
  //     try {
  //       !refetch && setVisible(true);
  //       const response = await apiGet(Api.viewCart, token);
  //       if (response.status) {
  //         setCartData(response.cart);
  //         setTotal(response?.total_amount);
  //       }
  //     } catch (error) {
  //       console.log('Error fetching categories:', error);
  //     } finally {
  //       setVisible(false);
  //     }
  //   },
  //   [token],
  // );

  const getCartData = useCallback(
    async (refetch = false) => {
      try {
        if (!refetch) setVisible(true); // first load / manual load
        const response = await apiGet(Api.viewCart, token);
        if (response?.status) {
          setCartData(response.cart);
          setTotal(response?.total_amount);
        }
      } catch (e) {
        console.log('Error fetching cart:', e);
      } finally {
        setVisible(false);
      }
    },
    [token],
  );

  const updateCartQuantity = useCallback(
    async (cartId, qty, quantityGroupname) => {
      const formData = new FormData();
      formData.append('cart_id', cartId);
      if (quantityGroupname === 'Box') {
        formData.append('box_count', Number(qty));
      } else if (quantityGroupname === 'Cartoon') {
        formData.append('carton_count', Number(qty));
      } else {
        formData.append('quantity', Number(qty));
      }

      try {
        const response = await apiPost(
          Api.updateQuantityInCart,
          token,
          formData,
        );
        console.log('update cart response', response);
        if (response?.status) {
          getCartData(true);
        }
      } catch (error) {
        console.log('error in update quantity in cart api', error);
      }
    },
    [token, getCartData],
  );

  const removeFromCart = useCallback(
    async cartId => {
      const formData = new FormData();
      formData.append('cart_id', cartId);

      try {
        const response = await apiPost(Api.removeToCart, token, formData);
        if (response?.status) {
          getCartData(true);
          showMessageonTheScreen(response?.message);
        } else {
          showMessageonTheScreen(response?.message);
        }
      } catch (error) {
        console.log('error in add to token api', error);
      }
    },
    [token, getCartData],
  );

  const addOrder = useCallback(async () => {
    const formData = new FormData();
    formData.append('customer_name', name);
    formData.append('customer_address', address);
    formData.append('customer_phone', phone);
    formData.append('latitude', location?.latitude);
    formData.append('longitude', location?.longitude);

    try {
      const response = await apiPost(
        Api.addOrder,
        token,
        userType === 'CUSTOMER' ? '' : formData,
      );
      if (response?.status) {
        onCloseBottomsheet();
        setName('');
        setAddress('');
        setPhone('');
        if (whatsappOrderContinue === 1) {
          onSendWhatsapp(response?.whatsapp_message);
        }
        getCartData(true);
        showMessageonTheScreen(response?.message);
      } else {
        showMessageonTheScreen(response?.message);
      }
    } catch (error) {
      console.log('error in add to token api', error);
    }
  }, [
    token,
    onSendWhatsapp,
    getCartData,
    address,
    name,
    phone,
    userType,
    location,
    whatsappOrderContinue,
  ]);

  // ========================================= End ======================================== //

  const formatINRNumber = n =>
    new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(
      Number(n) || 0,
    );

  const onOpenBottomsheet = () => {
    SheetRef.current.show();
  };

  const onCloseBottomsheet = () => {
    SheetRef.current.hide();
  };

  const onSendWhatsapp = useCallback(
    message => {
      const phoneWithCountryCode = whatsAppNumber.replace(/[^0-9]/g, '');

      const url = `whatsapp://send?phone=${phoneWithCountryCode}&text=${encodeURIComponent(
        message,
      )}`;

      Linking.openURL(url).catch(() => {
        Alert.alert('Error', 'Make sure WhatsApp is installed on your device');
      });
    },
    [whatsAppNumber],
  );

  const handleBrowseProduct = () => {
    navigation.navigate(TabName.shopScreen);
  };

  //   const renderCartItem = ({ item }) => {
  //     console.log('cart item', item);
  //     const value =
  //       item?.carton_count !== null
  //         ? 'Cartoon'
  //         : item?.box_count !== null
  //         ? 'Box'
  //         : 'Piece';
  //     const initialQuantity =
  //       item?.carton_count > 0 || item?.carton_count !== null
  //         ? item?.carton_count
  //         : item?.box_count > 0 || item?.box_count !== null
  //         ? item?.box_count
  //         : item?.quantity;

  //     return (
  //       <View style={styles.productCardView}>
  //         <ProductCard
  //           image={item?.product?.image}
  //           title={item?.product?.name}
  //           productCode={item?.product?.product_code}
  //           category={item?.product?.category}
  //           subCategory={item?.product?.subcategory}
  //           mrp={item?.product?.price}
  //           price={item?.product?.discount_price}
  //           initialQuantity={initialQuantity}
  //           isHorizontal={true}
  //           showQuantityControls={true}
  //           onQuantityChange={(qty, name) => {
  //             console.log(qty, qty);
  //             updateCartQuantity(item?.cart_id, qty, name);
  //           }}
  //           quantityGroupValue={quantityGroupValue}
  //           showDeleteButton={true}
  //           initialQuantityGroup={value}
  //           onDelete={() => removeFromCart(item?.cart_id)}
  //           horizontalContentStyle={styles.productCardContent}
  //           // 🔹 use item.variant from API (with sku + options, box/carton info if needed)
  //           varient={item?.variant || null}
  //           onPress={() => {
  //             setProductDetailActive(true);
  //             navigation.navigate(screenName.productDetail, {
  //               productId: item?.product_id,
  //               screen: 'CartScreen',
  //             });
  //           }}
  //         />
  //       </View>
  //     );
  //   };

  const renderCartItem = ({ item }) => {
    console.log('cart item', item);

    const hasCarton =
      item?.carton_count != null && Number(item.carton_count) > 0;
    const hasBox = item?.box_count != null && Number(item.box_count) > 0;

    // Unit (Piece / Box / Cartoon)
    const value = hasCarton ? 'Cartoon' : hasBox ? 'Box' : 'Piece';

    // Initial quantity depending on what was stored in cart
    const initialQuantity = hasCarton
      ? Number(item.carton_count)
      : hasBox
      ? Number(item.box_count)
      : Number(item?.quantity ?? 0);

    return (
      <View style={styles.productCardView}>
        <ProductCard
          item={item} // ✅ pass full item so ProductCard can access product info
          image={item?.product?.image}
          title={item?.product?.name}
          productCode={item?.product?.product_code}
          category={item?.product?.category}
          subCategory={item?.product?.subcategory}
          mrp={item?.product?.price}
          price={item?.product?.discount_price}
          initialQuantity={initialQuantity}
          initialQuantityGroup={value} // ✅ 'Piece' | 'Box' | 'Cartoon'
          isHorizontal={true}
          showQuantityControls={true}
          onQuantityChange={(qty, unit) => {
            console.log('cart qty change:', qty, unit);
            updateCartQuantity(item?.cart_id, qty, unit);
          }}
          showDeleteButton={true}
          onDelete={() => removeFromCart(item?.cart_id)}
          horizontalContentStyle={styles.productCardContent}
          varient={item?.variant || null}
          onPress={() => {
            setProductDetailActive(true);
            navigation.navigate(screenName.productDetail, {
              productId: item?.product_id,
              screen: 'CartScreen',
            });
          }}
        />
      </View>
    );
  };

  // const renderCartItem = ({ item }) => {
  //   return (
  //     <View style={styles.productCardView}>
  //       <ProductCard
  //         image={item?.product?.image}
  //         title={item?.product?.name}
  //         productCode={item?.product?.product_code}
  //         category={item?.product?.category}
  //         subCategory={item?.product?.subcategory}
  //         mrp={item?.product?.price}
  //         price={item?.product?.discount_price}
  //         initialQuantity={item?.quantity}
  //         isHorizontal={true}
  //         showQuantityControls={true}
  //         onQuantityChange={qty => updateCartQuantity(item?.cart_id, qty)}
  //         showDeleteButton={true}
  //         onDelete={() => removeFromCart(item?.cart_id)}
  //         horizontalContentStyle={styles.productCardContent}
  //         varient={
  //           Object.keys(item?.product?.variant).length > 0
  //             ? item?.product?.variant
  //             : ''
  //         }
  //         onPress={() => {
  //           setProductDetailActive(true);
  //           navigation.navigate(screenName.productDetail, {
  //             productId: item?.product_id,
  //             screen: 'CartScreen',
  //           });
  //         }}
  //       />
  //     </View>
  //   );
  // };

  return (
    <View style={styles.container}>
      {/* <Loader
        visible={visible}
        type="spinner"
        color={Color.Black}
        backgroundColor="rgba(0,0,0,0.8)"
      /> */}

      <CustomHeader
        title={strings.cart}
        showMenu={true}
        rightIcons={[
          {
            icon: Images.wishlistIcon,
            onPress: () => navigation.navigate(screenName.wishlist),
          },
        ]}
      />

      {visible ? (
        <ProductCardSkeleton layout={'horizontal'} screenProps={'CartScreen'} />
      ) : (
        <View style={styles.productListContainer}>
          {cartData?.length > 0 ? (
            <FlatList
              data={cartData}
              renderItem={renderCartItem}
              keyExtractor={item => item.id}
              numColumns={1}
              showsVerticalScrollIndicator={false}
              style={styles.FlatList}
            />
          ) : (
            <NoDataFound
              visible={visible}
              message={'Browse products and add them to your cart.'}
              button={true}
              buttonTitle={'Browse Products'}
              buttonAction={handleBrowseProduct}
            />
          )}
        </View>
      )}

      {whatsAppNumber && (
        <View style={styles.totalContainer}>
          <View style={styles.totalInnerContainer}>
            <Text style={styles.totalText}>{strings.placeOrder}</Text>
            <CustomButton
              buttonColor={Color.White}
              buttonWidth={'50%'}
              buttonHeight={height(45)}
              borderRadius={radius(10)}
              title={
                hidePrice === 1
                  ? strings.placeOrder
                  : `₹${formatINRNumber(total)}`
              }
              fontColor={Color.Black}
              fontSize={font(17)}
              fontFamily={Font.semiBold}
              elevation={scale(10)}
              alignSelf={'center'}
              onPress={() => {
                if (cartData?.length > 0) {
                  if (userType === 'CUSTOMER') {
                    addOrder();
                  } else {
                    onOpenBottomsheet();
                  }
                }
              }}
            />
          </View>
        </View>
      )}

      <CustomeBottomsheet
        ref={SheetRef}
        gestureEnabled={false}
        backgroundColor="#FFFFFF"
        indicatorColor="#E0E0E0"
        indicatorWidth={60}
        onClose={onCloseBottomsheet}
        containerStyle={styles.varientBottomSheetContainer}
      >
        <SalesPersonForm
          name={name}
          setName={setName}
          phone={phone}
          setPhone={setPhone}
          address={address}
          setAddress={setAddress}
          whatsAppNumber={whatsAppNumber}
          hidePrice={hidePrice}
          total={total}
          addOrder={addOrder}
        />
      </CustomeBottomsheet>
    </View>
  );
};

export default CartScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Color.White },
  heading: {
    fontSize: font(20),
    color: Color.Black,
    fontFamily: Font.bold,
    padding: padding(15),
    paddingTop: padding(5),
  },
  FlatList: { height: '80.8%' },
  productCardContent: { justifyContent: 'flex-start' },
  productListContainer: {
    flex: 1,
  },
  productCardView: {
    marginVertical: verticalScale(7),
    marginHorizontal: scale(10),
  },
  totalContainer: {
    padding: padding(10),
    backgroundColor: Color.extraLightWhite,
  },
  totalInnerContainer: {
    backgroundColor: Color.Black,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: padding(10),
    borderRadius: radius(10),
  },
  totalText: {
    fontSize: font(20),
    color: Color.White,
    fontFamily: Font.semiBold,
    marginLeft: margin(5),
  },
});
