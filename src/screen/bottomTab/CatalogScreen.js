import React, { useCallback, useLayoutEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import CustomHeader from '../../custome/CustomeHeader';
import { strings } from '../../language/strings';
import { scale } from '../../component/Responsive';
import { apiGet } from '../../api/ApiService';
import Api from '../../api/EndPoint';
import { useUserDetail } from '../../context/UserContext';
import Color from '../../component/Color';
import Font from '../../component/Font';
import { screenName } from '../../component/NavigationKey';

const CatalogScreen = ({ navigation }) => {
  const [catalogData, setCatalogData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { token } = useUserDetail();

  const getCatalog = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiGet(Api.catalog, token);
      if (response?.status) {
        setCatalogData(response?.catelog || []);
      } else {
        setCatalogData([]);
      }
    } catch (error) {
      console.log('error in get catalog api', error);
      setCatalogData([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useLayoutEffect(() => {
    getCatalog();
  }, [getCatalog]);

  const renderCatalog = ({ item, index }) => {
    const firstLetter =
      item?.title?.trim()?.charAt(0)?.toUpperCase() ||
      strings.catalog?.charAt(0) ||
      'C';

    return (
      <TouchableOpacity activeOpacity={0.8} style={styles.cardContainer}>
        <View style={styles.cardLeft}>
          <View style={styles.iconCircle}>
            <Text style={styles.iconLetter}>{firstLetter}</Text>
          </View>

          <View style={styles.textBlock}>
            <Text numberOfLines={1} style={styles.titleText}>
              {item?.title}
            </Text>
          </View>
        </View>

        {/* Right: Chip / CTA */}
        <TouchableOpacity
          style={styles.chip}
          onPress={() =>
            navigation.navigate(screenName.pdfScreen, {
              url: item?.pdf, // make sure API field matches
              title: item?.title,
            })
          }
        >
          <Text style={styles.chipText}>{strings.view || 'View'}</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => {
    if (loading) return null;

    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>
          {strings.noData || 'No catalog available'}
        </Text>
        <Text style={styles.emptySubtitle}>
          {strings.pullToRefresh || 'Pull down to refresh or try again later.'}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <CustomHeader
        title={strings.catalog}
        showMenu={true}
        headerTitleStyle={styles.headerTitle}
      />

      <FlatList
        data={catalogData}
        keyExtractor={(item, index) => `${item?.id || index}`}
        renderItem={renderCatalog}
        contentContainerStyle={[
          styles.listContent,
          catalogData.length === 0 && { flex: 1 },
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

export default CatalogScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Color.White, // deep modern background
  },
  headerTitle: {
    marginRight: scale(40),
  },
  listContent: {
    paddingHorizontal: scale(16),
    paddingTop: scale(12),
    paddingBottom: scale(24),
  },
  separator: {
    height: scale(10),
  },

  // Card
  cardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(12),
    paddingHorizontal: scale(14),
    borderRadius: scale(16),
    backgroundColor: Color.White,
    // borderWidth: 1,
    // borderColor: 'rgba(148, 163, 184, 0.25)',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 6,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  // Icon bubble
  iconCircle: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(12),
    backgroundColor: 'rgba(37, 99, 235, 0.18)', // bluish glass effect
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.7)',
  },
  iconLetter: {
    fontSize: scale(18),
    fontWeight: Font.bold,
    color: Color.Black,
  },

  // Texts
  textBlock: {
    flex: 1,
  },
  titleText: {
    fontSize: scale(15),
    fontWeight: Font.semiBold,
    color: Color.Black,
  },
  subtitleText: {
    marginTop: scale(2),
    fontSize: scale(12),
    color: '#9CA3AF',
  },

  // Chip
  chip: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: scale(999),
    backgroundColor: 'rgba(37, 99, 235, 0.12)',
    borderWidth: 1,
    borderColor: '#2563EB',
    marginLeft: scale(8),
  },
  chipText: {
    fontSize: scale(11),
    fontWeight: Font.semiBold,
    color: Color.Black,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },

  // Empty state
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(24),
  },
  emptyTitle: {
    fontSize: scale(16),
    fontWeight: '600',
    color: '#E5E7EB',
    marginBottom: scale(4),
  },
  emptySubtitle: {
    fontSize: scale(13),
    color: '#9CA3AF',
    textAlign: 'center',
  },

  // Small overlay loader when list already has items
  loadingOverlay: {
    position: 'absolute',
    bottom: scale(16),
    alignSelf: 'center',
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: scale(999),
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
  },
});
