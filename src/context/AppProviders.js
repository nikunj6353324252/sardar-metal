import React from 'react';
import { MobileSettingProvider } from './MobileSettingContext';
import { UserProvider } from './UserContext';

const AppProviders = ({ children }) => (
  <UserProvider>
    <MobileSettingProvider>{children}</MobileSettingProvider>
  </UserProvider>
);

export default AppProviders;
