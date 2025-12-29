import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import CustomHeader from '../../custome/CustomeHeader';
import { strings } from '../../language/strings';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { apiGet } from '../../api/ApiService';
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
import NoDataFound from '../../component/NoDataFound';
import moment from 'moment';
import CustomInputField from '../../custome/CustomeInputField';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import CustomeBottomsheet from '../../custome/CustomeBottomsheet';
import { screenName } from '../../component/NavigationKey';
import ProductCardSkeleton from '../../skeleton/product/ProductCardSkeleton';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useSettingsDetail } from '../../context/MobileSettingContext';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const FilterChip = ({ label, value, icon, active = false, onPress }) => {
  return (
    <Pressable onPress={onPress} style={{ flex: 1 }}>
      <View
        style={[
          styles.chipInner,
          active ? styles.chipInnerActive : styles.chipInnerInactive,
        ]}
      >
        <MaterialIcons
          name={icon}
          size={scale(18)}
          color={active ? Color.White : Color.Black}
          style={{ marginRight: scale(8) }}
        />
        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={1}
            style={[
              styles.chipLabel,
              { color: active ? Color.White : Color.Black },
            ]}
          >
            {value || label}
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

const OrderScreen = () => {
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const sheetRef = useRef();

  const [visible, setVisible] = useState(false);
  const [orderData, setOrderData] = useState([]);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [orderStatus, setOrderStatus] = useState('');

  // Date filter states
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [activeDateType, setActiveDateType] = useState(null); // 'from' or 'to'

  const { token } = useUserDetail();
  const { setOrderDetailActive } = useSettingsDetail();

  const statusArray = [
    'PENDING',
    'CONFIRMED',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
  ];

  const prettyStatus = s => {
    switch (s) {
      case 'PENDING':
        return 'Pending';
      case 'CONFIRMED':
        return 'Confirmed';
      case 'SHIPPED':
        return 'Shipped';
      case 'DELIVERED':
        return 'Delivered';
      case 'CANCELLED':
        return 'Cancelled';
      default:
        return s;
    }
  };

  const statusIcon = s => {
    switch (s) {
      case 'PENDING':
        return 'clock-outline';
      case 'CONFIRMED':
        return 'check-decagram-outline';
      case 'SHIPPED':
        return 'truck-fast-outline';
      case 'DELIVERED':
        return 'checkbox-marked-circle-outline';
      case 'CANCELLED':
        return 'close-octagon-outline';
      default:
        return 'checkbox-blank-circle-outline';
    }
  };

  // colors for each status (subtle background + vivid foreground + dot)
  const statusTone = s => {
    const theme = {
      primary: Color.theme1 || '#0EA5E9',
      gray: '#94A3B8',
      green: '#16A34A',
      amber: '#D97706',
      violet: '#7C3AED',
      red: '#DC2626',
    };
    switch (s) {
      case 'PENDING':
        return { bg: '#FEF3C7', fg: theme.amber, dot: '#F59E0B' };
      case 'CONFIRMED':
        return { bg: '#E9FDF1', fg: theme.green, dot: '#22C55E' };
      case 'SHIPPED':
        return { bg: '#EEF2FF', fg: theme.violet, dot: '#8B5CF6' };
      case 'DELIVERED':
        return { bg: '#E0F2FE', fg: theme.primary, dot: '#38BDF8' };
      case 'CANCELLED':
        return { bg: '#FEE2E2', fg: theme.red, dot: '#F87171' };
      default:
        return { bg: '#F1F5F9', fg: theme.gray, dot: '#CBD5E1' };
    }
  };

  // useEffect(() => {
  //   resetAndFetchData();
  //   clearDateFilters();
  //   setSearch('');
  // }, [isFocused, resetAndFetchData]);

  useLayoutEffect(() => {
    resetAndFetchData();
    clearDateFilters();
    setSearch('');
  }, [isFocused, resetAndFetchData]);

  const resetAndFetchData = useCallback(() => {
    setCurrentPage(1);
    setOrderData([]);
    getOrderData(1, false, false);
  }, [getOrderData]);

  useEffect(() => {
    if (search) {
      getOrderData(1, false, true, fromDate, toDate, search, orderStatus);
    }
  }, [search, getOrderData, fromDate, toDate, orderStatus]);

  // ============================================= Api ============================================ //

  const getOrderData = useCallback(
    async (
      page = 1,
      loadMore = false,
      refetch = false,
      from,
      to,
      searchText,
      status,
    ) => {
      try {
        if (!loadMore && !refetch) {
          setVisible(true);
        }
        if (loadMore) {
          setIsLoadingMore(true);
        }
        let apiUrl = `${Api.orders}?search=${searchText || ''}&page=${page}`;

        if (from) {
          apiUrl += `&from=${moment(from).format('YYYY-MM-DD')}`;
        }
        if (to) {
          apiUrl += `&to=${moment(to).format('YYYY-MM-DD')}`;
        }
        if (status) {
          apiUrl += `&status=${status}`;
        }

        const response = await apiGet(apiUrl, token);

        if (response.status) {
          if (loadMore) {
            setOrderData(prevData => [...prevData, ...response.orders]);
          } else {
            setOrderData(response.orders);
          }

          setTotalPages(response.total_pages || 1);
          setCurrentPage(page);
        }
      } catch (error) {
        console.log('Error get order data api:', error);
      } finally {
        setVisible(false);
        setIsLoadingMore(false);
        setRefreshing(false);
      }
    },
    [token],
  );

  // ============================================= End ============================================ //

  const loadMoreData = () => {
    if (currentPage < totalPages && !isLoadingMore) {
      const nextPage = currentPage + 1;
      getOrderData(nextPage, true);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    resetAndFetchData();
  };

  const clearDateFilters = () => {
    setFromDate(null);
    setToDate(null);
  };

  const getStatusColor = status => {
    switch (status?.toLowerCase()) {
      case 'PENDING':
        return Color.Orange || '#FFA500';
      case 'CONFIRMED':
        return Color.Blue || '#007BFF';
      case 'SHIPPED':
        return Color.Purple || '#8A2BE2';
      case 'DELIVERED':
        return Color.Green || '#28a745';
      case 'CANCELLED':
        return Color.Red || '#dc3545';
      default:
        return Color.Gray || '#6c757d';
    }
  };

  const renderOrdertItem = ({ item }) => {
    return (
      <View style={styles.renderContainer}>
        <ProductCard
          orderNumber={item?.order_number}
          image={item?.product_preview?.image}
          title={item?.product_preview?.name}
          price={item?.total_amount}
          priceOnly={true}
          orderDate={moment(item?.created_at).format('DD-MM-YYYY HH:mm:ss')}
          orderStatus={item?.status}
          statusColor={getStatusColor(item?.status)}
          isHorizontal={true}
          horizontalContentStyle={styles.productCardContent}
          // optional, if you expose a preview variant from backend:
          varient={item?.variant || null}
          onPress={() => {
            setOrderDetailActive(true);
            navigation.navigate(screenName.orderDetail, {
              orderNumber: item?.order_number,
              orderId: item?.id,
            });
          }}
        />
      </View>
    );
  };

  // const renderOrdertItem = ({ item }) => {
  //   return (
  //     <View style={styles.renderContainer}>
  //       <ProductCard
  //         orderNumber={item?.order_number}
  //         image={item?.product_preview?.image}
  //         title={item?.product_preview?.name}
  //         price={item?.total_amount}
  //         priceOnly={true}
  //         orderDate={moment(item?.created_at).format('DD-MM-YYYY HH:mm:ss')}
  //         orderStatus={item?.status}
  //         statusColor={getStatusColor(item?.status)}
  //         isHorizontal={true}
  //         horizontalContentStyle={styles.productCardContent}
  //         onPress={() => {
  //           setOrderDetailActive(true);
  //           navigation.navigate(screenName.orderDetail, {
  //             orderNumber: item?.order_number,
  //             orderId: item?.id,
  //           });
  //         }}
  //       />
  //     </View>
  //   );
  // };

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <Loader
          visible={true}
          type="spinner"
          color={Color.Black}
          backgroundColor="transparent"
        />
      </View>
    );
  };

  const openBottomSheet = () => {
    sheetRef.current.show();
  };

  const onCloseBottomsheet = () => {
    sheetRef.current.hide();
  };

  return (
    <View style={styles.container}>
      {/* <Loader
        visible={visible}
        type="spinner"
        color={Color.Black}
        backgroundColor="rgba(0,0,0,0.8)"
      /> */}

      <CustomHeader title={strings.myOrder} showMenu={true} rightIcons={[{}]} />

      <CustomInputField
        placeholder={strings.search}
        value={search}
        onChangeText={setSearch}
        variant="outlined"
        inputContainerStyle={styles.searchInput}
      />

      <Text style={styles.title}>{strings.filter}</Text>
      <View style={styles.filtersRow}>
        <FilterChip
          label={strings.fromDate}
          value={fromDate ? moment(fromDate).format('DD-MM-YYYY') : ''}
          icon="event"
          active={!!fromDate}
          onPress={() => {
            setActiveDateType('from');
            setDatePickerVisibility(true);
          }}
        />

        <View style={{ width: scale(10) }} />

        <FilterChip
          label={strings.toDate}
          value={toDate ? moment(toDate).format('DD-MM-YYYY') : ''}
          icon="date-range"
          active={!!toDate}
          onPress={() => {
            setActiveDateType('to');
            setDatePickerVisibility(true);
          }}
        />

        <View style={{ width: scale(10) }} />

        <FilterChip
          label={strings.status}
          value={orderStatus}
          icon="tune"
          // active={!!orderStatus}
          onPress={openBottomSheet}
        />
      </View>

      {/* optional: subtle "Clear" link if any filter is active */}
      {fromDate || toDate || orderStatus ? (
        <Pressable
          onPress={() => {
            setFromDate(null);
            setToDate(null);
            setOrderStatus('');
            getOrderData(1, false, true, null, null, search, '');
          }}
          style={styles.clearRow}
        >
          <MaterialIcons name="close" size={scale(16)} color={Color.Red} />
          <Text style={[styles.clearText, { color: Color.Red }]}>
            {strings.clearFilters || 'Clear filters'}
          </Text>
        </Pressable>
      ) : null}

      {visible ? (
        <ProductCardSkeleton
          layout={'horizontal'}
          screenProps={'OrderScreen'}
        />
      ) : (
        <View style={styles.productListContainer}>
          {orderData?.length > 0 ? (
            <FlatList
              data={orderData}
              renderItem={renderOrdertItem}
              keyExtractor={(item, index) => `${item.id}_${index}`}
              numColumns={1}
              showsVerticalScrollIndicator={false}
              style={styles.FlatList}
              onEndReached={loadMoreData}
              onEndReachedThreshold={0.1}
              ListFooterComponent={renderFooter}
              refreshing={refreshing}
              onRefresh={onRefresh}
            />
          ) : (
            <NoDataFound
              visible={visible}
              message={'When you place an order, it’ll show up here.'}
            />
          )}
        </View>
      )}

      {/* Modal DateTime Picker */}
      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="date"
        onConfirm={date => {
          if (activeDateType === 'from') {
            setFromDate(date);
            getOrderData(1, false, true, date, toDate, search, orderStatus);
          } else if (activeDateType === 'to') {
            setToDate(date);
            getOrderData(1, false, true, fromDate, date, search, orderStatus);
          }
          setDatePickerVisibility(false);
        }}
        onCancel={() => setDatePickerVisibility(false)}
        date={
          activeDateType === 'from'
            ? fromDate || new Date()
            : toDate || new Date()
        }
      />

      <CustomeBottomsheet
        ref={sheetRef}
        gestureEnabled={true}
        backgroundColor="#FFFFFF"
        indicatorColor="#E5E7EB"
        indicatorWidth={64}
        onClose={onCloseBottomsheet}
        containerStyle={[
          styles.bottomSheetContainerModern,
          { paddingBottom: padding(8) },
        ]}
      >
        <View style={styles.sheetRoot}>
          {/* Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.dragIndicator} />
            <View style={styles.headerRow}>
              <Text style={styles.sheetTitle}>Filter by status</Text>
              <Pressable
                onPress={onCloseBottomsheet}
                hitSlop={10}
                android_ripple={{ color: '#00000012', borderless: true }}
                style={styles.closeBtn}
              >
                <MaterialCommunityIcons
                  name="close"
                  size={scale(22)}
                  color={Color.Red}
                />
              </Pressable>
            </View>
            <Text style={styles.sheetSubtitle}>
              Choose an order status to refine your list
            </Text>
          </View>

          {/* Status list */}
          <View style={styles.listContainer}>
            {statusArray.map((item, idx) => {
              const active = item === orderStatus; // <-- assumes you keep selected status in state
              const icn = statusIcon(item);
              const tone = statusTone(item); // {bg, fg, dot}
              return (
                <Pressable
                  key={item}
                  onPress={() => {
                    setOrderStatus(item);
                    getOrderData(
                      1,
                      false,
                      true,
                      fromDate,
                      toDate,
                      search,
                      item,
                    );
                    onCloseBottomsheet();
                  }}
                  android_ripple={{ color: '#00000010' }}
                  style={({ pressed }) => [
                    styles.rowCard,
                    {
                      borderColor: active ? tone.fg : '#EEF2F6',
                      backgroundColor: '#FFFFFF',
                    },
                    pressed && { opacity: 0.96 },
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  {/* Left icon bubble */}
                  <View
                    style={[
                      styles.leftIconBubble,
                      { backgroundColor: tone.bg },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={icn}
                      size={scale(18)}
                      color={tone.fg}
                    />
                  </View>

                  {/* Label */}
                  <View style={styles.rowTextWrap}>
                    <Text
                      style={[styles.rowTitle, active && { color: tone.fg }]}
                    >
                      {prettyStatus(item)}
                    </Text>
                    <View style={styles.badgeRow}>
                      <View
                        style={[styles.dot, { backgroundColor: tone.dot }]}
                      />
                      <Text style={styles.badgeText}>{item}</Text>
                    </View>
                  </View>

                  {/* Right radio */}
                  <View
                    style={[styles.radio, active && { borderColor: tone.fg }]}
                  >
                    {active ? (
                      <View
                        style={[styles.radioDot, { backgroundColor: tone.fg }]}
                      />
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Footer actions (optional) */}
          <View style={styles.footerActions}>
            <Pressable
              onPress={() => {
                setOrderStatus(null);
                getOrderData(1, false, true, fromDate, toDate, search, '');
                onCloseBottomsheet();
              }}
              android_ripple={{ color: '#00000010' }}
              style={styles.clearBtn}
            >
              <MaterialCommunityIcons
                name="refresh"
                size={scale(18)}
                color={Color.White}
              />
              <Text style={[styles.clearText, { color: Color.White }]}>
                Reset
              </Text>
            </Pressable>
          </View>
        </View>
      </CustomeBottomsheet>
    </View>
  );
};

export default OrderScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Color.White },
  heading: {
    fontSize: font(20),
    color: Color.Black,
    fontFamily: Font.bold,
    padding: padding(15),
    paddingTop: padding(5),
  },
  title: {
    fontSize: font(17),
    color: Color.Black,
    fontFamily: Font.bold,
    paddingHorizontal: padding(15),
  },
  FlatList: { flex: 1 },
  productCardContent: { justifyContent: 'flex-start' },
  productListContainer: {
    flex: 1,
  },
  renderContainer: {
    marginTop: verticalScale(5),
    marginBottom: verticalScale(5),
    marginHorizontal: scale(10),
  },
  searchInput: {
    backgroundColor: Color.WhiteDefault,
    marginHorizontal: margin(15),
    marginVertical: margin(5),
    borderWidth: 0,
  },
  dateFilterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: margin(15),
    marginBottom: margin(15),
    marginTop: margin(-13),
  },

  footerLoader: {
    paddingVertical: padding(20),
    alignItems: 'center',
  },
  // bottomSheetContainer: { paddingTop: padding(10), paddingBottom: padding(-5) },
  // statusText: {
  //   fontSize: font(17),
  //   color: Color.Black,
  //   fontFamily: Font.semiBold,
  //   padding: padding(10),
  // },

  bottomSheetContainerModern: {
    borderTopLeftRadius: radius(20),
    borderTopRightRadius: radius(20),
  },

  sheetRoot: {
    paddingHorizontal: padding(14),
    paddingBottom: padding(8),
  },

  sheetHeader: {
    paddingTop: padding(6),
    paddingBottom: padding(10),
  },

  dragIndicator: {
    alignSelf: 'center',
    width: 44,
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

  sheetSubtitle: {
    marginTop: margin(4),
    fontSize: font(12),
    color: '#6B7280',
    fontFamily: Font.medium || Font.semiBold,
  },

  closeBtn: {
    padding: padding(6),
    borderRadius: radius(8),
  },

  listContainer: {
    marginTop: margin(8),
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#EEF2F6',
    borderRadius: radius(12),
    overflow: 'hidden',
  },

  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: padding(12),
    paddingVertical: padding(12),
    marginBottom: verticalScale(5),
    // borderBottomWidth: StyleSheet.hairlineWidth,
    // borderBottomColor: '#F1F5F9',
    borderWidth: 1,
    marginHorizontal: padding(5),
    marginTop: margin(10),
    marginBottom: verticalScale(5),
    borderRadius: radius(12),
    // soft shadow iOS / elevation Android
    // shadowColor: '#000',
    // shadowOpacity: 0.06,
    // shadowOffset: { width: 0, height: 6 },
    // shadowRadius: 10,
    // elevation: 2,
  },

  leftIconBubble: {
    width: scale(34),
    height: scale(34),
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: margin(10),
  },

  rowTextWrap: {
    flex: 1,
  },

  rowTitle: {
    fontSize: font(15),
    color: Color.Black,
    fontFamily: Font.semiBold,
  },

  badgeRow: {
    marginTop: margin(2),
    flexDirection: 'row',
    alignItems: 'center',
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },

  badgeText: {
    fontSize: font(12),
    color: '#6B7280',
    fontFamily: Font.medium || Font.semiBold,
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
    marginLeft: margin(10),
  },

  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },

  footerActions: {
    paddingHorizontal: padding(4),
    paddingTop: padding(8),
    alignItems: 'center',
  },

  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: padding(10),
    paddingHorizontal: padding(12),
    borderRadius: radius(10),
    backgroundColor: Color.Red,
  },

  clearText: {
    fontSize: font(13),
    color: Color.White,
    fontFamily: Font.semiBold,
  },

  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: margin(15),
    marginBottom: margin(12),
    marginTop: margin(2),
  },

  // gradient wrapper (border or fill)
  chipBorder: {
    borderRadius: radius(10),
    borderColor: Color.Black,
    margin: scale(5),
  },

  // inner container
  chipInner: {
    height: height(40),
    borderRadius: radius(10),
    paddingHorizontal: scale(12),
    flexDirection: 'row',
    alignItems: 'center',
    // subtle shadow
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  chipInnerInactive: {
    backgroundColor: Color.White, // white fill with gradient border
  },
  chipInnerActive: {
    backgroundColor: 'transparent', // gradient fill (from wrapper)
  },

  chipLabel: {
    fontFamily: Font.semiBold,
    fontSize: font(14),
  },

  clearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginRight: margin(15),
    marginBottom: margin(10),
    opacity: 0.8,
  },
  clearText: {
    marginLeft: scale(4),
    fontFamily: Font.semiBold,
    fontSize: font(13),
    color: Color.Black,
  },
});
