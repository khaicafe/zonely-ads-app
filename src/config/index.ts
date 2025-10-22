import Config from 'react-native-config';

let config = {};
if (Config.API_BASE_URL) {
  config = {
    apiBaseUrl: Config.API_BASE_URL,
    BaseUrl: Config.BASE_URL,
    WEBSOCKET_URL: Config.WEBSOCKET_URL,
    WEBSOCKET_PATH: Config.WEBSOCKET_PATH,
  };
} else {
  config = {
    // apiBaseUrl: 'http://localhost:8080/api',
    // BaseUrl: 'http://localhost:8080/api',
    // WEBSOCKET_URL: 'http://localhost:8080/',
    // WEBSOCKET_PATH: '/api/socket-io/',

    // API_BASE_URL: 'https://api.avik.tech/api',
    // BASE_URL: 'https://api.avik.tech/api',
    // WEBSOCKET_URL: 'https://api.avik.tech',
    // WEBSOCKET_PATH: '/api/socket-io',

    API_BASE_URL: 'https://api.zonely.ca/api',
    BASE_URL: 'https://api.zonely.ca/api',
    WEBSOCKET_URL: 'https://api.zonely.ca',
    WEBSOCKET_PATH: '/api/socket-io',
  };
}
export default config;
