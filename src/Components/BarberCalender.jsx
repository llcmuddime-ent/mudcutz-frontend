import React, { useState } from 'react';

const BarberCalender = ({ user, theme = 'dark' }) => {
  const [selectedDate, setSelectedDate] = useState(null);

  return (
    <div className="barber-calender">
      <h1>Barber Calendar</h1>
      {/* Calendar content will go here */}
    </div>
  );
};

export default BarberCalender;
