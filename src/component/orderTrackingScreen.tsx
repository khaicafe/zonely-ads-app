import React, {useCallback, useEffect, useState} from 'react';
import {
  Alert,
  BackHandler,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
// import {KeyboardExtendedView} from 'react-native-external-keyboard';
// import BaristaAPI from '../api/BaristaAPI';
import {moderateScale, scale, verticalScale} from '../core/utils/ScreenScale';
import {useStore} from '../store/store';
import {COLORS, FONTFAMILY, FONTSIZE, SPACING} from '../theme/theme';

const OrderTrackingScreen = ({data}: any) => {
  const OrderDetails = useStore(state => state.OrderDetails);
  const [dataReady, setDataReady] = useState([]); // Dữ liệu ảnh cho đơn hàng
  const [dataOrderProgress, setDataOrderProgress] = useState([]); // Chỉ mục ảnh hiện tại

  const [timers, setTimers] = useState({}); // Quản lý thời gian đếm ngược cho từng đơn hàng
  const [completedOrders, setCompletedOrders] = useState([]); // Lưu danh sách các order đã xử lý

  useEffect(() => {
    // Function to handle back button press
    const backAction = () => {
      Alert.alert('Exit App', 'Are you sure you want to exit?', [
        {
          text: 'Cancel',
          onPress: () => null,
          style: 'cancel',
        },
        {
          text: 'Yes',
          onPress: () => BackHandler.exitApp(),
        },
      ]);
      return true; // Prevents default behavior (going back)
    };

    // Adding the event listener
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    // Cleanup listener on unmount
    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    setDataReady(data?.filter(order => order.status === 'Ready')); // Cập nhật dữ liệu khi props thay đổi
    setDataOrderProgress(
      data?.filter(
        order => order.status !== 'Ready' && order.status !== 'Finish',
      ),
    );
    // Reset chỉ mục ảnh về 0 khi dữ liệu thay đổi
  }, [data]);

  const formatDateTime = dateString => {
    const date = new Date(dateString);

    // Định dạng ngày kiểu Canada (dd/MM/yyyy)
    const formattedDate = date.toLocaleDateString('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });

    // Định dạng thời gian theo kiểu 24 giờ
    const formattedTime = date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    // Trả về định dạng hoàn chỉnh ngày và giờ
    return `${formattedDate} ${formattedTime}`;
  };

  const RenderListItem = useCallback(
    ({item, index}: any) => {
      const textModifier = selectedModifiers => {
        if (selectedModifiers && selectedModifiers.length > 0) {
          return (
            ', ' +
            selectedModifiers
              .map(modifier => {
                if (modifier.options && modifier.options.length > 0) {
                  return modifier.options.map(option => option.name).join(', ');
                }
                return null;
              })
              .filter(item => item !== null)
              .join(', ')
          );
        }
        return '';
      };

      return (
        <>
          <Text style={styles.textCustom}>
            {item.quantity} x {item.name} {'- '}
            <RenderListItemOption item={item} />
            {textModifier(item.selectedModifiers)}
          </Text>
        </>
      );
    },
    [OrderDetails],
  );

  const RenderListItemOption = useCallback(
    ({item}: any) => {
      return (
        <Text>
          {item.selectedOptions &&
            item.selectedOptions.length > 0 &&
            item.selectedOptions.map((temp, tempIndex) => (
              <Text key={tempIndex}>
                {temp.options
                  .filter(option => option.default === true)
                  .map((option, optionIndex) => (
                    <Text key={optionIndex} style={styles.textCustom}>
                      {temp.name}
                      {', '}
                      <Text style={styles.textCustom}>{option.name}</Text>
                    </Text>
                  ))}
              </Text>
            ))}
        </Text>
      );
    },
    [OrderDetails],
  );

  const renderOrderItem = ({item, index}) => {
    const remainingTime = timers[item.ID] || 180; // Lấy thời gian còn lại, mặc định 120 giây

    return (
      <TouchableOpacity style={[styles.orderCardSub]}>
        {/* Bố trí 3 Text thành 3 cột với tỷ lệ 2:3:5 */}
        <View style={styles.row}>
          <Text style={[styles.columnText, {flex: 3, textAlign: 'center'}]}>
            {formatDateTime(item.CreatedAt)} {/* Sử dụng hàm formatDateTime */}
          </Text>
          <Text style={[styles.columnText, {flex: 3, textAlign: 'center'}]}>
            {item.user_name}
          </Text>
          <Text style={[styles.columnText, {flex: 2, textAlign: 'center'}]}>
            {item.order_type}
          </Text>
          <View style={[styles.columnText, {flex: 6}]}>
            {item.order_details.map((items, index) => (
              <RenderListItem item={items} key={`item-${index}`} />
            ))}
            {/* Kiểm tra nếu item.ID có trong danh sách completedOrders */}
            {completedOrders.includes(item.ID) && (
              <Text style={styles.timerText}>
                Time remaining: {remainingTime} seconds
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <>
      <View style={styles.containerSub}>
        <View style={styles.leftSection}>
          <View style={styles.appBar}>
            <Text style={styles.title}>Orders in Progress</Text>
            <Text style={styles.title}>({dataOrderProgress.length})</Text>
          </View>
          <FlatList
            ListEmptyComponent={
              <View style={styles.EmptyListContainer}>
                <Text style={styles.CategoryText}>No Order Available</Text>
              </View>
            }
            data={dataOrderProgress}
            keyExtractor={item => item.ID.toString()}
            renderItem={renderOrderItem}
          />
        </View>
        <View style={[styles.rightSection, {marginBottom: scale(50)}]}>
          <View style={styles.appBar}>
            <Text style={styles.title}>Order is ready</Text>
            <Text style={styles.title}>({dataReady.length})</Text>
          </View>
          <FlatList
            ListEmptyComponent={
              <View style={styles.EmptyListContainer}>
                <Text style={styles.CategoryText}>No Order Available</Text>
              </View>
            }
            data={dataReady}
            keyExtractor={item => item.ID.toString()}
            renderItem={renderOrderItem}
          />
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  EmptyListContainer: {
    width: scale(Dimensions.get('window').width - SPACING.space_30 * 2),
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.space_36 * 3.6),
  },
  CategoryText: {
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: moderateScale(FONTSIZE.size_16, 1),
    color: COLORS.primaryLightGreyHex,
    marginBottom: verticalScale(SPACING.space_4),
  },
  containerSub: {
    flex: 1,
    flexDirection: 'row',
    gap: scale(10),
    backgroundColor: COLORS.GRAY_LIGHT,
  },
  leftSection: {
    width: '50%',
    paddingHorizontal: scale(10),
    backgroundColor: COLORS.GRAY_LIGHT,
  },
  rightSection: {
    width: '50%',
    paddingBottom: scale(10),
    // marginHorizontal: scale(10),
    backgroundColor: COLORS.GRAY_LIGHT,
    justifyContent: 'flex-start',
  },
  timerText: {
    marginTop: scale(10),
    fontSize: moderateScale(36),
    color: 'red',
    textAlign: 'right',
  },
  rowTitle: {
    flexDirection: 'row', // Hiển thị theo hàng ngang
    justifyContent: 'space-between', // Chia đều các cột
    // backgroundColor: COLORS.PLACEHOLDER_COLOR,
    paddingHorizontal: scale(40),
    // margin: 10,
    borderRadius: scale(30),
    // elevation: 2,
  },
  row: {
    flexDirection: 'row', // Hiển thị theo hàng ngang
    justifyContent: 'space-between', // Chia đều các cột
    alignItems: 'center', //
  },
  columnText: {
    paddingHorizontal: scale(20), // Thêm khoảng cách giữa các cột
    textAlign: 'left', // Canh trái cho text
    color: 'black',
  },
  fullText: {
    flex: 1,
    flexWrap: 'wrap',
  },
  textCustom: {
    color: COLORS.BLACK,
    marginBottom: 4,
  },
  text: {
    color: 'black',
  },
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  appBar: {
    padding: scale(35),
    gap: 5,
    backgroundColor: COLORS.BLUE,
    alignItems: 'center',
    flexDirection: 'row', // Hiển thị theo hàng ngang
    justifyContent: 'center', // Chia đều các cột
  },
  title: {
    color: '#fff',
    fontSize: moderateScale(40),
    fontWeight: 'bold',
    textAlign: 'center',
  },
  orderCard: {
    backgroundColor: '#fff',

    marginTop: scale(10),
    marginHorizontal: scale(10),
    borderRadius: scale(35),
    elevation: 2,
  },
  orderCardSub: {
    backgroundColor: '#fff',

    marginTop: scale(20),
    marginHorizontal: scale(10),
    borderRadius: scale(30),
    elevation: 2,
    padding: scale(20),
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: scale(20),
    margin: scale(60),
    borderRadius: scale(30),
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: scale(40),
  },
});

export default OrderTrackingScreen;
