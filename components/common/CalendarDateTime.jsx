import React, { useState, useCallback } from 'react';
import DateTimePicker from 'react-datetime-picker';
import 'react-datetime-picker/dist/DateTimePicker.css';
import 'react-calendar/dist/Calendar.css';

function CalendarDateTime({ id, name, offset, onTimeChange, time }) {
  // offset: -1, use time passed in
  // offset: 0, use current time
  // offset: 1, use a day after
  const today = new Date();
  const adjustedTime = new Date(today);
  if (offset >= 0) {
    adjustedTime.setDate(adjustedTime.getDate() + offset);
  }

  const [value, onChange] = useState(offset < 0 ? time : adjustedTime);
  const [containerEl, setContainerEl] = useState(null);
  const containerRef = useCallback((node) => { if (node) setContainerEl(node); }, []);

  return (
    <div key={`${id}-${name}`} ref={containerRef} style={{ position: "relative" }}>
      <DateTimePicker
        onChange={(value) => { onChange(value); onTimeChange(value); }}
        value={value}
        disableClock={true}
        required={true}
        format="yyyy-MM-dd HH:mm:ss"
        {...(containerEl ? { portalContainer: containerEl } : {})}
      />
    </div>
  );
}

export default CalendarDateTime;
