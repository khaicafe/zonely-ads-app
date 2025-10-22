import Video from 'react-native-video';
import FastImage from 'react-native-fast-image';
import config from '../config';
import React, {useEffect, useState, useCallback} from 'react';
import {View, Text} from 'react-native';

const apiBaseUrl = config.apiBaseUrl;

const MediaScheduleScreen = ({media}) => {
  console.log('check media', media);

  const [mediaList, setMediaList] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [nextTimeSlot, setNextTimeSlot] = useState(null);

  // 🔹 Fetch dữ liệu media schedule từ API hoặc props
  const fetchMediaSchedule = useCallback(() => {
    if (!media || !media.media_schedule) return;

    setMediaList(media.media_schedule);
    setNextTimeSlot(media.next_time_slot || null);
    setCurrentIndex(0); // Reset về ảnh đầu tiên khi có dữ liệu mới
  }, [media]);

  // ✅ Gọi `fetchMediaSchedule` khi component mount hoặc `media` thay đổi
  useEffect(() => {
    fetchMediaSchedule();
  }, [fetchMediaSchedule]);

  // ✅ Chuyển sang ảnh kế tiếp dựa trên Duration
  useEffect(() => {
    if (!mediaList.length) return;

    const {Duration} = mediaList[currentIndex] || {Duration: 5};
    const timeout = setTimeout(() => {
      setCurrentIndex(prevIndex =>
        prevIndex + 1 < mediaList.length ? prevIndex + 1 : 0,
      );
    }, Duration * 1000);

    return () => clearTimeout(timeout);
  }, [currentIndex, mediaList]);

  // ✅ Tạo job đợi đến `nextTimeSlot` để fetch dữ liệu mới
  useEffect(() => {
    const scheduleFetch = async () => {
      console.log('lich: ', media);
      if (!nextTimeSlot) {
        console.log('⏳ Không có nextTimeSlot, không đặt hẹn giờ.');
        return;
      }

      const now = new Date();

      // ✅ Lấy phần `startTime` từ `nextTimeSlot` (Ví dụ: "00:00-23:59" -> "00:00")
      const startTime = nextTimeSlot.split('-')[0]; // Lấy giờ bắt đầu
      const [startHour, startMinute] = startTime.split(':').map(Number);

      // ✅ Tạo thời gian chạy kế tiếp
      const nextFetchTime = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        startHour,
        startMinute,
        0,
      );

      let delay = nextFetchTime - now;
      if (delay < 0) delay += 24 * 60 * 60 * 1000; // 🔹 Nếu đã qua giờ, chờ đến ngày kế tiếp

      // ✅ Hàm chuyển đổi sang định dạng 24h
      const formatTime24h = date =>
        date.toLocaleTimeString('en-GB', {hour12: false});

      console.log('🕒 Thời gian hiện tại:', formatTime24h(now));
      console.log('⏭️ nextTimeSlot:', nextTimeSlot);
      console.log('📅 Thời gian fetch kế tiếp:', formatTime24h(nextFetchTime));
      console.log('⌛ Delay trước khi fetch:', delay / 1000 / 60, 'phút');

      // ✅ Đặt `setTimeout` để fetch data đúng giờ
      const job = setTimeout(async () => {
        fetchMediaSchedule(); // 🔹 Bọc trong async function
        console.log('timer');
      }, delay);

      return () => {
        console.log('❌ Đã clear timeout job trước đó.');
        clearTimeout(job);
      };
    };

    scheduleFetch();
  }, [nextTimeSlot, fetchMediaSchedule]);

  // ✅ Kiểm tra dữ liệu trước khi render
  if (!mediaList.length) {
    return (
      <Text style={{textAlign: 'center', fontSize: 16, color: '#777'}}>
        No media available
      </Text>
    );
  }

  return (
    <>
      {mediaList[currentIndex]?.media_type === 'video' ? (
        <Video
          source={{
            uri: `${apiBaseUrl}${mediaList[currentIndex]?.mediaItem}`,
          }}
          style={{width: '100%', height: '100%'}}
          resizeMode="contain"
          controls={false}
          repeat
        />
      ) : (
        <FastImage
          style={{width: '100%', height: '100%'}}
          source={{
            uri: `${apiBaseUrl}${mediaList[currentIndex]?.mediaItem}`,
            priority: FastImage.priority.high,
          }}
          resizeMode={FastImage.resizeMode.cover}
        />
      )}
    </>
  );
};

export default MediaScheduleScreen;
