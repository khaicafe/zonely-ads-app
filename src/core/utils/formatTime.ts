

export function formatDateTime (dateString) {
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
      }
  