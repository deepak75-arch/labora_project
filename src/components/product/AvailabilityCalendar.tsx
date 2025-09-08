'use client';

import { useState, useEffect } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

interface AvailabilityCalendarProps {
  bookedDates: string[];
  selectedDates: { start: Date | null; end: Date | null };
  onDateSelect: (dates: { start: Date | null; end: Date | null }) => void;
}

const AvailabilityCalendar = ({ 
  bookedDates, 
  selectedDates, 
  onDateSelect 
}: AvailabilityCalendarProps) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectingStart, setSelectingStart] = useState(true);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Convert booked dates to Date objects for easier comparison
  const bookedDateObjects = bookedDates.map(date => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const isDateBooked = (date: Date) => {
    return bookedDateObjects.some(bookedDate => 
      bookedDate.getTime() === date.getTime()
    );
  };

  const isDateInPast = (date: Date) => {
    return date < today;
  };

  const isDateSelected = (date: Date) => {
    if (!selectedDates.start && !selectedDates.end) return false;
    
    if (selectedDates.start && selectedDates.end) {
      return date >= selectedDates.start && date <= selectedDates.end;
    }
    
    if (selectedDates.start) {
      return date.getTime() === selectedDates.start.getTime();
    }
    
    return false;
  };

  const isDateSelectable = (date: Date) => {
    return !isDateInPast(date) && !isDateBooked(date);
  };

  const handleDateClick = (date: Date) => {
    if (!isDateSelectable(date)) return;

    if (selectingStart || !selectedDates.start) {
      // Selecting start date
      onDateSelect({ start: date, end: null });
      setSelectingStart(false);
    } else {
      // Selecting end date
      if (date < selectedDates.start) {
        // If clicked date is before start, make it the new start
        onDateSelect({ start: date, end: selectedDates.start });
      } else {
        // Check if there are any booked dates between start and end
        const hasBookedDatesBetween = bookedDateObjects.some(bookedDate => 
          bookedDate > selectedDates.start! && bookedDate < date
        );
        
        if (hasBookedDatesBetween) {
          // Reset selection if there are booked dates in between
          onDateSelect({ start: date, end: null });
          setSelectingStart(false);
        } else {
          onDateSelect({ start: selectedDates.start, end: date });
          setSelectingStart(true);
        }
      }
    }
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      if (direction === 'prev') {
        newMonth.setMonth(prev.getMonth() - 1);
      } else {
        newMonth.setMonth(prev.getMonth() + 1);
      }
      return newMonth;
    });
  };

  const formatMonth = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const days = getDaysInMonth(currentMonth);
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="w-full">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigateMonth('prev')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronLeftIcon className="h-5 w-5 text-gray-600" />
        </button>
        
        <h3 className="text-lg font-semibold text-gray-900">
          {formatMonth(currentMonth)}
        </h3>
        
        <button
          onClick={() => navigateMonth('next')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronRightIcon className="h-5 w-5 text-gray-600" />
        </button>
      </div>

      {/* Week Days Header */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map(day => (
          <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((date, index) => {
          if (!date) {
            return <div key={index} className="aspect-square" />;
          }

          const isBooked = isDateBooked(date);
          const isPast = isDateInPast(date);
          const isSelected = isDateSelected(date);
          const isSelectable = isDateSelectable(date);

          let cellClasses = "aspect-square flex items-center justify-center text-sm font-medium rounded-lg cursor-pointer transition-colors ";
          
          if (isPast) {
            cellClasses += "text-gray-300 cursor-not-allowed ";
          } else if (isBooked) {
            cellClasses += "text-red-400 bg-red-50 cursor-not-allowed ";
          } else if (isSelected) {
            if (selectedDates.start && selectedDates.end) {
              if (date.getTime() === selectedDates.start.getTime() || date.getTime() === selectedDates.end.getTime()) {
                cellClasses += "bg-blue-600 text-white ";
              } else {
                cellClasses += "bg-blue-100 text-blue-800 ";
              }
            } else {
              cellClasses += "bg-blue-600 text-white ";
            }
          } else if (isSelectable) {
            cellClasses += "text-gray-900 hover:bg-blue-50 hover:text-blue-600 ";
          } else {
            cellClasses += "text-gray-400 cursor-not-allowed ";
          }

          return (
            <button
              key={index}
              onClick={() => handleDateClick(date)}
              disabled={!isSelectable}
              className={cellClasses}
              title={
                isPast ? 'Past date' :
                isBooked ? 'Already booked' :
                isSelected ? 'Selected' :
                'Available'
              }
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      {/* Selection Info */}
      <div className="mt-4 text-sm text-gray-600">
        {selectedDates.start && selectedDates.end ? (
          <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
            <span>
              <strong>Selected:</strong> {selectedDates.start.toLocaleDateString()} - {selectedDates.end.toLocaleDateString()}
            </span>
            <span className="font-medium text-blue-600">
              {Math.ceil((selectedDates.end.getTime() - selectedDates.start.getTime()) / (1000 * 60 * 60 * 24)) + 1} days
            </span>
          </div>
        ) : selectedDates.start ? (
          <div className="p-3 bg-blue-50 rounded-lg">
            <span><strong>Start:</strong> {selectedDates.start.toLocaleDateString()}</span>
            <br />
            <span className="text-blue-600">Now select end date</span>
          </div>
        ) : (
          <div className="p-3 bg-gray-50 rounded-lg">
            Select your rental start date
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-600 rounded"></div>
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-50 border border-red-200 rounded"></div>
          <span>Booked</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-gray-100 rounded"></div>
          <span>Available</span>
        </div>
      </div>
    </div>
  );
};

export default AvailabilityCalendar;
