import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import Api from '../api/EndPoint';
import { apiGet } from '../api/ApiService';
import { useUserDetail } from './UserContext';

const MobileSettingContext = createContext();

export const MobileSettingProvider = ({ children }) => {
  const [logo, setLogo] = useState('');
  const [aboutUs, setAboutUs] = useState('');
  const [privacyPolicy, setPrivacyPolicy] = useState('');
  const [termsAndCondition, setTermsAndCondition] = useState('');
  const [customerSupport, setCustomerSupport] = useState('');
  const [bestSellerProduct, setBestSellerProduct] = useState('');
  const [featuredProduct, setFeaturedProduct] = useState('');
  const [newestProduct, setNewestProduct] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [whatsAppNumber, setWhatsAppNumber] = useState('');
  const [hidePrice, setHidePrice] = useState('');
  const [whatsappOrderContinue, setWhatsappOrderContinue] = useState('');
  const [orderDetailActive, setOrderDetailActive] = useState(false);
  const [productDetailActive, setProductDetailActive] = useState(false);
  const [catalogVisible, setCatalogVisible] = useState('');
  const [scannerActive, setScannerActive] = useState(false);
  const { token } = useUserDetail();

  useEffect(() => {
    if (token) {
      getMobileSetting(token);
    } else {
      getMobileSetting('');
    }
  }, [getMobileSetting, token]);

  const getMobileSetting = useCallback(async token => {
    try {
      const response = await apiGet(Api.mobileSettings, token);
      setLogo(response?.data?.company_logo);
      setAboutUs(response?.data?.about_us);
      setPrivacyPolicy(response?.data?.privacy_policy);
      setTermsAndCondition(response?.data?.terms_conditions);
      setCustomerSupport(response?.data?.customer_support);
      setBestSellerProduct(response?.data?.home_screen_best_seller_products);
      setFeaturedProduct(response?.data?.home_screen_featured_products);
      setNewestProduct(response?.data?.home_screen_newest_products);
      setMinPrice(response?.min_price);
      setMaxPrice(response?.max_price);
      setWhatsAppNumber(response?.data?.order_whatsapp_number);
      setHidePrice(response?.hide_price);
      setWhatsappOrderContinue(response?.data?.whatsapp_order);
      setCatalogVisible(response?.data?.show_pdf_catelog);
    } catch (error) {
      console.log('error in get mobile setting api', error);
    }
  }, []);

  return (
    <MobileSettingContext.Provider
      value={{
        logo,
        aboutUs,
        privacyPolicy,
        termsAndCondition,
        customerSupport,
        bestSellerProduct,
        featuredProduct,
        newestProduct,
        minPrice,
        maxPrice,
        whatsAppNumber,
        hidePrice,
        whatsappOrderContinue,
        setOrderDetailActive,
        orderDetailActive,
        setProductDetailActive,
        productDetailActive,
        catalogVisible,
        setScannerActive,
        scannerActive,
      }}
    >
      {children}
    </MobileSettingContext.Provider>
  );
};

export const useSettingsDetail = () => useContext(MobileSettingContext);
