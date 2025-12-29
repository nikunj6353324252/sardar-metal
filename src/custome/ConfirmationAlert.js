// import React from 'react';
// import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
// import { scale, verticalScale } from '../component/Responsive';
// import Color from '../component/Color';
// import Font from '../component/Font';

// const CustomConfirmationAlert = ({
//   visible,
//   title,
//   message,
//   onConfirm,
//   onCancel,
// }) => {
//   return (
//     <Modal
//       transparent={true}
//       animationType="fade"
//       visible={visible}
//       onRequestClose={onCancel}
//     >
//       <View style={styles.modalBackground}>
//         <View style={[styles.alertBox, { backgroundColor: Color.White }]}>
//           <Text style={[styles.title, { color: Color.Black }]}>{title}</Text>
//           <Text style={[styles.message, { color: Color.Black }]}>
//             {message}
//           </Text>
//           <View style={styles.buttonContainer}>
//             <TouchableOpacity
//               style={[styles.button, styles.cancelButton]}
//               onPress={onCancel}
//             >
//               <Text style={styles.buttonText}>Cancel</Text>
//             </TouchableOpacity>
//             <TouchableOpacity style={styles.button} onPress={onConfirm}>
//               <Text style={styles.buttonText}>Yes</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </View>
//     </Modal>
//   );
// };

// const styles = StyleSheet.create({
//   modalBackground: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: 'rgba(0, 0, 0, 0.7)',
//   },
//   alertBox: {
//     width: scale(270),
//     padding: scale(20),
//     backgroundColor: Color.White,
//     borderRadius: scale(10),
//     alignItems: 'center',
//   },
//   title: {
//     fontSize: scale(19),
//     color: Color.Black,
//     fontFamily: Font.semiBold,
//     marginBottom: verticalScale(10),
//   },
//   message: {
//     fontSize: scale(15),
//     color: Color.Black,
//     fontFamily: Font.semiBold,
//     marginBottom: verticalScale(20),
//     textAlign: 'center',
//     lineHeight: verticalScale(22),
//   },
//   buttonContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   button: {
//     width: scale(100),
//     height: scale(40),
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: Color.theme1,
//     borderRadius: scale(5),
//     marginHorizontal: scale(10),
//   },
//   cancelButton: {
//     backgroundColor: Color.Red,
//   },
//   buttonText: {
//     color: Color.White,
//     fontSize: scale(13),
//     fontFamily: Font.semiBold,
//   },
// });

// export default CustomConfirmationAlert;

import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { scale, verticalScale } from '../component/Responsive';
import Color from '../component/Color';
import Font from '../component/Font';

const CustomConfirmationAlert = ({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
}) => {
  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onCancel}
    >
      <View style={styles.modalBackground}>
        <View style={styles.alertBox}>
          {/* Title */}
          <Text style={styles.title}>{title}</Text>

          {/* Message */}
          <Text style={styles.message}>{message}</Text>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.button, styles.cancelButton]}
              onPress={onCancel}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity activeOpacity={0.8} onPress={onConfirm}>
              <LinearGradient
                colors={[Color.theme1, Color.theme2 ?? '#007aff']}
                style={[styles.button, styles.confirmButton]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.confirmText}>Yes</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  alertBox: {
    width: scale(300),
    padding: scale(24),
    borderRadius: scale(18),
    backgroundColor: Color.White,
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
  },
  title: {
    fontSize: scale(20),
    fontFamily: Font.bold,
    color: Color.Black,
    marginBottom: verticalScale(10),
    textAlign: 'center',
  },
  message: {
    fontSize: scale(15),
    fontFamily: Font.regular,
    color: '#444',
    marginBottom: verticalScale(25),
    textAlign: 'center',
    lineHeight: verticalScale(22),
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: '100%',
  },
  button: {
    width: scale(110),
    height: verticalScale(42),
    borderRadius: scale(25),
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelText: {
    fontSize: scale(14),
    fontFamily: Font.semiBold,
    color: '#333',
  },
  confirmButton: {
    shadowColor: '#007aff',
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  confirmText: {
    fontSize: scale(14),
    fontFamily: Font.semiBold,
    color: Color.White,
  },
});

export default CustomConfirmationAlert;
