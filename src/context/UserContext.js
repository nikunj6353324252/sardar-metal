import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import React, { createContext, useCallback, useContext, useState } from 'react';
import { apiGet } from '../api/ApiService';
import Api from '../api/EndPoint';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [token, setToken] = useState('');
  const [user, setUser] = useState('');
  const [fcmToken, setFcmToken] = useState('');
  const [userType, setUserType] = useState('');

  useFocusEffect(
    useCallback(() => {
      getInitialData();
      const fetchToken = async () => {
        const token = await AsyncStorage.getItem('fcmToken');
        setFcmToken(token);
      };

      fetchToken();
    }, [getInitialData]),
  );

  const getInitialData = useCallback(async () => {
    const tokenData = await AsyncStorage.getItem('TOKEN');
    setToken(tokenData);
    if (tokenData) {
      getProfileData(tokenData);
    }
    const userDataRaw = await AsyncStorage.getItem('USER');
    const userData = userDataRaw ? JSON.parse(userDataRaw) : null;
    setUser(userData);
  }, [getProfileData]);

  const getProfileData = useCallback(async tokenData => {
    try {
      const response = await apiGet(Api.profile, tokenData);
      if (response.status) {
        const data = response?.profile;
        setUserType(data?.type);
      }
    } catch (error) {
      console.log('error in get profile api', error);
    }
  }, []);

  const loginRefreshData = useCallback(
    () => getInitialData(),
    [getInitialData],
  );

  return (
    <UserContext.Provider
      value={{
        token,
        user,
        loginRefreshData,
        fcmToken,
        setFcmToken,
        userType,
        getProfileData,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUserDetail = () => useContext(UserContext);
