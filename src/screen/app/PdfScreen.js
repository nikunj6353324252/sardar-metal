import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import Pdf from 'react-native-pdf';
import { useRoute } from '@react-navigation/native';
import CustomHeader from '../../custome/CustomeHeader';
import { scale } from '../../component/Responsive';
import Color from '../../component/Color';

const { width, height } = Dimensions.get('window');

const PdfScreen = ({ navigation }) => {
  const route = useRoute();
  const { url, title } = route.params || {};

  const [errorMsg, setErrorMsg] = useState('');

  // 🔹 View-only: stream from URL, no manual download, no disk cache
  const source = { uri: url, cache: false };

  if (!url) {
    return (
      <View style={styles.container}>
        <CustomHeader
          title={title || 'PDF Viewer'}
          showBack={true}
          onBackPress={() => navigation.goBack()}
          headerTitleStyle={styles.headerTitle}
        />
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>No PDF URL</Text>
          <Text style={styles.errorText}>
            PDF URL was not provided. Please try again.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CustomHeader
        title={title || 'PDF Viewer'}
        showBack={true}
        onBackPress={() => navigation.goBack()}
        headerTitleStyle={styles.headerTitle}
      />

      <View style={styles.content}>
        {errorMsg ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorTitle}>Unable to open PDF</Text>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : (
          <Pdf
            source={source}
            style={styles.pdf}
            // 🔹 Built-in loader from react-native-pdf
            renderActivityIndicator={progress => (
              <View style={styles.loaderOverlay}>
                <ActivityIndicator
                  size="large"
                  color={Color.Primary || '#2563EB'}
                />
                <Text style={styles.loadingText}>
                  Loading document...
                  {typeof progress === 'number'
                    ? `  ${Math.round(progress * 100)}%`
                    : ''}
                </Text>
              </View>
            )}
            onLoadComplete={(numberOfPages, filePath) => {
              console.log(`PDF loaded: ${numberOfPages} pages`);
            }}
            onError={error => {
              console.log('PDF error: ', error);
              setErrorMsg(
                typeof error === 'string'
                  ? error
                  : 'Something went wrong while loading the PDF.',
              );
            }}
            onPageChanged={(page, numberOfPages) => {
              console.log(`Current page: ${page} / ${numberOfPages}`);
            }}
            trustAllCerts={false} // keep false for security unless using self-signed certs
          />
        )}
      </View>
    </View>
  );
};

export default PdfScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Color.White,
  },
  headerTitle: {
    marginRight: scale(40),
  },
  content: {
    flex: 1,
    backgroundColor: '#000',
  },
  pdf: {
    flex: 1,
    width: width,
    height: height,
  },
  loaderOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(24),
  },
  loadingText: {
    marginTop: scale(8),
    color: '#E5E7EB',
    fontSize: scale(13),
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(24),
  },
  errorTitle: {
    fontSize: scale(16),
    color: '#F87171',
    fontWeight: '600',
    marginBottom: scale(4),
    textAlign: 'center',
  },
  errorText: {
    fontSize: scale(13),
    color: '#9CA3AF',
    textAlign: 'center',
  },
});
