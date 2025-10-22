import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
  TextInput,
} from 'react-native';
import ConfigScreenApi from '../api/advertisement'; // Import API service
import {useStore} from '../store/store';
import {COLORS} from '../theme/theme';
import config from '../config';
import {NetworkInfo} from 'react-native-network-info';

const getLocalIPAddress = async (): Promise<string> => {
  try {
    const ip = await NetworkInfo.getIPV4Address();
    // console.log('📡 Local IP:', ip);
    return ip;
  } catch (error) {
    console.log('❌ Error getting IP:', error);
    return 'unknown';
  }
};

const SelectChannelScreen = ({navigation}) => {
  const {
    selectedChannel,
    setSelectedChannel,
    advertisements,
    setAdvertisements,
    lastCheckTime,
    screenNameADS,
    setScreenNameADS,
  }: any = useStore(); // Lấy từ Zustand store
  console.log('screenNameADS', screenNameADS);
  // const {selectedChannel, setSelectedChannel} = useStore();
  // const advertisements = ['Coffee', 'Cake', 'Combo'];
  const [loading, setLoading] = useState(true);
  const [localIP, setLocalIP] = useState(null);
  const [screenName, setScreenName] = useState(null);
  const [isNameSet, setIsNameSet] = useState(false);
  const ServerIp = config.apiBaseUrl;

  useEffect(() => {
    setScreenName(screenNameADS);
  }, [screenNameADS]);

  const loadAdvertisements = async () => {
    try {
      await ConfigScreenApi.getAllAdvertisements(); // Gọi API để lấy dữ liệu và lưu vào Zustand
      setLoading(false); // Tắt loading
    } catch (error) {
      console.error('Error fetching advertisements:', error);
      setLoading(false);
    }
  };
  // Fetch advertisements từ API
  useEffect(() => {
    const fetchIP = async () => {
      const ip = await getLocalIPAddress();
      setLocalIP(ip); // set vào state hoặc Zustand
    };

    fetchIP();

    loadAdvertisements();
  }, [lastCheckTime]);

  useEffect(() => {
    // Ẩn thanh trạng thái
    StatusBar.setHidden(true);

    // Trả lại trạng thái thanh trạng thái khi component bị unmount
    return () => {
      StatusBar.setHidden(false);
    };
  }, []);

  useEffect(() => {
    // If a channel is already selected, navigate directly to the advertisement screen
    if (selectedChannel) {
      navigation.navigate('AdvertisementScreen');
    }
  }, [selectedChannel]);

  const chooseChannel = channel => {
    console.log('Choosing channel', channel);
    setSelectedChannel(channel); // Save channel to store
    // Navigate to the advertisement screen after selecting a channel
    navigation.navigate('AdvertisementScreen');
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  return (
    <View style={{flex: 1, paddingTop: 100, alignItems: 'center'}}>
      <Text style={{fontSize: 14, marginBottom: 10}}>Localhost: {localIP}</Text>
      <Text style={{fontSize: 14, marginBottom: 10}}>ServerIp: {ServerIp}</Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 10,
          width: '40%',
          gap: 10,
        }}>
        <TouchableOpacity
          onPress={() => {
            if (screenName.trim()) {
              setScreenNameADS(screenName);
            } else {
              alert('Please enter a screen name.');
            }
          }}
          style={{
            backgroundColor: COLORS.BLUE,
            paddingVertical: 10,
            // paddingHorizontal: 20,
            borderRadius: 8,
            width: '50%',
            alignItems: 'center',
          }}
          disabled={isNameSet}>
          <Text style={{color: '#fff', fontSize: 16}}>
            {isNameSet ? '✔ Name Set' : 'Set Name'}
          </Text>
        </TouchableOpacity>
        <TextInput
          style={{
            borderWidth: 1,
            borderColor: '#ccc',
            borderRadius: 8,
            paddingHorizontal: 10,
            paddingVertical: 8,
            color: COLORS.BLACK,
            fontSize: 16,
            alignItems: 'center',
            width: '50%',
          }}
          placeholder="Enter screen name (e.g., Front TV)"
          placeholderTextColor="#888"
          value={screenName}
          onChangeText={setScreenName}
        />
      </View>
      <Text
        style={{
          padding: 10,
          marginVertical: 5,
          width: '100%',
          alignItems: 'center',
          borderRadius: 5,
          color: COLORS.BLACK,
          textAlign: 'center',
        }}>
        Select Channel to Display
      </Text>
      {advertisements &&
        Object.keys(advertisements).map(channel => (
          <TouchableOpacity
            key={channel}
            onPress={() => chooseChannel(channel)}
            style={{
              padding: 10,
              marginVertical: 5,
              backgroundColor:
                channel === selectedChannel ? COLORS.BLUE : '#f1f1f1',
              width: '40%',
              alignItems: 'center',
              borderRadius: 5,
            }}>
            <Text
              style={{
                color: channel === selectedChannel ? '#fff' : '#000',
              }}>
              {channel}
            </Text>
          </TouchableOpacity>
        ))}
    </View>
  );
};

export default SelectChannelScreen;
