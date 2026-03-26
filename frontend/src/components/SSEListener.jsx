import { useEffect } from 'react';

export default function SSEListener({ onPixelUpdate, onInit }) {
  useEffect(() => {
    const eventSource = new EventSource('/api/events');

    eventSource.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);

        // Initial grid — backend sends array of pixels
        if (Array.isArray(data)) {
          onInit(data);
        } else if (data.x !== undefined && data.y !== undefined && data.color) {
          // Single pixel update
          onPixelUpdate(data.x, data.y, data.color);
        }
      } catch (err) {
        console.error('SSE parse error:', err);
      }
    };

    eventSource.onerror = (err) => {
      console.error('SSE connection error:', err);
    };

    return () => {
      eventSource.close();
    };
  }, [onPixelUpdate, onInit]);

  return null;
}
