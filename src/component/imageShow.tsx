import React, {useEffect, useRef, useState} from 'react';
import {Animated, Image, StyleSheet, Text} from 'react-native';
import config from '../config';

// const apiBaseUrl = config.apiBaseUrl;

const apiBaseUrl = 'https://api.avik.tech/api';
console.log(apiBaseUrl);

const LuxuryImageSlider = ({data}) => {
  const [imagedata, setImagedata] = useState(data); // Sử dụng props data để khởi tạo imagedata
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current; // Animation fade cho hình ảnh

  // Cập nhật imagedata khi props data thay đổi
  useEffect(() => {
    setImagedata(data); // Cập nhật dữ liệu khi props thay đổi
    setCurrentImageIndex(0); // Reset chỉ mục ảnh về 0 khi dữ liệu thay đổi
  }, [data]);

  useEffect(() => {
    // Thiết lập vòng lặp chuyển ảnh mỗi 10 giây
    const interval = setInterval(() => {
      fadeOutAndIn();
      setCurrentImageIndex(prevIndex => (prevIndex + 1) % imagedata.length);
    }, 60000); // 60000 milliseconds = 60 seconds

    // Dọn dẹp interval khi component bị hủy
    return () => clearInterval(interval);
  }, [imagedata]);

  useEffect(() => {
    console.log(
      'check image',
      // apiBaseUrl + imagedata[currentImageIndex]?.image_link,
      data,
    );
  }, [currentImageIndex]);

  // Hàm fade out và fade in để chuyển đổi hình ảnh
  const fadeOutAndIn = () => {
    // Fade out hình ảnh hiện tại
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      // Khi fade out xong, đổi hình ảnh và fade in lại
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  };
  return (
    <>
      {imagedata && imagedata.length > 0 ? (
        <Animated.Image
          source={{
            uri: apiBaseUrl + imagedata[currentImageIndex]?.image_link,
          }}
          style={[styles.image, {opacity: fadeAnim}]} // Áp dụng animation fade
          resizeMode="contain" // Thay đổi resizeMode để kiểm tra hiển thị
        />
      ) : (
        // <Image
        //   source={{uri: apiBaseUrl + imagedata[currentImageIndex]?.image_link}}
        //   style={{width: '100%', height`: '100%'}}
        //   resizeMode="contain"
        // />
        <Text style={styles.errorText}>No images available</Text>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  errorText: {
    color: 'Black',
    fontSize: 18,
    fontWeight: 'bold',
  },

  image: {
    width: '100%',
    height: '100%',
  },
});

export default LuxuryImageSlider;
