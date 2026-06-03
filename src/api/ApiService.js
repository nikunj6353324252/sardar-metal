import AsyncStorage from '@react-native-async-storage/async-storage';
import { screenName } from '../conponent/NavigationKey';
import { reset } from '../navigation/NavigationService';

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

export const apiPost = async (url, token, body) => {
  const isFormData = body instanceof FormData;

  const res = await fetch(url, {
    method: 'POST',
    headers: setAuthHeader(token, isFormData),
    body,
  });

  const raw = await res.text(); // read as text first

  // Helpful debugging:
  console.log('POST URL:', res.url);
  console.log('STATUS:', res.status);
  console.log('RAW RESPONSE (first 200 chars):', raw);

  // If server returned HTML, show clear error
  if (raw.trim().startsWith('<')) {
    throw new Error(
      `Server returned HTML instead of JSON. Probably wrong URL or auth redirect. Status=${res.status}`,
    );
  }

  // Parse JSON safely
  try {
    return JSON.parse(raw);
  } catch (e) {
    throw new Error(
      `Invalid JSON from server. Status=${res.status}. Raw=${raw.slice(
        0,
        200,
      )}`,
    );
  }
};

// export const apiPost = async (url, userToken, body, navigation) => {
//   try {
//     const isFormData = body instanceof FormData;

//     const response = await fetch(url, {
//       method: 'POST',
//       headers: setAuthHeader(userToken, isFormData),
//       body: body,
//     });
//     console.log('url', url);
//     if (url === 'https://sardar.wskart.in/api/device-token') {
//       console.log('api post response', response);
//     }

//     if (response.status === 401) {
//       handleLogout(navigation);
//       return { status: false, message: 'Unauthorized' };
//     }

//     const result = await response.json();
//     return result;
//   } catch (error) {
//     console.error('Error in POST request:', error);
//     throw error;
//   }
// };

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
