import { BackHandler, ScrollView, StyleSheet, Text, View } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import CustomHeader from '../../custome/CustomeHeader';
import Loader from '../../component/DynemicLoader';
import Color from '../../component/Color';
import { apiGet, apiPost } from '../../api/ApiService';
import Api from '../../api/EndPoint';
import { useUserDetail } from '../../context/UserContext';
import { FlatList } from 'react-native-gesture-handler';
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
import Font from '../../component/Font';
import { strings } from '../../language/strings';
import moment from 'moment';
import { screenName, TabName } from '../../component/NavigationKey';
import CustomButton from '../../custome/CustomeButton';
import ProductCardSkeleton from '../../skeleton/product/ProductCardSkeleton';
import { useSettingsDetail } from '../../context/MobileSettingContext';

const OrderDetailScreen = () => {
  const route = useRoute();
  const isFocused = useIsFocused();
  const navigation = useNavigation();

  const [visible, setVisible] = useState(false);
  const [orderDetailData, setOrderDetailData] = useState({});

  const { token } = useUserDetail();
  const { setOrderDetailActive, setProductDetailActive } = useSettingsDetail();
  const { orderNumber, orderId } = route.params ?? '';

  useEffect(() => {
    getOrderDetailData();
  }, [getOrderDetailData, isFocused]);

  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          navigation.navigate(TabName.orderScreen);
          return true;
        },
      );

      return () => {
        setOrderDetailActive(false);
        backHandler.remove();
      };
    }, [navigation]),
  );

  // ============================================= Api ============================================ //

  const getOrderDetailData = useCallback(async () => {
    try {
      setVisible(true);
      const response = await apiGet(`${Api.orderDetail}/${orderId}`, token);
      if (response.status) {
        setOrderDetailData(response.order);
      }
    } catch (error) {
      console.log('Error fetching categories:', error);
    } finally {
      setVisible(false);
    }
  }, [token, orderId]);

  const repeatOrder = useCallback(async () => {
    try {
      setVisible(true);
      const response = await apiPost(
        `${Api.orders}/${orderId}/repeat`,
        token,
        '',
      );
      if (response.status) {
        navigation.navigate(TabName.cartScreen);
      }
    } catch (error) {
      console.log('Error fetching categories:', error);
    } finally {
      setVisible(false);
    }
  }, [token, orderId, navigation]);

  // ============================================= End ============================================ //

  // const renderProductItem = ({ item }) => {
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
  //         horizontalContentStyle={styles.productCardContent}
  //         varient={Object.keys(item?.variant).length > 0 ? item?.variant : ''}
  //         onPress={() => {
  //           setProductDetailActive(true);
  //           navigation.navigate(screenName.productDetail, {
  //             productId: item?.product_id,
  //             screen: 'orderDetailScreen',
  //           });
  //         }}
  //       />
  //     </View>
  //   );
  // };

  const renderProductItem = ({ item }) => {
    return (
      <View style={styles.productCardView}>
        <ProductCard
          image={item?.product?.image}
          title={item?.product?.name}
          productCode={item?.product?.product_code}
          category={item?.product?.category}
          subCategory={item?.product?.subcategory}
          mrp={item?.product?.price}
          price={item?.product?.discount_price}
          initialQuantity={item?.quantity}
          isHorizontal={true}
          horizontalContentStyle={styles.productCardContent}
          // 🔹 pass variant combination (with sku + options)
          varient={item?.variant || null}
          onPress={() => {
            setProductDetailActive(true);
            navigation.navigate(screenName.productDetail, {
              productId: item?.product_id,
              screen: 'orderDetailScreen',
            });
          }}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* <Loader
        visible={visible}
        type="spinner"
        color={Color.Black}
        backgroundColor="rgba(0,0,0,0.8)"
      /> */}
      <CustomHeader title={orderNumber} showMenu={true} rightIcons={[{}]} />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.subContainer}>
          <View style={styles.infoView}>
            <Text style={styles.key}>{strings.orderNumber}:</Text>
            <Text style={[styles.value, { color: Color.theme1 }]}>
              {orderDetailData?.order_number}
            </Text>
          </View>

          <View style={styles.infoView}>
            <Text style={styles.key}>{strings.date}:</Text>
            <Text style={styles.value}>
              {moment(orderDetailData?.created_at).format('DD-MM-YYYY hh:mm A')}
            </Text>
          </View>

          {orderDetailData?.discount_applied > 0 && (
            <View style={styles.infoView}>
              <Text style={styles.key}>{strings.discountApplied}:</Text>
              <Text style={styles.value}>
                {orderDetailData?.discount_applied}
              </Text>
            </View>
          )}

          {orderDetailData?.reward_points_used && (
            <View style={styles.infoView}>
              <Text style={styles.key}>{strings.rewardPoint}:</Text>
              <Text style={styles.value}>
                {orderDetailData?.reward_points_used}
              </Text>
            </View>
          )}

          <View style={styles.infoView}>
            <Text style={styles.key}>{strings.totalAmount}:</Text>
            <Text style={styles.value}>{orderDetailData?.total_amount}</Text>
          </View>
        </View>

        <View>
          <Text style={styles.title}>{strings.products}:</Text>
        </View>
        {visible ? (
          <ProductCardSkeleton
            layout={'horizontal'}
            screenProps={'OrderScreen'}
          />
        ) : (
          <FlatList
            data={orderDetailData?.items}
            renderItem={renderProductItem}
            keyExtractor={item => item.id}
            numColumns={1}
            showsVerticalScrollIndicator={false}
            style={styles.FlatList}
          />
        )}
      </ScrollView>

      <CustomButton
        title={strings.repeatOrder}
        buttonWidth={'90%'}
        buttonHeight={height(50)}
        buttonColor={Color.theme1}
        fontSize={font(20)}
        fontFamily={Font.bold}
        fontColor={Color.White}
        borderRadius={radius(10)}
        marginTop={verticalScale(10)}
        marginBottom={verticalScale(10)}
        alignSelf={'center'}
        onPress={() => repeatOrder()}
      />
    </View>
  );
};

export default OrderDetailScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Color.White },
  subContainer: { marginTop: margin(10) },
  title: {
    fontSize: font(19),
    color: Color.Black,
    fontFamily: Font.bold,
    padding: padding(15),
  },
  FlatList: { height: '80.8%' },
  productCardView: { marginHorizontal: scale(10), marginVertical: scale(5) },
  infoView: {
    paddingHorizontal: padding(15),
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
    paddingBottom: padding(7),
  },
  key: {
    fontSize: font(17),
    color: Color.Black,
    fontFamily: Font.bold,
    width: '50%',
  },
  value: { fontSize: font(16), color: Color.Black, fontFamily: Font.semiBold },
});
