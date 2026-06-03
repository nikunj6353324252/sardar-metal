import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { apiGet, apiPost } from '../../api/ApiService';
import Api from '../../api/EndPoint';
import { useUserDetail } from '../../context/UserContext';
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
import Color from '../../component/Color';
import Font from '../../component/Font';
import { strings } from '../../language/strings';
import CustomHeader from '../../custome/CustomeHeader';
import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { Images } from '../../component/Images';
import { screenName } from '../../component/NavigationKey';
import CustomeBottomsheet from '../../custome/CustomeBottomsheet';
import FilterBottomsheet from '../../component/shop/FilterBottomsheet';
import CustomInputField from '../../custome/CustomeInputField';
import ProductCard from '../../component/product/ProductCard';
import NoDataFound from '../../component/NoDataFound';
import showMessageonTheScreen from '../../component/ShowMessageOnTheScreen';
import CustomButton from '../../custome/CustomeButton';
import Entypo from 'react-native-vector-icons/Entypo';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import ProductCardSkeleton from '../../skeleton/product/ProductCardSkeleton';
import { Shadow } from 'react-native-shadow-2';
import { useSettingsDetail } from '../../context/MobileSettingContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SHOP_VIEW_STYLE_STORAGE_KEY = 'SHOP_VIEW_STYLE';
const SHOP_VIEW_STYLES = {
  GRID: 'grid',
  LIST: 'list',
};

const ShopScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const sheetRef = useRef(null);
  const shortBySheetRef = useRef(null);
  const debounceRef = useRef(null);

  const { cateoryId, category } = route.params ?? '';
  const { token } = useUserDetail();
  const { setProductDetailActive } = useSettingsDetail();

  const [visible, setVisible] = useState(false);
  const [selectedChip, setSelectedChip] = useState('');
  // console.log('selectedChip', selectedChip);
  const [search, setSearch] = useState('');
  const [productData, setProductData] = useState([]);
  const [sortProperty, setSortProperty] = useState('');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMoreData, setHasMoreData] = useState(true);
  const [totalPages, setTotalPages] = useState(1);

  // Current filter states for pagination
  const [currentParams, setCurrentParams] = useState('');
  const [currentSearch, setCurrentSearch] = useState('');
  const [currentFilterParams, setCurrentFilterParams] = useState({});
  const [selectedSort, setSelectedSort] = useState('name_asc');
  const [viewStyle, setViewStyle] = useState(SHOP_VIEW_STYLES.LIST);
  const [pendingViewStyle, setPendingViewStyle] = useState(
    SHOP_VIEW_STYLES.LIST,
  );
  const [viewStyleModalVisible, setViewStyleModalVisible] = useState(false);

  const isListView = viewStyle === SHOP_VIEW_STYLES.LIST;

  const normalizeSearch = s => (s && s.trim().length ? s.trim() : '');
  const normalizeSort = (s = selectedSort) =>
    typeof s === 'string' && s.trim().length ? s.trim() : '';

  const chipData = [
    {
      key: 'featured',
      label: strings.featured,
      iconImage: Images.featuredImage,
      borderColor: Color.Orange,
    },
    {
      key: 'bestSeller',
      label: strings.bestSeller,
      iconImage: Images.bestSellerImage,
      borderColor: Color.Red,
    },
    {
      key: 'newest',
      label: strings.newest,
      iconImage: Images.newImage,
      borderColor: Color.Cyan,
    },
  ];

  useEffect(() => {
    const loadViewStyle = async () => {
      try {
        const savedViewStyle = await AsyncStorage.getItem(
          SHOP_VIEW_STYLE_STORAGE_KEY,
        );

        if (
          savedViewStyle === SHOP_VIEW_STYLES.GRID ||
          savedViewStyle === SHOP_VIEW_STYLES.LIST
        ) {
          setViewStyle(savedViewStyle);
          setPendingViewStyle(savedViewStyle);
        }
      } catch (error) {
        console.log('Error loading shop view style:', error);
      }
    };

    loadViewStyle();
  }, []);

  const sortOptions = [
    {
      label: 'Name (A to Z)',
      value: 'name_asc',
      icon: 'sort-alphabetical-ascending',
    },
    {
      label: 'Name (Z to A)',
      value: 'name_desc',
      icon: 'sort-alphabetical-descending',
    },
    {
      label: 'Price (Low to High)',
      value: 'price_asc',
      icon: 'sort-ascending',
    },
    {
      label: 'Price (High to Low)',
      value: 'price_desc',
      icon: 'sort-descending',
    },
  ];

  useFocusEffect(
    useCallback(() => {
      if (category) {
        const categoryItem =
          category === 'featured'
            ? 'is_featured'
            : category === 'bestSeller'
            ? 'best_seller'
            : category === 'newest'
            ? 'newest'
            : '';

        setSelectedChip(category);

        resetPaginationAndFetch(categoryItem);
      } else if (cateoryId) {
        getProductData('', '', {}, '', cateoryId, 1, true);
      } else {
        resetPaginationAndFetch('');
      }

      return () => {
        navigation.setParams({ cateoryId: '', category: '' });
        setSelectedChip('');
        setSearch('');
        setSortProperty('');
      };
    }, [
      navigation,
      resetPaginationAndFetch,
      cateoryId,
      getProductData,
      category,
    ]),
  );

  // Reset pagination and fetch first page
  const resetPaginationAndFetch = useCallback(
    async (
      params = '',
      searchTerm = '',
      filterParams = {},
      sort = selectedSort,
      refetch,
    ) => {
      setCurrentPage(1);
      setHasMoreData(true);
      setCurrentParams(params);
      setCurrentSearch(searchTerm);
      setCurrentFilterParams(filterParams);
      const sortBy = normalizeSort(sort);
      await getProductData(
        params,
        searchTerm,
        filterParams,
        sortBy,
        '',
        1,
        true,
        refetch,
      );
    },
    [getProductData],
  );

  // ========================================= Api ======================================== //

  const getProductData = useCallback(
    async (
      params = '',
      searchTerm = '',
      filterParams = {},
      sortby = '',
      categoryId,
      page = 1,
      isReset = false,
      refetch = false,
    ) => {
      if (!isReset && isLoadingMore) return;

      let url = `${Api.products}?page=${page}`;

      if (params) {
        url += `&${params}=1`;
      }

      if (searchTerm) {
        url += `&search=${encodeURIComponent(searchTerm)}`;
      }

      if (categoryId) url += `&category_id=${categoryId}`;

      if (Object.keys(filterParams).length > 0) {
        if (filterParams.priceMin) url += `&price_min=${filterParams.priceMin}`;
        if (filterParams.priceMax) url += `&price_max=${filterParams.priceMax}`;
        if (filterParams.category)
          url += `&category_id=${filterParams.category}`;
        if (filterParams.subCategory)
          url += `&subcategory_id=${filterParams.subCategory}`;
      }

      if (sortby) {
        url += `&sort_by=${sortby}`;
      }

      console.log('API URL:', url);

      try {
        if (page > 1) {
          setIsLoadingMore(true);
        }

        if (!searchTerm && !refetch) {
          setVisible(true);
        }

        const response = await apiGet(url, token);

        if (response && response.status) {
          const newProducts = response.products || [];
          const pagination = response.pagination || {};

          if (isReset || page === 1) {
            setProductData(newProducts);
          } else {
            setProductData(prevData => [...prevData, ...newProducts]);
          }

          setTotalPages(pagination.last_page || 1);
          setHasMoreData(page < (pagination.last_page || 1));
          setCurrentPage(page);
        } else {
          if (isReset || page === 1) {
            setProductData([]);
          }
        }
      } catch (error) {
        console.log('Error in getProductData API:', error);
        if (isReset || page === 1) {
          setProductData([]);
        }
      } finally {
        setVisible(false);
        setIsLoadingMore(false);
      }
    },
    [token, isLoadingMore],
  );

  const loadMoreData = useCallback(() => {
    if (hasMoreData && !isLoadingMore && currentPage < totalPages) {
      const nextPage = currentPage + 1;
      getProductData(
        currentParams,
        currentSearch,
        currentFilterParams,
        normalizeSort(),
        '',
        nextPage,
        false,
      );
    }
  }, [
    hasMoreData,
    isLoadingMore,
    currentPage,
    totalPages,
    currentParams,
    currentSearch,
    currentFilterParams,
    getProductData,
  ]);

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
        console.log('error in add to cart api', error);
      }
    },
    [token],
  );

  const addToWishlist = useCallback(
    async (productId, selectedChip) => {
      const formData = new FormData();
      formData.append('product_id', productId);

      try {
        const response = await apiPost(Api.addToWishlist, token, formData);
        if (response.status) {
          const categoryItem =
            selectedChip === 'featured'
              ? 'is_featured'
              : selectedChip === 'bestSeller'
              ? 'best_seller'
              : selectedChip === 'newest'
              ? 'newest'
              : '';
          const term = normalizeSearch(search);
          const sortBy = normalizeSort();
          resetPaginationAndFetch(
            categoryItem,
            term,
            currentFilterParams,
            sortBy,
            true,
          );
          showMessageonTheScreen(response.message);
        } else {
          showMessageonTheScreen(response.message);
        }
      } catch (error) {
        console.log('error in add to wihlist api', error);
      }
    },
    [token, resetPaginationAndFetch],
  );

  const removeFromWishlist = useCallback(
    async (productId, selectedChip) => {
      const formData = new FormData();
      formData.append('product_id', productId);

      try {
        const response = await apiPost(Api.removeFromWishlist, token, formData);
        if (response?.status) {
          const categoryItem =
            selectedChip === 'featured'
              ? 'is_featured'
              : selectedChip === 'bestSeller'
              ? 'best_seller'
              : selectedChip === 'newest'
              ? 'newest'
              : '';
          const term = normalizeSearch(search);
          const sortBy = normalizeSort();
          resetPaginationAndFetch(
            categoryItem,
            term,
            currentFilterParams,
            sortBy,
            true,
          );
          showMessageonTheScreen(response?.message);
        } else {
          showMessageonTheScreen(response?.message);
        }
      } catch (error) {
        console.log('error in remove from wishlist api', error);
      }
    },
    [token, resetPaginationAndFetch],
  );

  // ========================================= End ======================================== //

  const onOpenBottomsheet = () => {
    sheetRef.current.show();
  };

  const onCloseBottomsheet = () => {
    sheetRef.current.hide();
  };

  const onOpenSortByBottomsheet = () => {
    shortBySheetRef.current.show();
  };

  const onCloseSortByBottomsheet = () => {
    shortBySheetRef.current.hide();
  };

  const openViewStyleModal = () => {
    setPendingViewStyle(viewStyle);
    setViewStyleModalVisible(true);
  };

  const closeViewStyleModal = () => {
    setPendingViewStyle(viewStyle);
    setViewStyleModalVisible(false);
  };

  const changeViewStyle = async () => {
    try {
      setViewStyle(pendingViewStyle);
      await AsyncStorage.setItem(SHOP_VIEW_STYLE_STORAGE_KEY, pendingViewStyle);
    } catch (error) {
      console.log('Error saving shop view style:', error);
    } finally {
      setViewStyleModalVisible(false);
    }
  };

  const messageText = useCallback(() => {
    const message = search
      ? 'No results for your search'
      : Object.entries(currentFilterParams).length > 0
      ? 'No items match your filters'
      : selectedChip
      ? 'This category is empty'
      : 'No products here… yet';
    return message;
  }, [productData]);

  const renderChip = useCallback(
    ({ item }) => {
      const isSelected = selectedChip === item.key;

      // Colors for states
      const bg = isSelected ? Color.theme1 : '#F5F7FA';
      const border = isSelected ? Color.theme1 : '#E5E7EB';
      const labelColor = isSelected ? Color.White : '#111827';
      const iconTint = isSelected ? Color.White : '#374151';

      return (
        <Shadow
          distance={3}
          startColor={isSelected ? Color.theme1 + '50' : 'rgba(0,0,0,0.10)'}
          finalColor={isSelected ? Color.theme1 : 'rgba(0,0,0,0.02)'}
          style={styles.chipShadowWrap}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.label} filter`}
            accessibilityState={{ selected: isSelected }}
            onPress={() => {
              setSelectedChip(item.key);
              const category =
                item.key === 'featured'
                  ? 'is_featured'
                  : item.key === 'bestSeller'
                  ? 'best_seller'
                  : item.key === 'newest'
                  ? 'newest'
                  : '';
              const term = normalizeSearch(search);
              const sortBy = normalizeSort();
              resetPaginationAndFetch(
                category,
                term,
                currentFilterParams,
                sortBy,
              );
            }}
            android_ripple={{ color: 'rgba(0,0,0,0.08)', borderless: false }}
            style={({ pressed }) => [
              styles.chipBase,
              { backgroundColor: bg, borderColor: border },
              pressed && { transform: [{ scale: 0.98 }] },
            ]}
            hitSlop={8}
          >
            <Image
              source={item.iconImage}
              style={[styles.chipIcon, { tintColor: iconTint }]}
              resizeMode="contain"
            />
            <Text
              numberOfLines={1}
              style={[styles.chipLabel, { color: labelColor }]}
            >
              {item.label}
            </Text>
          </Pressable>
        </Shadow>
      );
    },
    [
      selectedChip,
      resetPaginationAndFetch,
      search,
      currentFilterParams,
      normalizeSort,
    ],
  );

  const renderProductItem = ({ item }) => {
    const productCard = (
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
          if (item?.wishlist) {
            removeFromWishlist(item?.id, selectedChip);
          } else {
            addToWishlist(item?.id, selectedChip);
          }
        }}
        onPress={() => {
          setProductDetailActive(true);
          navigation.navigate(screenName.productDetail, {
            productId: item?.id,
            screen: 'ShopScreen',
          });
        }}
        screen={'ShopScreen'}
        isHorizontal={isListView}
        useCompactActions={isListView}
        titleNumberOfLines={isListView ? 2 : undefined}
        containerStyle={
          isListView ? styles.listProductCard : styles.gridProductCard
        }
        imageStyle={isListView ? styles.listProductImage : {}}
        horizontalContentStyle={isListView ? styles.listProductContent : {}}
      />
    );

    if (isListView) {
      return <View style={styles.listProductItem}>{productCard}</View>;
    }

    return productCard;
  };

  const renderFooter = () => {
    if (!isLoadingMore) return null;

    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator
          size={'large'}
          color={Color.theme1}
          animating={isLoadingMore}
        />
      </View>
    );
  };

  const handleSearch = useCallback(
    text => {
      setSearch(text);
      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        const term = normalizeSearch(text);
        const chipParam =
          selectedChip === 'featured'
            ? 'is_featured'
            : selectedChip === 'bestSeller'
            ? 'best_seller'
            : selectedChip === 'newest'
            ? 'newest'
            : '';
        const sortBy = normalizeSort();
        // keep current filter params and reset page 1 with new search
        resetPaginationAndFetch(chipParam, term, currentFilterParams, sortBy);
      }, 500);
    },
    [selectedChip, currentFilterParams, resetPaginationAndFetch, normalizeSort],
  );

  return (
    <View style={styles.container}>
      {/* <Loader
        visible={visible}
        type="spinner"
        color={Color.Black}
        backgroundColor="rgba(0,0,0,0.8)"
      /> */}

      <CustomHeader
        title={strings.shop}
        showMenu={true}
        rightIcons={[
          {
            icon: Images.wishlistIcon,
            onPress: () => navigation.navigate(screenName.wishlist),
          },
          {
            icon: Images.filterIcon,
            onPress: () => onOpenBottomsheet(),
          },
        ]}
        headerTitleStyle={styles.headerTitle}
      />

      <View style={styles.inputAndDropdown}>
        <View style={styles.searchInputView}>
          <CustomInputField
            placeholder={strings.search}
            placeholderTextColor={Color.Grey}
            value={search}
            onChangeText={handleSearch}
            variant="outlined"
            inputContainerStyle={styles.searchInput}
          />
          <TouchableOpacity
            onPress={() => navigation.navigate(screenName.scanner)}
          >
            <Image
              source={require('../../assets/images/scanner.png')}
              style={styles.scannerImage}
            />
          </TouchableOpacity>
        </View>

        <CustomButton
          title={'sort by'}
          buttonWidth={'23%'}
          buttonHeight={height(45)}
          buttonColor={'#9F9F9F1A'}
          fontSize={font(14)}
          fontFamily={Font.semiBold}
          fontColor={Color.Black}
          borderRadius={radius(5)}
          paddingVertical={0}
          alignSelf={'center'}
          onPress={() => {
            onOpenSortByBottomsheet();
          }}
          iconLeft={true}
          IconComponent={FontAwesome5}
          iconName={'sort'}
          iconSize={scale(20)}
          iconColor={Color.Black}
        />
      </View>

      <View style={styles.chipView}>
        <View style={styles.chipListWrap}>
          <FlatList
            data={chipData}
            horizontal
            keyExtractor={it => it.key}
            renderItem={renderChip}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsContent}
            getItemLayout={(_, index) => ({
              length: scale(44), // approx height; keeps scroll perf stable
              offset: scale(120) * index, // approximate width step for perf
              index,
            })}
            initialNumToRender={6}
            windowSize={5}
            maxToRenderPerBatch={6}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Change view style"
          onPress={openViewStyleModal}
          style={({ pressed }) => [
            styles.viewStyleButton,
            pressed && { opacity: 0.75 },
          ]}
          hitSlop={8}
        >
          <MaterialCommunityIcons
            name={isListView ? 'view-list' : 'view-grid'}
            size={scale(21)}
            color={Color.Black}
          />
          {/* <Text style={styles.viewStyleButtonText}>View Style</Text> */}
        </Pressable>
      </View>

      {/* <View style={styles.chipView}>
        <FlatList
          data={chipData}
          renderItem={renderChip}
          keyExtractor={(item, index) => index.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{
            paddingVertical: verticalScale(10),
            // paddingLeft: scale(5),
          }}
        />
      </View> */}

      {visible ? (
        <ProductCardSkeleton
          layout={isListView ? 'horizontal' : 'vertical'}
          numColumns={isListView ? 1 : 2}
          count={isListView ? 5 : 6}
          contentPadding={isListView ? padding(14) : padding(14)}
          screenProps={isListView ? 'ShopScreen' : undefined}
        />
      ) : (
        <View style={styles.productListContainer}>
          {productData?.length > 0 ? (
            <FlatList
              key={viewStyle}
              data={productData}
              renderItem={renderProductItem}
              keyExtractor={(item, index) => `${item.id}_${index}`}
              numColumns={isListView ? 1 : 2}
              columnWrapperStyle={
                isListView ? undefined : styles.productGridRow
              }
              contentContainerStyle={
                isListView ? styles.listContent : styles.gridContent
              }
              showsVerticalScrollIndicator={false}
              onEndReached={loadMoreData}
              onEndReachedThreshold={0.5}
              ListFooterComponent={renderFooter}
              removeClippedSubviews={true}
              maxToRenderPerBatch={10}
              windowSize={10}
              initialNumToRender={6}
              getItemLayout={(data, index) => ({
                length: isListView ? height(162) : height(250),
                offset: isListView
                  ? height(162) * index
                  : height(250) * Math.floor(index / 2),
                index,
              })}
            />
          ) : (
            <NoDataFound visible={visible} message={messageText()} />
          )}
        </View>
      )}

      <CustomeBottomsheet
        ref={sheetRef}
        gestureEnabled={false}
        backgroundColor="#FFFFFF"
        indicatorColor="#E0E0E0"
        indicatorWidth={60}
        onClose={onCloseBottomsheet}
        containerStyle={styles.bottomSheetContainer}
      >
        <FilterBottomsheet
          token={token}
          closeBottomsheet={onCloseBottomsheet}
          cateoryId={cateoryId}
          onFilterApply={filterParams => {
            const chipParam =
              selectedChip === 'featured'
                ? 'is_featured'
                : selectedChip === 'bestSeller'
                ? 'best_seller'
                : selectedChip === 'newest'
                ? 'newest'
                : '';
            const term = normalizeSearch(search);
            const sortBy = normalizeSort();
            resetPaginationAndFetch(chipParam, term, filterParams, sortBy);
            onCloseBottomsheet();
          }}
        />
      </CustomeBottomsheet>

      <CustomeBottomsheet
        ref={shortBySheetRef}
        gestureEnabled={true}
        backgroundColor="#FFFFFF"
        indicatorColor="#E5E7EB"
        indicatorWidth={64}
        onClose={onCloseBottomsheet}
        containerStyle={[
          styles.sortByBottomSheetContainer,
          { paddingBottom: padding(8) },
        ]}
      >
        <View style={styles.sheetRoot}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.dragIndicator} />
            <View style={styles.headerRow}>
              <Text style={styles.sheetTitle}>Sort by</Text>
              <Pressable
                onPress={onCloseSortByBottomsheet}
                hitSlop={10}
                android_ripple={{ color: '#00000012', borderless: true }}
                style={styles.closeBtn}
              >
                <Entypo name="cross" size={scale(22)} color={Color.Black} />
              </Pressable>
            </View>
          </View>

          {/* Options */}
          <View style={styles.listWrap}>
            {sortOptions.map((item, idx) => {
              const active = selectedSort === item.value;
              return (
                <Pressable
                  key={item.value}
                  onPress={() => {
                    const chipParam =
                      selectedChip === 'featured'
                        ? 'is_featured'
                        : selectedChip === 'bestSeller'
                        ? 'best_seller'
                        : selectedChip === 'newest'
                        ? 'newest'
                        : '';
                    const term = normalizeSearch(search);
                    setSelectedSort(item.value);
                    getProductData(chipParam, term, {}, item.value);
                    onCloseSortByBottomsheet();
                  }}
                  android_ripple={{ color: '#00000010' }}
                  style={({ pressed }) => [
                    styles.row,
                    pressed && { opacity: 0.95 },
                  ]}
                >
                  <View style={styles.rowLeft}>
                    {item.icon ? (
                      <MaterialCommunityIcons
                        name={item.icon}
                        size={scale(18)}
                        color={active ? Color.theme1 : '#6B7280'}
                        style={{ marginRight: margin(8) }}
                      />
                    ) : null}
                    <Text
                      style={[styles.rowText, active && styles.rowTextActive]}
                    >
                      {item.label}
                    </Text>
                  </View>

                  {/* Radio indicator */}
                  <View style={[styles.radio, active && styles.radioActive]}>
                    {active ? <View style={styles.radioDot} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Footer (optional “Clear” action) */}
          <Pressable
            onPress={() => {
              const chipParam =
                selectedChip === 'featured'
                  ? 'is_featured'
                  : selectedChip === 'bestSeller'
                  ? 'best_seller'
                  : selectedChip === 'newest'
                  ? 'newest'
                  : '';
              setSelectedSort('');
              const term = normalizeSearch(search);
              getProductData(chipParam, term, currentFilterParams, '');
              onCloseSortByBottomsheet();
            }}
            android_ripple={{ color: '#00000010' }}
            style={styles.clearBtn}
          >
            <Text style={styles.clearText}>Reset to default</Text>
          </Pressable>
        </View>
      </CustomeBottomsheet>

      <Modal
        visible={viewStyleModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeViewStyleModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.viewStyleModal}>
            <Text style={styles.viewStyleTitle}>View Style</Text>

            <View style={styles.viewStyleOptions}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{
                  selected: pendingViewStyle === SHOP_VIEW_STYLES.GRID,
                }}
                onPress={() => setPendingViewStyle(SHOP_VIEW_STYLES.GRID)}
                style={[
                  styles.viewStyleOption,
                  pendingViewStyle === SHOP_VIEW_STYLES.GRID &&
                    styles.viewStyleOptionActive,
                ]}
              >
                <View style={styles.gridPreview}>
                  <View style={styles.gridPreviewItem}>
                    <Text style={styles.previewNumber}>1</Text>
                  </View>
                  <View style={styles.gridPreviewItem}>
                    <Text style={styles.previewNumber}>2</Text>
                  </View>
                </View>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityState={{
                  selected: pendingViewStyle === SHOP_VIEW_STYLES.LIST,
                }}
                onPress={() => setPendingViewStyle(SHOP_VIEW_STYLES.LIST)}
                style={[
                  styles.viewStyleOption,
                  pendingViewStyle === SHOP_VIEW_STYLES.LIST &&
                    styles.viewStyleOptionActive,
                ]}
              >
                <View style={styles.listPreview}>
                  <Text style={styles.previewNumber}>1</Text>
                </View>
              </Pressable>
            </View>

            <View style={styles.viewStyleActions}>
              <Pressable
                onPress={closeViewStyleModal}
                style={[styles.viewStyleActionButton, styles.cancelButton]}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>

              <Pressable
                onPress={changeViewStyle}
                style={[styles.viewStyleActionButton, styles.changeButton]}
              >
                <Text style={styles.changeButtonText}>Change</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* <CustomeBottomsheet
        ref={shortBySheetRef}
        gestureEnabled={false}
        backgroundColor="#FFFFFF"
        indicatorColor="#E0E0E0"
        indicatorWidth={60}
        onClose={onCloseBottomsheet}
        containerStyle={styles.sortByBottomSheetContainer}
      >
        {sortOptions?.map(item => {
          return (
            <Pressable
              onPress={() => {
                getProductData('', '', {}, item?.value);
                onCloseSortByBottomsheet();
              }}
            >
              <Text style={styles.sortByText}>{item.label}</Text>
            </Pressable>
          );
        })}
      </CustomeBottomsheet> */}
    </View>
  );
};

export default ShopScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Color.White },
  headerTitle: { marginLeft: margin(50) },
  inputAndDropdown: { flexDirection: 'row', alignItems: 'center', zIndex: 1 },
  searchInputView: {
    flexDirection: 'row',
    // alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#9F9F9F1A',
    width: width(250),
    height: height(45),
    marginLeft: margin(15),
    marginRight: margin(8),
    borderRadius: radius(5),
  },
  searchInput: {
    borderWidth: 0,
    width: width(220),
    height: height(45),
  },
  scannerImage: {
    width: scale(23),
    height: scale(23),
    alignContent: 'center',
    marginVertical: scale(9.5),
    marginRight: scale(8),
  },
  title: {
    fontSize: font(20),
    color: Color.Black,
    fontFamily: Font.bold,
    paddingHorizontal: padding(15),
    paddingTop: padding(20),
  },
  bottomSheetContainer: {
    height: '85%',
    borderTopLeftRadius: radius(20),
    borderTopRightRadius: radius(20),
  },
  chipView: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: margin(6),
    // backgroundColor: 'red',
  },
  chipListWrap: {
    flex: 1,
  },

  chipsContent: {
    flexGrow: 1, // make container fill width
    justifyContent: 'space-between',
    // paddingHorizontal: scale(12),
    paddingLeft: scale(10),
    marginRight: scale(5),
    paddingVertical: verticalScale(6),
    marginLeft: scale(10),
    // marginHorizontal: scale(10),
  },

  chipShadowWrap: {
    // marginRight: scale(10),
    borderRadius: scale(17),
  },

  chipBase: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(8),
    height: height(36),
    borderRadius: height(18), // full pill
    borderWidth: StyleSheet.hairlineWidth,
    // No elevation here; Shadow component handles selected state
    // keep it light and crisp
  },

  chipIcon: {
    width: width(16),
    height: height(16),
    marginRight: scale(8),
  },

  chipLabel: {
    fontSize: font(14),
    fontFamily: Font.semiBold,
  },
  viewStyleButton: {
    height: height(36),
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: height(18),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E7EB',
    backgroundColor: '#F5F7FA',
    paddingHorizontal: padding(10),
    marginRight: margin(12),
  },
  viewStyleButtonText: {
    marginLeft: margin(6),
    fontSize: font(13),
    fontFamily: Font.semiBold,
    color: Color.Black,
  },
  // chipView: {
  //   flexDirection: 'row',
  //   alignItems: 'center',
  //   marginHorizontal: margin(15),
  // },
  // chip: {
  //   borderWidth: scale(0.7),
  //   borderRadius: radius(15),
  //   flexDirection: 'row',
  //   alignItems: 'center',
  //   paddingHorizontal: padding(11),
  //   backgroundColor: Color.Red,
  //   paddingRight: scale(10),
  //   marginLeft: scale(10),
  // },
  // iconImage: { width: width(15), height: height(15), marginRight: margin(8) },
  // chipText: {
  //   fontSize: font(16),
  //   color: Color.Black,
  //   fontFamily: Font.semiBold,
  //   paddingVertical: padding(6),
  // },
  productListContainer: {
    flex: 1,
    // marginTop: verticalScale(10),
  },
  gridContent: {
    paddingHorizontal: padding(14),
    paddingTop: padding(8),
    paddingBottom: padding(12),
  },
  gridProductCard: {
    width: width(168.5),
    marginBottom: verticalScale(12),
  },
  listContent: {
    paddingHorizontal: padding(14),
    paddingTop: padding(8),
    paddingBottom: padding(12),
  },
  listProductItem: {
    width: '100%',
    marginBottom: verticalScale(12),
  },
  listProductCard: {
    width: '100%',
    minHeight: height(150),
    marginTop: 0,
  },
  listProductImage: {
    width: width(115),
    height: width(115),
    alignSelf: 'flex-start',
  },
  listProductContent: {
    justifyContent: 'flex-start',
  },
  footerLoader: {
    paddingVertical: padding(20),
    alignItems: 'center',
  },
  productGridRow: {
    justifyContent: 'space-between',
  },
  sortByBottomSheetContainer: {
    paddingTop: padding(10),
    paddingBottom: padding(-5),
  },
  sortByText: {
    fontSize: font(17),
    color: Color.Black,
    fontFamily: Font.semiBold,
    padding: padding(10),
  },
  sheetRoot: {
    paddingHorizontal: padding(12),
    paddingBottom: padding(8),
  },
  header: {
    paddingTop: padding(6),
    paddingBottom: padding(6),
  },
  dragIndicator: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E7EB',
    marginBottom: margin(8),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontSize: font(18),
    fontFamily: Font.bold,
    color: Color.Black,
  },
  closeBtn: {
    padding: padding(6),
    borderRadius: radius(8),
  },

  listWrap: {
    marginTop: margin(6),
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#EEF2F6',
    overflow: 'hidden',
    borderRadius: radius(12),
  },
  row: {
    paddingVertical: padding(12),
    paddingHorizontal: padding(10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {},
      android: {},
    }),
    // subtle bottom divider using shadow-free line
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F1F5F9',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowText: {
    fontSize: font(16),
    color: '#111827',
    fontFamily: Font.semiBold,
  },
  rowTextActive: {
    color: Color.theme1,
  },

  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  radioActive: {
    borderColor: Color.theme1,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Color.theme1,
  },

  clearBtn: {
    alignSelf: 'center',
    paddingVertical: padding(12),
    paddingHorizontal: padding(12),
  },
  clearText: {
    fontSize: font(14),
    color: '#64748B',
    fontFamily: Font.medium,
    textDecorationLine: 'underline',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: padding(20),
  },
  viewStyleModal: {
    width: '100%',
    maxWidth: 360,
    borderRadius: radius(8),
    backgroundColor: Color.White,
    paddingHorizontal: padding(22),
    paddingTop: padding(22),
    paddingBottom: padding(18),
  },
  viewStyleTitle: {
    fontSize: font(20),
    fontFamily: Font.bold,
    color: Color.Black,
  },
  viewStyleOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: margin(20),
  },
  viewStyleOption: {
    width: '45%',
    height: height(72),
    borderWidth: scale(3),
    borderColor: '#D8D8D8',
    borderRadius: radius(6),
    padding: padding(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewStyleOptionActive: {
    borderColor: Color.Black,
  },
  gridPreview: {
    flexDirection: 'row',
    width: '100%',
    height: '100%',
    justifyContent: 'space-between',
  },
  gridPreviewItem: {
    width: '47%',
    height: '100%',
    borderRadius: radius(5),
    borderWidth: scale(1.5),
    borderColor: Color.Black,
    backgroundColor: '#B4B4B4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listPreview: {
    width: '100%',
    height: '100%',
    borderRadius: radius(5),
    backgroundColor: '#B4B4B4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewNumber: {
    fontSize: font(18),
    fontFamily: Font.regular,
    color: Color.Black,
  },
  viewStyleActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: margin(28),
  },
  viewStyleActionButton: {
    width: '45%',
    height: height(56),
    borderRadius: radius(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#9B9B9B',
  },
  changeButton: {
    backgroundColor: '#1E1E21',
  },
  cancelButtonText: {
    fontSize: font(20),
    fontFamily: Font.bold,
    color: Color.White,
  },
  changeButtonText: {
    fontSize: font(20),
    fontFamily: Font.bold,
    color: Color.White,
  },
});
