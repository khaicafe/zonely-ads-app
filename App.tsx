import {DefaultTheme, NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import React, {useEffect} from 'react';
import SplashScreen from 'react-native-splash-screen';
import AdvertisementScreen from './src/screens/AdvertisementScreen';
import Channel from './src/screens/Channel';
import {useStore} from './src/store/store';

const Stack = createNativeStackNavigator();
// Khóa hướng dọc

const App = () => {
  const connectSocket = useStore(state => state.connectSocket);
  const disconnectSocket = useStore(state => state.disconnectSocket);

  useEffect(() => {
    connectSocket(); // Kết nối socket khi ứng dụng khởi động
    return () => {
      disconnectSocket(); // Ngắt kết nối khi ứng dụng unmount
    };
  }, []);
  // strings.setLanguage('en');
  useEffect(() => {
    SplashScreen.hide();
  }, []);
  // Tạo một custom theme
  const MyTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: 'white', // Thay đổi màu nền ở đây
    },
  };

  return (
    <NavigationContainer theme={MyTheme}>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen
          name="Channels"
          component={Channel}
          options={{animation: 'slide_from_bottom'}}
        />
        <Stack.Screen
          name="AdvertisementScreen"
          component={AdvertisementScreen}
          options={{animation: 'slide_from_bottom'}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;
