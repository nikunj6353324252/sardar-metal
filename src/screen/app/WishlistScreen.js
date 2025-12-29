import { FlatList, StyleSheet, View } from 'react-native';
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react';
import CustomHeader from '../../custome/CustomeHeader';
import { strings } from '../../language/strings';
import { screenName } from '../../component/NavigationKey';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { apiGet, apiPost } from '../../api/ApiService';
import Api from '../../api/EndPoint';
import { useUserDetail } from '../../context/UserContext';
import ProductCard from '../../component/product/ProductCard';
import {
  font,
  padding,
  scale,
  verticalScale,
} from '../../component/Responsive';
import Color from '../../component/Color';
import Font from '../../component/Font';
import Loader from '../../component/DynemicLoader';
import showMessageonTheScreen from '../../component/ShowMessageOnTheScreen';
import NoDataFound from '../../component/NoDataFound';
import ProductCardSkeleton from '../../skeleton/product/ProductCardSkeleton';
import { useSettingsDetail } from '../../context/MobileSettingContext';

const WishlistScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();

  const [visible, setVisible] = useState(false);
  const [wishlistData, setWishlistData] = useState([]);

  const { token } = useUserDetail();
  const { setProductDetailActive } = useSettingsDetail();

  useLayoutEffect(() => {
    getWishlistData();
  }, [getWishlistData, isFocused]);

  // ========================================= End ======================================== //

  const getWishlistData = useCallback(
    async (refetch = false) => {
      try {
        !refetch && setVisible(true);
        const response = await apiGet(Api.viewWishlist, token);
        if (response.status) {
          setWishlistData(response.wishlist);
        }
      } catch (error) {
        console.log('Error get wishlist data api:', error);
      } finally {
        setVisible(false);
      }
    },
    [token],
  );

  const removeFromWishlist = useCallback(
    async productId => {
      const formData = new FormData();
      formData.append('product_id', productId);

      try {
        const response = await apiPost(Api.removeFromWishlist, token, formData);
        if (response?.status) {
          getWishlistData(true);
          showMessageonTheScreen(response?.message);
        } else {
          showMessageonTheScreen(response?.message);
        }
      } catch (error) {
        console.log('error in remove from wishlist api', error);
      }
    },
    [token, getWishlistData],
  );

  // ========================================= End ======================================== //

  const renderWishlistItem = ({ item }) => {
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
          isHorizontal={true}
          showDeleteButton={true}
          onDelete={() => removeFromWishlist(item?.product_id)}
          horizontalContentStyle={styles.productCardContent}
          onPress={() => {
            setProductDetailActive(true);
            navigation.navigate(screenName.productDetail, {
              productId: item?.product_id,
              screen: 'WishlistScreen',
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

      <CustomHeader
        title={strings.wishlist}
        showMenu={true}
        rightIcons={[{}]}
      />

      {/* {wishlistData?.length > 0 && (
        <Text style={styles.heading}>{strings.myWishlist}</Text>
      )} */}

      {visible ? (
        <ProductCardSkeleton
          layout={'horizontal'}
          screenProps={'WishlistScreen'}
        />
      ) : (
        <View style={styles.productListContainer}>
          {wishlistData?.length > 0 ? (
            <FlatList
              data={wishlistData}
              renderItem={renderWishlistItem}
              keyExtractor={item => item.id}
              numColumns={1}
              showsVerticalScrollIndicator={false}
              style={styles.FlatList}
            />
          ) : (
            <NoDataFound
              visible={visible}
              message={'Tap the heart on a product to add it to your wishlist.'}
            />
          )}
        </View>
      )}
    </View>
  );
};

export default WishlistScreen;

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
  productCardView: {
    marginHorizontal: scale(10),
    marginVertical: verticalScale(5),
  },
  productListContainer: {
    flex: 1,
  },
});
