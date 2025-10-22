import React, {useRef, useEffect, useState, useCallback} from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Button,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  Pressable,
} from 'react-native';
import ConfigScreenApi from '../api/advertisement'; // Import API service
import ImageShow from '../component/imageShow';
import OrderTrackingScreen from '../component/orderTrackingScreen';
import config from '../config';
import {moderateScale, scale} from '../core/utils/ScreenScale';
import {useStore} from '../store/store';
import {COLORS} from '../theme/theme';
import Video from 'react-native-video';
import FastImage from 'react-native-fast-image';
import NewMedia from './ADSNew';
// import {useAsyncCache} from 'react-native-cache-video';
import {NetworkInfo} from 'react-native-network-info';
import DeviceInfo from 'react-native-device-info';
import KeyEvent from 'react-native-keyevent';

export const getLocalIPAddress = async (): Promise<string> => {
  try {
    const ip = await NetworkInfo.getIPV4Address();
    console.log('📡 Local IP:', ip);
    return ip;
  } catch (error) {
    console.log('❌ Error getting IP:', error);
    return 'unknown';
  }
};

// const apiBaseUrl = config.apiBaseUrl;

const apiBaseUrl = 'https://api.zonely.ca/api';

const AdvertisementScreen = ({navigation}) => {
  const {
    selectedChannel,
    setSelectedChannel,
    advertisements,
    media_schedule,
    setAdvertisements,
    lastCheckTime,
    screenNameADS,
  }: any = useStore(); // Lấy từ Zustand store
  // const [advertisements, setAdvertisements] = useState({});
  const [loading, setLoading] = useState(true);
  const [currentAd, setCurrentAd] = useState([]); // State để lưu quảng cáo hiện tại theo time_slot
  const [modalVisible, setModalVisible] = useState(false); // State để điều khiển modal
  const [countTouch, setCountTouch] = useState(0);
  const [password, setPassword] = useState('');
  const [isPasswordPromptVisible, setIsPasswordPromptVisible] = useState(false);
  const correctPassword = 'AVIK23051983'; // Đặt mật khẩu đúng tại đây (có thể lấy từ backend nếu cần)
  // const lastCheckTime = useStore(state => state.lastCheckTime); // Lấy lastCheckTime từ Zustand
  const onNotification = useStore((state: any) => state.onNotification);
  const isConnected = useStore((state: any) => state.isConnected);
  const [channel, setChannel] = useState(media_schedule[selectedChannel]);
  // const {setVideoPlayUrlBy, cachedVideoUrl} = useAsyncCache();

  const [mediaList, setMediaList] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [nextTimeSlot, setNextTimeSlot] = useState(null);
  const [imageError, setImageError] = useState(false);
  const notificationRef = useRef(null); // Dùng để tránh re-render gây nhiều listener

  // State cho TV remote focus
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [isModalFocused, setIsModalFocused] = useState(false);

  const channelRef = useRef(channel); // Tạo useRef lưu giá trị channel hiện tại
  let interval = useRef(null);
  let fetch = useRef(null);
  const [localIP, setLocalIP] = useState(null);
  const ServerIp = config.apiBaseUrl;

  // console.log('refesh');

  useEffect(() => {
    channelRef.current = channel; // Cập nhật giá trị mới mỗi khi channel thay đổi
  }, [channel]);

  useEffect(() => {
    if (isConnected) {
      // 🔹 Nếu listener cũ tồn tại, xóa trước khi tạo mới
      if (notificationRef.current) {
        // ❌ Không thể dùng `off()`, nên chỉ reset về null
        notificationRef.current = null;
      }

      notificationRef.current = async (notification: any) => {
        switch (notification.content) {
          case 'updateAdvertisement':
            console.log('🔥 updateAdvertisement nhận từ socket');
            loadAdvertisements();
            checkAdvertisements();
            break;
          default:
            console.log('⚠️ Unhandled notification:', notification.content);
            break;
        }
      };

      // 🔹 Gán sự kiện mới
      onNotification(notificationRef.current);
    }

    return () => {
      // 🔹 Hủy đăng ký khi component unmount
      notificationRef.current = null;
    };
  }, [isConnected]); // ❌ Không thêm `onNotification` vào dependencies

  // Function to get the current time in 24h format: "HH:MM"
  const getCurrentTime = () => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0'); // Định dạng giờ thành 2 chữ số
    const minutes = String(now.getMinutes()).padStart(2, '0'); // Định dạng phút thành 2 chữ số
    return `${hours}:${minutes}`;
  };

  // Hàm tìm quảng cáo phù hợp dựa trên time_slot
  const findCurrentAd = ads => {
    const currentTime = getCurrentTime();
    console.log('Current Time:', currentTime);

    for (let ad of ads) {
      const [start, end] = ad.time_slot.split(' - ');
      // console.log(`Checking ad with time_slot: ${start} - ${end}`);

      // Nếu thời gian bắt đầu nhỏ hơn thời gian kết thúc, so sánh bình thường
      if (start <= end) {
        if (currentTime >= start && currentTime <= end) {
          return ad; // Thời gian hiện tại nằm giữa khoảng start và end
        }
      } else {
        // Trường hợp đặc biệt: qua nửa đêm (ví dụ: 23:30 - 00:00)
        if (currentTime >= start || currentTime <= end) {
          return ad; // Thời gian hiện tại nằm giữa khoảng qua nửa đêm
        }
      }
    }

    return null;
  };

  const checkAdvertisements = useCallback(() => {
    console.log('🔥 Check Ads for channel:', channelRef.current);

    // chỗ này đã chọn channel rồi, tìm và xuất nội dung cho channel
    if (channelRef.current.media_schedule_id == 0) {
      if (selectedChannel === 'Combo' && advertisements['Combo']?.length) {
        const ad = findCurrentAd(advertisements['Combo']); // Tìm quảng cáo dựa vào time_slot hiện tại
        setCurrentAd(ad); // Cập nhật quảng cáo hiện tại
      } else if (advertisements[selectedChannel]?.length) {
        setCurrentAd(advertisements[selectedChannel]); // Hiển thị quảng cáo đầu tiên cho các channel khác
      }
    } else {
      fetchMediaSchedule(channelRef.current.media_schedule_id);
    }
  }, [advertisements, selectedChannel]); // 🔹 Không dùng `channel`

  const loadAdvertisements = async () => {
    console.log('loadAdvertisements');
    try {
      await ConfigScreenApi.getAllAdvertisements(); // Gọi API để lấy dữ liệu và lưu vào Zustand
      setLoading(false); // Tắt loading
    } catch (error) {
      console.error('Error fetching advertisements:', error);
    }
  };

  useEffect(() => {
    const fetchIP = async () => {
      const ip = await getLocalIPAddress();
      setLocalIP(ip);
      const platformInfo = await ConfigScreenApi.getPlatform();
      console.log('📱 Platform:', platformInfo);
    };

    fetchIP();
  }, [selectedChannel]);

  // Xử lý key events cho TV remote
  useEffect(() => {
    const handleKeyEvent = keyEvent => {
      console.log(
        '🎮 Key Event Received:',
        keyEvent.keyCode,
        'Modal Visible:',
        modalVisible,
      );

      if (!modalVisible) {
        console.log('⚠️ Modal not visible, ignoring key event');
        return;
      }

      const channelKeys = advertisements ? Object.keys(advertisements) : [];
      const totalItems = channelKeys.length + 1; // +1 for Exit App button

      console.log(
        '📋 Channel Keys:',
        channelKeys,
        'Total Items:',
        totalItems,
        'Current Focus:',
        focusedIndex,
      );

      switch (keyEvent.keyCode) {
        case 19: // KEYCODE_DPAD_UP
          console.log('⬆️ UP key pressed');
          setFocusedIndex(prev => {
            const newIndex = prev > 0 ? prev - 1 : totalItems - 1;
            console.log('🔄 Focus changed from', prev, 'to', newIndex);
            return newIndex;
          });
          break;
        case 20: // KEYCODE_DPAD_DOWN
          console.log('⬇️ DOWN key pressed');
          setFocusedIndex(prev => {
            const newIndex = prev < totalItems - 1 ? prev + 1 : 0;
            console.log('🔄 Focus changed from', prev, 'to', newIndex);
            return newIndex;
          });
          break;
        case 23: // KEYCODE_DPAD_CENTER / ENTER
        case 66: // KEYCODE_ENTER
          console.log(
            '✅ ENTER/CENTER key pressed, focused index:',
            focusedIndex,
          );
          if (focusedIndex < channelKeys.length) {
            console.log('📺 Selecting channel:', channelKeys[focusedIndex]);
            handleChannelChange(channelKeys[focusedIndex]);
          } else {
            console.log('🚪 Exiting app');
            handleExitApp();
          }
          break;
        case 4: // KEYCODE_BACK
          console.log('🔙 BACK key pressed');
          setModalVisible(false);
          break;
        default:
          console.log('🔑 Unhandled key code:', keyEvent.keyCode);
          break;
      }
    };

    console.log(
      '🎮 Setting up KeyEvent listener, modal visible:',
      modalVisible,
    );

    if (modalVisible) {
      KeyEvent.onKeyDownListener(handleKeyEvent);
      setIsModalFocused(true);
      setFocusedIndex(0); // Reset focus to first item when modal opens
      console.log('✅ KeyEvent listener registered');
    } else {
      console.log('❌ Modal not visible, not registering listener');
    }

    return () => {
      console.log('🧹 Cleaning up KeyEvent listener');
      if (modalVisible) {
        KeyEvent.removeKeyDownListener();
        setIsModalFocused(false);
      }
    };
  }, [modalVisible, focusedIndex, advertisements]);

  // Test KeyEvent functionality + BackHandler for hardware keys
  useEffect(() => {
    console.log('🧪 Testing KeyEvent setup and hardware key detection');

    const testKeyHandler = keyEvent => {
      console.log('🔑 KeyEvent detected:', keyEvent.keyCode, keyEvent);
    };

    // Register KeyEvent listener
    KeyEvent.onKeyDownListener(testKeyHandler);

    // Also try to catch some hardware keys via BackHandler
    const handleHardwareKeyPress = () => {
      console.log('📱 Hardware back button pressed');
      if (modalVisible) {
        setModalVisible(false);
        return true; // Prevent default back action
      }
      return false; // Allow default back action
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleHardwareKeyPress,
    );

    // Clean up test listeners after 10 seconds
    const timeout = setTimeout(() => {
      console.log('🧹 Removing test key listeners');
      KeyEvent.removeKeyDownListener();
    }, 10000);

    return () => {
      clearTimeout(timeout);
      KeyEvent.removeKeyDownListener();
      backHandler.remove();
    };
  }, [modalVisible]);

  // Fetch advertisements từ API
  useEffect(() => {
    loadAdvertisements();
  }, []);

  // Cập nhật quảng cáo mỗi lần channel thay đổi hoặc khi lấy được dữ liệu quảng cáo
  useEffect(() => {
    // Gọi hàm kiểm tra quảng cáo ngay khi component render
    checkAdvertisements();
    // Đặt interval để kiểm tra lại quảng cáo mỗi 1 phút
    // Đảm bảo không tạo nhiều interval trùng lặp

    if (!interval.current) {
      interval.current = setInterval(checkAdvertisements, 60000);
    }

    return () => {
      clearInterval(interval.current);
      interval.current = null;
    };
  }, [selectedChannel, advertisements]);

  // Function to handle password submission
  const handlePasswordSubmit = () => {
    // Kiểm tra mật khẩu nhập vào
    if (password === correctPassword) {
      setModalVisible(true); // Hiển thị modal khi mật khẩu đúng
      setIsPasswordPromptVisible(false); // Ẩn prompt nhập mật khẩu
      setPassword(''); // Xóa mật khẩu sau khi nhập đúng
    } else {
      Alert.alert('Incorrect Password', 'Please try again.');
      setPassword(''); // Xóa mật khẩu sau khi nhập sai
    }
  };

  // Handle channel change
  const handleChannelChange = channel => {
    console.log('Choosing channel', channel);
    setSelectedChannel(channel); // Cập nhật selected channel
    setChannel(media_schedule[channel]);

    setModalVisible(false); // Đóng modal
  };

  // Handle exit app
  const handleExitApp = () => {
    BackHandler.exitApp(); // Thoát ứng dụng
  };

  // Handle touch event to show modal
  const handleTouch = () => {
    setCountTouch(countTouch + 1);
    console.log('👆 Touch count:', countTouch + 1);

    if (countTouch >= 3) {
      console.log('🎯 Opening modal, selectedChannel:', selectedChannel);
      if (selectedChannel === 'Order Tracking Screen') {
        setIsPasswordPromptVisible(true); // Hiển thị prompt nhập mật khẩu
      } else {
        setModalVisible(true); // Hiển thị modal khi mật khẩu đúng
        console.log('✅ Modal should be visible now');

        // Test key event ngay khi mở modal
        setTimeout(() => {
          console.log('🔍 Testing if modal is actually visible:', modalVisible);
        }, 100);
      }
      setCountTouch(0);
    }
  };

  /////////////////////

  // 🔹 Fetch dữ liệu media schedule từ API
  const fetchMediaSchedule = async media_schedule_id => {
    console.log('media_schedule_id', media_schedule_id);
    try {
      const response = await ConfigScreenApi.getNewADSApp(media_schedule_id);

      setMediaList(response.data);
    } catch (error) {
      console.error('Failed to fetch media schedule:', error);
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  if (!selectedChannel) {
    return <Text>No channel selected!</Text>;
  }

  // cache video
  // useEffect(() => {
  //   setVideoPlayUrlBy(apiBaseUrl + mediaList[currentIndex].mediaItem);
  // }, [setVideoPlayUrlBy, mediaList]);

  return (
    <TouchableWithoutFeedback onPress={handleTouch}>
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        {/* Hiển thị quảng cáo */}
        {mediaList && channelRef.current.media_schedule_id != 0 ? (
          <NewMedia media={mediaList} />
        ) : currentAd ? (
          selectedChannel === 'Combo' ? (
            <Image
              source={{uri: apiBaseUrl + currentAd.image_link}}
              style={{width: '100%', height: '100%'}}
              resizeMode="contain"
            />
          ) : (
            <ImageShow data={currentAd} />
          )
        ) : (
          <Text>No advertisement available at this time!</Text>
        )}

        {/* Popup Modal với native React Native TV support */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}>
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
            }}>
            <View
              style={{
                width: 300,
                padding: 20,
                backgroundColor: 'white',
                borderRadius: 10,
                alignItems: 'center',
              }}>
              <Text style={{fontSize: 14, marginBottom: 10}}>
                ADS_Name: {screenNameADS}
              </Text>
              <Text style={{fontSize: 14, marginBottom: 10}}>
                Localhost: {localIP}
              </Text>
              <Text style={{fontSize: 14, marginBottom: 10}}>
                ServerIp: {ServerIp}
              </Text>
              <Text style={{fontSize: 18, marginBottom: 10}}>
                Select Channel
              </Text>

              {/* Native Pressable buttons với TV focus support đơn giản */}
              {advertisements &&
                Object.keys(advertisements).map((channel, index) => (
                  <Pressable
                    key={channel}
                    onPress={() => handleChannelChange(channel)}
                    android_disableSound={false}
                    style={({pressed}) => [
                      {
                        padding: 10,
                        marginVertical: 5,
                        backgroundColor:
                          channel === selectedChannel ? COLORS.BLUE : '#f1f1f1',
                        width: '100%',
                        alignItems: 'center',
                        borderRadius: 5,
                      },
                      // TV Focus styling - dùng state thay vì callback
                      focusedIndex === index &&
                        isModalFocused && {
                          borderWidth: 3,
                          borderColor: '#FFD700', // Màu vàng để highlight focus
                          backgroundColor:
                            channel === selectedChannel
                              ? COLORS.BLUE
                              : '#e8e8e8',
                          transform: [{scale: 1.05}], // Slight zoom when focused
                        },
                      pressed && {
                        opacity: 0.8,
                      },
                    ]}
                    onFocus={() => {
                      console.log(
                        `🎯 Native Focus on channel ${index}: ${channel}`,
                      );
                      setFocusedIndex(index);
                      setIsModalFocused(true);
                    }}
                    onBlur={() => {
                      console.log(
                        `😶‍🌫️ Native Blur from channel ${index}: ${channel}`,
                      );
                    }}>
                    <Text
                      style={{
                        color: channel === selectedChannel ? '#fff' : '#000',
                        fontWeight:
                          focusedIndex === index && isModalFocused
                            ? 'bold'
                            : 'normal',
                        fontSize:
                          focusedIndex === index && isModalFocused ? 16 : 14,
                      }}>
                      {channel}
                    </Text>
                  </Pressable>
                ))}

              {/* Native Pressable Exit button */}
              <Pressable
                onPress={handleExitApp}
                android_disableSound={false}
                style={({pressed}) => [
                  {
                    padding: 10,
                    marginTop: 20,
                    backgroundColor: '#FF5252',
                    width: '100%',
                    alignItems: 'center',
                    borderRadius: 5,
                  },
                  // TV Focus styling for Exit button
                  focusedIndex ===
                    (advertisements ? Object.keys(advertisements).length : 0) &&
                    isModalFocused && {
                      borderWidth: 3,
                      borderColor: '#FFD700',
                      backgroundColor: '#FF3030',
                      transform: [{scale: 1.05}],
                    },
                  pressed && {
                    opacity: 0.8,
                  },
                ]}
                onFocus={() => {
                  const exitIndex = advertisements
                    ? Object.keys(advertisements).length
                    : 0;
                  console.log(
                    `🎯 Native Focus on Exit button (index ${exitIndex})`,
                  );
                  setFocusedIndex(exitIndex);
                  setIsModalFocused(true);
                }}
                onBlur={() => {
                  console.log('😶‍🌫️ Native Blur from Exit button');
                }}>
                <Text
                  style={{
                    color: '#fff',
                    fontWeight:
                      focusedIndex ===
                        (advertisements
                          ? Object.keys(advertisements).length
                          : 0) && isModalFocused
                        ? 'bold'
                        : 'normal',
                    fontSize:
                      focusedIndex ===
                        (advertisements
                          ? Object.keys(advertisements).length
                          : 0) && isModalFocused
                        ? 16
                        : 14,
                  }}>
                  Exit App
                </Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        {isPasswordPromptVisible && (
          <Modal
            transparent={true}
            animationType="slide"
            visible={isPasswordPromptVisible}
            onRequestClose={() => setIsPasswordPromptVisible(false)}>
            <View style={styles.modalContainer}>
              <View style={styles.promptContent}>
                <Text style={styles.promptTitle}>Enter Password</Text>
                <TextInput
                  style={styles.passwordInput}
                  secureTextEntry={true}
                  placeholder="Enter password"
                  value={password}
                  onChangeText={setPassword}
                />
                <View style={styles.promptActions}>
                  <Button title="Submit" onPress={handlePasswordSubmit} />
                  <Button
                    title="Cancel"
                    onPress={() => {
                      setIsPasswordPromptVisible(false);
                      setPassword('');
                    }}
                  />
                </View>
              </View>
            </View>
          </Modal>
        )}
      </View>
    </TouchableWithoutFeedback>
  );
};

export default AdvertisementScreen;

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  promptContent: {
    backgroundColor: 'white',
    padding: scale(50),
    borderRadius: scale(30),
    width: scale(700),
    alignItems: 'center',
  },
  promptTitle: {
    fontSize: moderateScale(48),
    marginBottom: scale(10),
    color: COLORS.BLACK,
  },
  passwordInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    width: '100%',
    padding: scale(20),
    marginBottom: scale(40),
    color: COLORS.BLACK,
  },
  promptActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
});
