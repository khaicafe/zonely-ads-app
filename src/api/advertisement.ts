import axios from 'axios';
import config from '../config'; // Import URL từ file config
import {useStore} from '../store/store'; // Import Zustand store
import {NetworkInfo} from 'react-native-network-info';
import DeviceInfo from 'react-native-device-info';

const API_URL = config.apiBaseUrl + '/advertisementsApp';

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

const getPlatform = async () => {
  const ip = await getLocalIPAddress();
  const deviceId = DeviceInfo.getDeviceId();
  const uuid = await DeviceInfo.getUniqueId();
  const osVersion = DeviceInfo.getSystemVersion(); // "12"
  const osName = DeviceInfo.getSystemName(); // "Android"
  const appVersion = DeviceInfo.getVersion(); // ví dụ: "1.0.3"
  const buildNumber = DeviceInfo.getBuildNumber(); // ví dụ: "7"
  const screenNameADS = useStore.getState().screenNameADS;
  const selectedChannel = useStore.getState().selectedChannel;
  console.log('appVersion', appVersion, uuid, ip);
  const payload = {
    device_id: uuid, // ví dụ lấy từ AsyncStorage
    ip_address: ip,
    platform: `${osName} ${osVersion}`,
    version: appVersion,
    screen_name: screenNameADS,
    channel: selectedChannel,
    channel_name: selectedChannel,
  };
  await AppReport(payload);

  return `${osName} ${osVersion}`;
};

const deepEqual = (obj1, obj2) => {
  if (typeof obj1 !== 'object' || typeof obj2 !== 'object')
    return obj1 === obj2;
  if (Object.keys(obj1).length !== Object.keys(obj2).length) return false;
  for (let key in obj1) {
    if (!deepEqual(obj1[key], obj2[key])) return false;
  }
  return true;
};

// Hàm gọi API để lấy danh sách quảng cáo
const getAllAdvertisements = async () => {
  const lastCheckTime = useStore.getState().lastCheckTime; // Lấy lastCheckTime từ Zustand store
  const currentMediaSchedule = useStore.getState().media_schedule;
  const currentAdvertisements = useStore.getState().advertisements;

  const params = lastCheckTime ? {lastCheckTime} : {}; // Nếu có lastCheckTime, thêm vào query params

  try {
    const response = await axios.get(`${API_URL}`, {params});
    const {data} = response;
    console.log('responseOders API');

    if (data.advertisements && data.advertisements.length > 0) {
      // Cập nhật danh sách quảng cáo vào Zustand store
      const newAdvertisements = {};
      data.advertisements.forEach((screenConfig: any) => {
        newAdvertisements[screenConfig.name_channel] =
          screenConfig.advertisements;
      });
      const newMediaSchedule = {};
      data.advertisements.forEach((screenConfig: any) => {
        newMediaSchedule[screenConfig.name_channel] = {
          media_schedule: screenConfig.media_schedule,
          media_schedule_id: screenConfig.media_schedule_id,
          next_time_slot: screenConfig.next_time_slot,
        };
      });
      const updatedMediaSchedule = {...newMediaSchedule}; // Clone object

      // if (
      //   JSON.stringify(currentAdvertisements) !==
      //   JSON.stringify(newAdvertisements)
      // ) {
      //   useStore.setState({
      //     advertisements: JSON.parse(JSON.stringify(newAdvertisements)),
      //   });
      // }
      useStore.setState({
        advertisements: JSON.parse(JSON.stringify(newAdvertisements)),
      });
      useStore.setState({
        media_schedule: JSON.parse(JSON.stringify(updatedMediaSchedule)),
      });

      // const isEqual =
      //   JSON.stringify(currentMediaSchedule) ===
      //   JSON.stringify(updatedMediaSchedule);
      // console.log('Hai object có giống nhau không?', isEqual);

      // console.log('obj1:', currentMediaSchedule['Channel new']);
      // console.log('obj2:', updatedMediaSchedule['Channel new']);

      // if (
      //   JSON.stringify(currentMediaSchedule) !==
      //   JSON.stringify(updatedMediaSchedule)
      // ) {
      //   console.log('change');
      //   useStore.setState({
      //     media_schedule: JSON.parse(JSON.stringify(updatedMediaSchedule)),
      //   });
      // }
    }

    // Cập nhật lastCheckTime mới nhất từ response vào Zustand store
    useStore.setState({lastCheckTime: data.lastCheckTime});

    return data.advertisements; // Trả về danh sách quảng cáo
  } catch (error) {
    console.error('Error fetching advertisements:', error);
    // throw error;
  }
};

// Lấy quảng cáo theo ID
const getAdvertisementById = id => {
  return axios.get(API_URL + id);
};

const getNewADSApp = id => {
  return axios.get(config.apiBaseUrl + '/newADS/' + id);
};

// api report device
const AppReport = payload => {
  return axios.post(`${config.apiBaseUrl}/health/active`, payload);
};

// Export các API dưới dạng một object để sử dụng
const AdvertisementApi = {
  getAllAdvertisements,
  getAdvertisementById,
  getNewADSApp,
  getPlatform,
};

export default AdvertisementApi;
