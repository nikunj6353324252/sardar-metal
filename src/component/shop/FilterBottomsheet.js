// import {
//   View,
//   Text,
//   ScrollView,
//   Pressable,
//   StyleSheet,
//   FlatList,
// } from 'react-native';
// import React, { useCallback, useEffect, useState } from 'react';
// import MultiSlider from '@ptomasroos/react-native-multi-slider';
// import Entypo from 'react-native-vector-icons/Entypo';

// import Font from '../Font';
// import Color from '../Color';
// import CustomButton from '../../custome/CustomeButton';
// import Loader from '../DynemicLoader';
// import { apiGet } from '../../api/ApiService';
// import Api from '../../api/EndPoint';
// import {
//   font,
//   height,
//   margin,
//   padding,
//   radius,
//   scale,
//   verticalScale,
//   width,
// } from '../Responsive';
// import { strings } from '../../language/strings';
// import { useSettingsDetail } from '../../context/MobileSettingContext';

// const CustomMarker = () => (
//   <View style={styles.customMarkerContainer}>
//     <View style={styles.innerDot} />
//   </View>
// );

// const FilterBottomsheet = ({
//   closeBottomsheet,
//   token,
//   cateoryId,
//   onFilterApply,
// }) => {
//   const [sliderValue, setSliderValue] = useState([0, 0]);
//   const [visible, setVisible] = useState(false);
//   const [categoryData, setCategoryData] = useState([]);
//   const [selectedCategory, setSelectedCategory] = useState('');
//   const [subCategoryData, setSubCategoryData] = useState([]);
//   const [selectedSubCategory, setSelectedSubCategory] = useState('');
//   const { minPrice, maxPrice } = useSettingsDetail();

//   useEffect(() => {
//     setSelectedCategory(cateoryId);
//     getSubCategoryData(cateoryId);
//     minPrice &&
//       maxPrice &&
//       setSliderValue([parseInt(minPrice), parseInt(maxPrice)]);
//   }, [cateoryId, getSubCategoryData, minPrice, maxPrice]);

//   // ======================================= Api ========================================= //

//   const getCategoryData = useCallback(async () => {
//     try {
//       setVisible(true);
//       const response = await apiGet(Api.categories, token);
//       if (response.status) {
//         setCategoryData(response.categories);
//       }
//     } catch (error) {
//       console.log('Error fetching categories:', error);
//     } finally {
//       setVisible(false);
//     }
//   }, [token]);

//   const getSubCategoryData = useCallback(
//     async cateoryId => {
//       try {
//         setVisible(true);
//         const response = await apiGet(
//           `${Api.subCategories}/${cateoryId}`,
//           token,
//         );
//         if (response.status) {
//           setSubCategoryData(response?.subcategories);
//         }
//       } catch (error) {
//         console.log('error in get mobile setting api', error);
//       } finally {
//         setVisible(false);
//       }
//     },
//     [token],
//   );

//   // ======================================= Api ========================================= //

//   useEffect(() => {
//     getCategoryData();
//   }, [getCategoryData]);

//   const onClose = () => closeBottomsheet(false);

//   const clearAll = () => {
//     setSliderValue([parseInt(minPrice), parseInt(maxPrice)]);
//     setSelectedCategory('');
//     setSelectedSubCategory('');
//   };

//   const renderCategoryItem = useCallback(
//     ({ item }) => {
//       const isSelected = selectedCategory === item?.id;
//       return (
//         <Pressable
//           style={[
//             styles.categoryChipView,
//             { backgroundColor: isSelected ? Color.theme1 : Color.transparent },
//           ]}
//           onPress={() => {
//             setSelectedCategory(item?.id);
//             setSelectedSubCategory('');
//             getSubCategoryData(item?.id);
//           }}
//         >
//           <Text
//             style={[
//               styles.categoryName,
//               { color: isSelected ? Color.White : Color.Black },
//             ]}
//           >
//             {item?.name}
//           </Text>
//         </Pressable>
//       );
//     },
//     [selectedCategory, getSubCategoryData],
//   );

//   const renderSubCategoryItem = useCallback(
//     ({ item }) => {
//       const isSelected = selectedSubCategory === item?.id;
//       return (
//         <Pressable
//           style={[
//             styles.categoryChipView,
//             { backgroundColor: isSelected ? Color.theme1 : Color.transparent },
//           ]}
//           onPress={() => setSelectedSubCategory(item?.id)}
//         >
//           <Text
//             style={[
//               styles.categoryName,
//               { color: isSelected ? Color.White : Color.Black },
//             ]}
//           >
//             {item?.name}
//           </Text>
//         </Pressable>
//       );
//     },
//     [selectedSubCategory],
//   );

//   return (
//     <View>
//       <View style={styles.container}>
//         <Loader
//           visible={visible}
//           type="spinner"
//           color={Color.Black}
//           backgroundColor="rgba(0,0,0,0.8)"
//         />

//         <ScrollView contentContainerStyle={styles.scrollViewContent}>
//           <View style={styles.bodyContainer}>
//             <View style={styles.headerContainer}>
//               <Pressable onPress={onClose} style={styles.closeButtonContainer}>
//                 <Entypo name="cross" size={scale(25)} color={Color.Black} />
//               </Pressable>
//               <Text style={styles.modalTitle}>Filter</Text>
//               <Pressable onPress={clearAll} style={styles.clearAllButton}>
//                 <Text style={styles.clearButtonText}>Clear All</Text>
//               </Pressable>
//             </View>

//             <Text style={styles.heading}>{strings.prices}</Text>

//             <View style={styles.sliderContainer}>
//               <View style={styles.labelContainer}>
//                 <Text style={styles.minLabel}>₹{sliderValue[0]}</Text>
//                 <Text style={styles.maxLabel}>₹{sliderValue[1]}</Text>
//               </View>
//               <MultiSlider
//                 values={sliderValue}
//                 onValuesChange={setSliderValue}
//                 min={parseInt(minPrice) || 0}
//                 max={parseInt(maxPrice) || 10000}
//                 // step={1}
//                 sliderLength={scale(320)}
//                 allowOverlap={false}
//                 snapped
//                 customMarker={CustomMarker}
//                 containerStyle={styles.slider}
//                 trackStyle={styles.track}
//                 selectedStyle={styles.selectedTrack}
//               />
//             </View>

//             <View>
//               <Text style={styles.heading}>{strings.categories}</Text>
//               {/* <FlatList
//                 data={categoryData}
//                 renderItem={renderCategoryItem}
//                 showsHorizontalScrollIndicator={false}
//                 numColumns={3}
//                 key={'_'}
//                 style={styles.categoryFlatlist}
//               /> */}
//               <View style={styles.categoryFlatlistContainer}>
//                 {categoryData.map(item => {
//                   const isSelected = selectedCategory === item?.id;
//                   return (
//                     <Pressable
//                       key={item.id}
//                       style={[
//                         styles.categoryChipView,
//                         {
//                           backgroundColor: isSelected
//                             ? Color.theme1
//                             : Color.transparent,
//                         },
//                       ]}
//                       onPress={() => {
//                         setSelectedCategory(item?.id);
//                         setSelectedSubCategory('');
//                         getSubCategoryData(item?.id);
//                       }}
//                     >
//                       <Text
//                         style={[
//                           styles.categoryName,
//                           { color: isSelected ? Color.White : Color.Black },
//                         ]}
//                       >
//                         {item?.name}
//                       </Text>
//                     </Pressable>
//                   );
//                 })}
//               </View>
//             </View>

//             {subCategoryData?.length > 0 && (
//               <View>
//                 <Text style={styles.heading}>{strings.subcategories}</Text>
//                 <FlatList
//                   data={subCategoryData}
//                   renderItem={renderSubCategoryItem}
//                   showsHorizontalScrollIndicator={false}
//                   numColumns={3}
//                   key={'_'}
//                   style={styles.categoryFlatlist}
//                 />
//               </View>
//             )}
//           </View>
//         </ScrollView>
//       </View>
//       <CustomButton
//         title={strings.applyFilter}
//         buttonWidth={'100%'}
//         buttonHeight={height(50)}
//         buttonColor={Color.theme1}
//         fontSize={font(20)}
//         fontFamily={Font.bold}
//         fontColor={Color.White}
//         borderRadius={radius(10)}
//         marginTop={verticalScale(20)}
//         position={'absolute'}
//         bottom={verticalScale(0)}
//         onPress={() => {
//           closeBottomsheet();
//           onFilterApply({
//             priceMin: sliderValue[0],
//             priceMax: sliderValue[1],
//             category: selectedCategory,
//             subCategory: selectedSubCategory,
//           });
//         }}
//       />
//     </View>
//   );
// };

// export default FilterBottomsheet;

// const styles = StyleSheet.create({
//   container: {
//     height: '100%',
//     backgroundColor: Color.White,
//   },
//   scrollViewContent: {
//     paddingBottom: padding(60),
//   },
//   bodyContainer: {
//     marginTop: margin(10),
//     paddingHorizontal: padding(0),
//   },
//   headerContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     marginBottom: margin(20),
//   },
//   modalTitle: {
//     fontSize: font(25),
//     fontFamily: Font.bold,
//     color: Color.Black,
//   },
//   closeButtonContainer: {
//     padding: padding(5),
//   },
//   clearAllButton: {
//     padding: padding(5),
//   },
//   clearButtonText: {
//     fontSize: font(17),
//     fontFamily: Font.semiBold,
//     color: Color.theme1,
//   },
//   heading: {
//     fontSize: font(20),
//     fontFamily: Font.bold,
//     color: Color.Black,
//     marginBottom: margin(10),
//   },
//   sliderContainer: { marginTop: margin(5), marginLeft: margin(3) },
//   slider: { width: '80%', marginHorizontal: margin(10) },
//   customMarkerContainer: {
//     width: scale(24),
//     height: scale(24),
//     borderRadius: scale(12),
//     backgroundColor: Color.White,
//     borderWidth: 2,
//     borderColor: Color.theme1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.2,
//     shadowRadius: 1.41,
//     elevation: 2,
//   },
//   innerDot: {
//     width: scale(10),
//     height: scale(10),
//     borderRadius: scale(5),
//     backgroundColor: Color.theme1,
//   },
//   markerImage: { width: width(20), height: height(20) },
//   labelContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   label: {
//     fontSize: font(15),
//     color: Color.Black,
//     fontFamily: Font.medium,
//   },
//   track: {
//     backgroundColor: '#dcdcdc',
//     height: height(3),
//   },
//   selectedTrack: {
//     backgroundColor: Color.theme1,
//     height: height(3),
//   },
//   priceText: {
//     fontSize: font(15),
//     fontFamily: Font.bold,
//     color: Color.Black,
//   },
//   line: {
//     borderBottomWidth: scale(0.5),
//     borderBottomColor: Color.LightGray,
//     marginVertical: margin(10),
//   },
//   minLabel: {
//     fontSize: font(15),
//     color: Color.Black,
//     fontFamily: Font.semiBold,
//   },
//   maxLabel: {
//     fontSize: font(15),
//     color: Color.Black,
//     fontFamily: Font.semiBold,
//   },
//   categoryFlatlistContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     paddingHorizontal: padding(5),
//   },
//   categoryFlatlist: { marginTop: margin(5), flexWrap: 'nowrap' },
//   categoryChipView: {
//     marginRight: margin(15),
//     borderWidth: scale(0.6),
//     borderColor: Color.mediumGray,
//     marginBottom: margin(10),
//     borderRadius: radius(10),
//   },
//   categoryName: {
//     fontSize: font(17),
//     color: Color.Black,
//     fontFamily: Font.semiBold,
//     paddingVertical: padding(7),
//     paddingHorizontal: padding(10),
//   },
// });

import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import Entypo from 'react-native-vector-icons/Entypo';

import Font from '../Font';
import Color from '../Color';
import CustomButton from '../../custome/CustomeButton';
import Loader from '../DynemicLoader';
import { apiGet } from '../../api/ApiService';
import Api from '../../api/EndPoint';
import {
  font,
  height,
  margin,
  padding,
  radius,
  scale,
  verticalScale,
  width,
} from '../Responsive';
import { strings } from '../../language/strings';
import { useSettingsDetail } from '../../context/MobileSettingContext';

const CustomMarker = () => (
  <View style={styles.customMarkerContainer}>
    <View style={styles.innerDot} />
  </View>
);

const FilterBottomsheet = ({
  closeBottomsheet,
  token,
  cateoryId,
  onFilterApply,
}) => {
  const [sliderValue, setSliderValue] = useState([0, 0]);
  const [visible, setVisible] = useState(false);
  const [categoryData, setCategoryData] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [subCategoryData, setSubCategoryData] = useState([]);
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  const { minPrice, maxPrice } = useSettingsDetail();

  useEffect(() => {
    setSelectedCategory(cateoryId);
    getSubCategoryData(cateoryId);
    if (minPrice && maxPrice) {
      setSliderValue([parseInt(minPrice), parseInt(maxPrice)]);
    }
  }, [cateoryId, getSubCategoryData, minPrice, maxPrice]);

  const getCategoryData = useCallback(async () => {
    try {
      setVisible(true);
      const response = await apiGet(Api.categories, token);
      if (response.status) {
        setCategoryData(response.categories);
      }
    } catch (error) {
      console.log('Error fetching categories:', error);
    } finally {
      setVisible(false);
    }
  }, [token]);

  const getSubCategoryData = useCallback(
    async cateoryId => {
      try {
        setVisible(true);
        const response = await apiGet(
          `${Api.subCategories}/${cateoryId}`,
          token,
        );
        if (response.status) {
          setSubCategoryData(response?.subcategories);
        }
      } catch (error) {
        console.log('error in get mobile setting api', error);
      } finally {
        setVisible(false);
      }
    },
    [token],
  );

  useEffect(() => {
    getCategoryData();
  }, [getCategoryData]);

  const onClose = () => closeBottomsheet(false);

  const clearAll = () => {
    setSliderValue([parseInt(minPrice), parseInt(maxPrice)]);
    setSelectedCategory('');
    setSelectedSubCategory('');
  };

  return (
    <View>
      <View style={styles.container}>
        {/* <Loader
          visible={visible}
          type="spinner"
          color={Color.Black}
          backgroundColor="rgba(0,0,0,0.8)"
        /> */}

        <ScrollView contentContainerStyle={styles.scrollViewContent}>
          <View style={styles.bodyContainer}>
            <View style={styles.headerContainer}>
              <Pressable onPress={onClose} style={styles.closeButtonContainer}>
                <Entypo name="cross" size={scale(25)} color={Color.Red} />
              </Pressable>
              <Text style={styles.modalTitle}>Filter</Text>
              <Pressable onPress={clearAll} style={styles.clearAllButton}>
                <Text style={styles.clearButtonText}>Clear All</Text>
              </Pressable>
            </View>

            <Text style={styles.heading}>{strings.prices}</Text>

            <View style={styles.sliderContainer}>
              <View style={styles.labelContainer}>
                <Text style={styles.minLabel}>₹{sliderValue[0]}</Text>
                <Text style={styles.maxLabel}>₹{sliderValue[1]}</Text>
              </View>
              <MultiSlider
                values={sliderValue}
                onValuesChange={setSliderValue}
                min={parseInt(minPrice) || 0}
                max={parseInt(maxPrice) || 10000}
                sliderLength={scale(315)}
                allowOverlap={false}
                snapped
                customMarker={CustomMarker}
                containerStyle={styles.slider}
                trackStyle={styles.track}
                selectedStyle={styles.selectedTrack}
              />
            </View>

            <View>
              <Text style={styles.heading}>{strings.categories}</Text>
              <View style={styles.categoryFlatlistContainer}>
                {categoryData.map(item => {
                  const isSelected = selectedCategory === item?.id;
                  return (
                    <Pressable
                      key={item.id}
                      style={[
                        styles.categoryChipView,
                        {
                          backgroundColor: isSelected
                            ? Color.theme1
                            : Color.transparent,
                        },
                      ]}
                      onPress={() => {
                        setSelectedCategory(item?.id);
                        setSelectedSubCategory('');
                        getSubCategoryData(item?.id);
                      }}
                    >
                      <Text
                        style={[
                          styles.categoryName,
                          { color: isSelected ? Color.White : Color.Black },
                        ]}
                      >
                        {item?.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {subCategoryData?.length > 0 && (
              <View>
                <Text style={styles.heading}>{strings.subcategories}</Text>
                <View style={styles.categoryFlatlistContainer}>
                  {subCategoryData.map(item => {
                    const isSelected = selectedSubCategory === item?.id;
                    return (
                      <Pressable
                        key={item.id}
                        style={[
                          styles.categoryChipView,
                          {
                            backgroundColor: isSelected
                              ? Color.theme1
                              : Color.transparent,
                          },
                        ]}
                        onPress={() => setSelectedSubCategory(item?.id)}
                      >
                        <Text
                          style={[
                            styles.categoryName,
                            { color: isSelected ? Color.White : Color.Black },
                          ]}
                        >
                          {item?.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </View>

      <CustomButton
        title={strings.applyFilter}
        buttonWidth={'100%'}
        buttonHeight={height(50)}
        buttonColor={Color.theme1}
        fontSize={font(20)}
        fontFamily={Font.bold}
        fontColor={Color.White}
        borderRadius={radius(10)}
        marginTop={verticalScale(20)}
        position={'absolute'}
        bottom={verticalScale(0)}
        onPress={() => {
          closeBottomsheet();
          onFilterApply({
            priceMin: sliderValue[0],
            priceMax: sliderValue[1],
            category: selectedCategory,
            subCategory: selectedSubCategory,
          });
        }}
      />
    </View>
  );
};

export default FilterBottomsheet;

const styles = StyleSheet.create({
  container: {
    height: '100%',
    backgroundColor: Color.White,
  },
  scrollViewContent: {
    paddingBottom: padding(60),
  },
  bodyContainer: {
    marginTop: margin(10),
    paddingHorizontal: padding(0),
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: margin(20),
  },
  modalTitle: {
    fontSize: font(25),
    fontFamily: Font.bold,
    color: Color.Black,
  },
  closeButtonContainer: {
    padding: padding(5),
  },
  clearAllButton: {
    padding: padding(5),
  },
  clearButtonText: {
    fontSize: font(17),
    fontFamily: Font.semiBold,
    color: Color.Red,
  },
  heading: {
    fontSize: font(20),
    fontFamily: Font.bold,
    color: Color.Black,
    marginBottom: margin(10),
  },
  sliderContainer: {
    marginTop: margin(5),
    marginLeft: margin(3),
    marginRight: scale(5),
  },
  slider: { marginLeft: margin(12), marginRight: scale(10) },
  customMarkerContainer: {
    width: scale(24),
    height: scale(24),
    borderRadius: scale(12),
    backgroundColor: Color.White,
    borderWidth: 2,
    borderColor: Color.theme1,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  innerDot: {
    width: scale(10),
    height: scale(10),
    borderRadius: scale(5),
    backgroundColor: Color.theme1,
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  minLabel: {
    fontSize: font(15),
    color: Color.Black,
    fontFamily: Font.semiBold,
  },
  maxLabel: {
    fontSize: font(15),
    color: Color.Black,
    fontFamily: Font.semiBold,
  },
  track: {
    backgroundColor: '#dcdcdc',
    height: height(3),
  },
  selectedTrack: {
    backgroundColor: Color.theme1,
    height: height(3),
  },
  categoryFlatlistContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: padding(5),
  },
  categoryChipView: {
    marginRight: margin(15),
    borderWidth: scale(0.6),
    borderColor: Color.grayScale3,
    marginBottom: margin(10),
    borderRadius: radius(10),
  },
  categoryName: {
    fontSize: font(15),
    color: Color.Black,
    fontFamily: Font.semiBold,
    paddingVertical: padding(7),
    paddingHorizontal: padding(10),
  },
});
