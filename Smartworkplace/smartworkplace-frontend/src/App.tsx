import { useEffect } from 'react';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import Home from './pages/Home';
import signalRService from './services/signalrService';

function App() {
  useEffect(() => {
    // Kết nối SignalR khi app khởi động
    signalRService.startConnection();

    return () => {
      signalRService.stopConnection();
    };
  }, []);

  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          colorPrimary: '#1890ff',
          borderRadius: 6,
        },
      }}
    >
      <Home />
    </ConfigProvider>
  );
}

export default App;