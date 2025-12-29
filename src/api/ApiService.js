import AsyncStorage from '@react-native-async-storage/async-storage';
import { screenName } from '../conponent/NavigationKey';
import { navigationRef, reset } from '../navigation/NavigationService';

const setAuthHeader = (userToken, isFormData = false) => {
  var myHeaders = new Headers();
  if (userToken) {
    myHeaders.append('Authorization', `Bearer ${userToken}`);
  }

  if (!isFormData) {
    myHeaders.append('Content-Type', 'application/json');
  }
  return myHeaders;
};

const handleLogout = async () => {
  try {
    await AsyncStorage.multiRemove(['TOKEN', 'USER']);
    reset({
      index: 0,
      routes: [{ name: screenName.login }],
    });
  } catch (error) {
    console.error('Logout Error:', error);
  }
};

export const apiGet = async (url, userToken, navigation) => {
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: setAuthHeader(userToken),
    });

    if (response.status === 401) {
      handleLogout(navigation);
      return { status: false, message: 'Unauthorized' };
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error in GET request:', error);
    throw error;
  }
};

export const apiPost = async (url, userToken, body, navigation) => {
  try {
    const isFormData = body instanceof FormData;

    const response = await fetch(url, {
      method: 'POST',
      headers: setAuthHeader(userToken, isFormData),
      body: body,
    });

    if (response.status === 401) {
      handleLogout(navigation);
      return { status: false, message: 'Unauthorized' };
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error in POST request:', error);
    throw error;
  }
};

export const apiPut = async (url, userToken, body, navigation) => {
  try {
    const isFormData = body instanceof FormData;

    const response = await fetch(url, {
      method: 'PUT',
      headers: setAuthHeader(userToken, isFormData),
      body: body,
    });

    if (response.status === 401) {
      handleLogout(navigation);
      return { status: false, message: 'Unauthorized' };
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error in PUT request:', error);
    throw error;
  }
};

export const apiDelete = async (url, userToken, navigation) => {
  try {
    const response = await fetch(url, {
      method: 'DELETE',
      headers: setAuthHeader(userToken),
    });

    if (response.status === 401) {
      handleLogout(navigation);
      return { status: false, message: 'Unauthorized' };
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error in DELETE request:', error);
    throw error;
  }
};
