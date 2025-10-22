import AsyncStorage from '@react-native-async-storage/async-storage';
import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import io from 'socket.io-client';
import Config from '../config';

const SERVER_URL = Config.WEBSOCKET_URL;
const PATH = Config.WEBSOCKET_PATH;
console.log('SERVER_URL', Config);
const USER_ID = 'ADS'; // Thay thế bằng user ID thực tế của bạn
interface SocketStore {
  isConnected: boolean;
  connectSocket: () => void;
  disconnectSocket: () => void;
  onNotification: (callback: (data: any) => void) => void;
  emitEvent: (event: string, data: any) => void;
}

export const useStore = create(
  persist(
    (set, get) => {
      let socket: any = null; // Đặt socket là biến cục bộ trong Zustand Store

      return {
        screenNameADS: null,
        setScreenNameADS: name => set({screenNameADS: name}),

        isConnected: false,
        connectSocket: () => {
          if (!socket) {
            // socket = io(SERVER_URL, {transports: ['websocket']});
            socket = io(SERVER_URL, {
              transports: ['websocket'],
              path: PATH,
            });

            socket.on('connect', () => {
              console.log('Socket connected:', socket.id);
              socket.emit('registerUser', USER_ID); // Đăng ký user
              set({isConnected: true});
            });

            socket.on('disconnect', () => {
              console.log('Socket disconnected');
              set({isConnected: false});
            });

            socket.on('connect_error', error => {
              console.log('Socket connection error:', error);
            });

            // socket.on("notification", (notification) => {
            //   console.log("Notification received:", notification);
            //   // Thêm logic xử lý sự kiện notification
            // });
          }
        },

        disconnectSocket: () => {
          if (socket) {
            socket.disconnect();
            socket = null; // Đặt lại socket thành null
            set({isConnected: false});
          }
        },

        emitEvent: (event, data) => {
          if (socket) {
            socket.emit(event, data);
          } else {
            console.error('Socket is not connected');
          }
        },

        onNotification: callback => {
          if (socket) {
            socket.on('notification', callback);
          } else {
            console.log('Socket is not connected');
          }
        },

        selectedChannel: null, // Channel mặc định khi chưa chọn
        setSelectedChannel: channel => set({selectedChannel: channel}),
        clearChannel: () => set({selectedChannel: null}),

        lastCheckTime: null, // Ban đầu `lastCheckTime` là null
        setLastCheckTime: time => set({lastCheckTime: time}), // Hàm để cập nhật lastCheckTime

        advertisements: {}, // Lưu trữ danh sách quảng cáo theo channel
        setAdvertisements: newAdvertisements =>
          set({advertisements: newAdvertisements}), // Cập nhật danh sách quảng cáo

        media_schedule: {},
        setMedia_schedule: newAdvertisements =>
          set({media_schedule: newAdvertisements}), // Cập nhật danh sách quảng cáo
      };
    },
    {
      name: 'Avik',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => state => {
        if (state) {
          state.lastCheckTime = null;
        }
      },
    },
  ),
);
