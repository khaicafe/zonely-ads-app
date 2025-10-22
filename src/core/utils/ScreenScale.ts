import { Dimensions, PixelRatio, Platform } from 'react-native';

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

const hScale = SCREEN_WIDTH / 1920;

const vScale = SCREEN_HEIGHT / 1080;

export function scale(size: number) {
  const newSize = size * hScale;
  if (Platform.OS === 'ios') {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  } else {
    return Math.round(PixelRatio.roundToNearestPixel(newSize)) - 1;
  }
}

export function verticalScale(size: number) {
  const newSize = size * vScale;
  if (Platform.OS === 'ios') {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  } else {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  }
}

export function moderateScale(size: number, factor = 0.5) {
  return scale(size / PixelRatio.getFontScale());
  //return size + (scale(size) - size) * factor;
}
