import React from 'react';
import {TouchableOpacity, View} from 'react-native';
import {SwiperFlatList} from 'react-native-swiper-flatlist';
// import Colors from '../../theme/Colors';
import {StyleSheet} from 'react-native';
import config from '../../config';
import {widthDevice} from '../../core/utils/DataFormatter';
import {scale, verticalScale} from '../../core/utils/ScreenScale';
import {Colors} from '../../theme/theme';
import Images from '../Images/Images';
const apiBaseUrl = config.apiBaseUrl;

const Swipers = ({data, func}) => {
  return (
    <View style={styles.container}>
      <SwiperFlatList
        autoplayLoop={true}
        index={0}
        // showsButtons={false}
        autoplay={true}
        autoplayDelay={4}
        showPagination={true}
        paginationStyleItemActive={{
          backgroundColor: Colors.buttonTextColor,
          width: 5,
          height: 5,
        }}
        paginationStyleItemInactive={{
          backgroundColor: '#D9D9D9',
          width: 5,
          height: 5,
        }}>
        {data &&
          data.map((banner, index) => {
            return (
              <View key={banner.id}>
                <TouchableOpacity
                  activeOpacity={1}
                  key={index}
                  style={styles.slide}
                  onPress={() => func}>
                  <Images
                    // resizeMode="cover"
                    resizeMode="center"
                    style={styles.image}
                    source={{uri: apiBaseUrl + banner?.image_link}}
                    errorImage={undefined}
                    styleContainer={undefined} // source={banner.image}
                  />
                </TouchableOpacity>
              </View>
            );
          })}
      </SwiperFlatList>
    </View>
  );
};

export default Swipers;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  containerStyle: {
    borderRadius: 15,
    overflow: 'hidden',
  },
  contentContainerStyle: {
    borderRadius: 15,
  },

  dot: {
    backgroundColor: '#D9D9D9',
    width: scale(7),
    height: verticalScale(7),
    borderRadius: 11,
    marginLeft: scale(4),
    marginRight: scale(4),
    marginBottom: verticalScale(-30),
  },
  active_dot: {
    width: scale(7),
    height: verticalScale(7),
    borderRadius: 11,
    marginLeft: scale(4),
    marginRight: scale(4),
    backgroundColor: Colors.buttonTextColor,
    marginBottom: verticalScale(-30),
  },
  slide: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderRadius: 15,
    width: widthDevice,
    // height: widthDevice,
  },
  image: {
    // height: heightDevice * 0.15,
    // width: widthDevice * 0.95,
    marginTop: 0,
    marginLeft: 0,
    borderRadius: 15,
    width: '100%',
    height: '100%',
  },
});
