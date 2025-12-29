// import React, {useState} from 'react';
// import {
//   Modal,
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   Dimensions,
// } from 'react-native';
// import {Calendar} from 'react-native-calendars';
// import Color from '../component/Color';
// import Font from '../component/Font';
// import {moderateScale, verticalScale} from '../component/Responsive';

// const CustomCalendarModal = ({
//   visible,
//   onClose,
//   onConfirm,
//   initialDates = {},
//   totalLeave,
//   leaveTypeName,
// }) => {
//   console.log('totalLeave', totalLeave);
//   console.log('leaveTypeName', leaveTypeName);
//   const [selectedDates, setSelectedDates] = useState(initialDates);

//   const toggleDate = day => {
//     const date = day.dateString;
//     setSelectedDates(prev => {
//       const updated = {...prev};
//       if (updated[date]) {
//         delete updated[date];
//       } else {
//         updated[date] = {
//           selected: true,
//           marked: true,
//           selectedColor: Color.Primary || '#00AFB9',
//         };
//       }
//       return updated;
//     });
//   };

//   return (
//     <Modal visible={visible} animationType="slide" transparent>
//       <View style={styles.modalBackground}>
//         <View style={styles.modalContainer}>
//           <Text style={styles.title}>Select Dates</Text>
//           <Calendar
//             onDayPress={toggleDate}
//             markedDates={selectedDates}
//             markingType={'multi-dot'}
//             minDate={new Date().toISOString().split('T')[0]}
//             theme={{
//               selectedDayBackgroundColor: Color.Primary || '#00AFB9',
//               selectedDayTextColor: '#fff',
//               todayTextColor: Color.Primary || '#00AFB9',
//             }}
//           />
//           <View style={styles.buttonRow}>
//             <TouchableOpacity
//               onPress={() => onClose()}
//               style={styles.cancelBtn}>
//               <Text style={styles.btnText}>Cancel</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               onPress={() => onConfirm(selectedDates)}
//               style={styles.confirmBtn}>
//               <Text style={styles.btnText}>Confirm</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </View>
//     </Modal>
//   );
// };

// export default CustomCalendarModal;

// const {width} = Dimensions.get('window');

// const styles = StyleSheet.create({
//   modalBackground: {
//     flex: 1,
//     backgroundColor: '#00000070',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   modalContainer: {
//     width: width - 40,
//     backgroundColor: 'white',
//     borderRadius: 16,
//     padding: 20,
//     elevation: 5,
//   },
//   title: {
//     color: Color.Black,
//     fontSize: moderateScale(18),
//     fontFamily: Font.bold,
//     marginBottom: verticalScale(10),
//     textAlign: 'center',
//   },
//   buttonRow: {
//     flexDirection: 'row',
//     justifyContent: 'flex-end',
//     marginTop: 15,
//   },
//   cancelBtn: {
//     marginRight: 10,
//     paddingHorizontal: 15,
//     paddingVertical: 8,
//     backgroundColor: '#ccc',
//     borderRadius: 8,
//   },
//   confirmBtn: {
//     backgroundColor: '#00AFB9',
//     paddingHorizontal: 15,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
//   btnText: {
//     color: '#fff',
//     fontWeight: 'bold',
//   },
// });

import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import Color from '../color/Color';
import Font from '../component/Font';
import { moderateScale, verticalScale } from '../responsiveDesign/Responsive';
import showMessageonTheScreen from '../component/ShowMessageonTheScreen';

const CustomCalendarModal = ({
  visible,
  onClose,
  onConfirm,
  initialDates = {},
  totalLeave,
  leaveTypeName,
}) => {
  const [selectedDates, setSelectedDates] = useState(initialDates);

  const toggleDate = day => {
    const date = day.dateString;
    setSelectedDates(prev => {
      const updated = { ...prev };
      if (updated[date]) {
        delete updated[date];
      } else {
        updated[date] = {
          selected: true,
          marked: true,
          selectedColor: Color.Primary || '#00AFB9',
        };
      }
      return updated;
    });
  };

  const handleConfirm = () => {
    const selectedCount = Object.keys(selectedDates).length;
    if (leaveTypeName) {
      if (selectedCount > totalLeave) {
        showMessageonTheScreen(
          `You have ${totalLeave} days balance leave for ${leaveTypeName}`,
        );
        return;
      }
    }
    onConfirm(selectedDates);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalBackground}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Select Dates</Text>
          <Calendar
            onDayPress={toggleDate}
            markedDates={selectedDates}
            markingType={'multi-dot'}
            minDate={new Date().toISOString().split('T')[0]}
            theme={{
              selectedDayBackgroundColor: Color.Primary || '#00AFB9',
              selectedDayTextColor: '#fff',
              todayTextColor: Color.Primary || '#00AFB9',
            }}
          />
          <View style={styles.buttonRow}>
            <TouchableOpacity
              onPress={() => onClose()}
              style={styles.cancelBtn}
            >
              <Text style={styles.btnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleConfirm} style={styles.confirmBtn}>
              <Text style={styles.btnText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default CustomCalendarModal;

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    backgroundColor: '#00000070',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width - 40,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    elevation: 5,
  },
  title: {
    color: Color.Black,
    fontSize: moderateScale(18),
    fontFamily: Font.bold,
    marginBottom: verticalScale(10),
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 15,
  },
  cancelBtn: {
    marginRight: 10,
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#ccc',
    borderRadius: 8,
  },
  confirmBtn: {
    backgroundColor: '#00AFB9',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  btnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
