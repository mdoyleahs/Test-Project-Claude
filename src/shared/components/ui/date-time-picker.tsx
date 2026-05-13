import React, { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Calendar } from '@/shared/components/ui/calendar';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { CalendarIcon, Clock } from 'lucide-react';
import { format } from 'date-fns';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover';
import { cn } from '@/shared/lib/utils';

interface DateTimePickerProps {
  onSelect: (date: Date) => void;
  value?: Date;
  minDate?: Date;
  className?: string;
}

export const DateTimePicker: React.FC<DateTimePickerProps> = ({
  onSelect,
  value,
  minDate = new Date(),
  className,
}) => {
  const [date, setDate] = useState<Date | undefined>(value);
  const [time, setTime] = useState<string>(
    value ? format(value, 'HH:mm') : '12:00'
  );

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      setDate(selectedDate);
      updateDateTime(selectedDate, time);
    }
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    setTime(newTime);
    if (date) {
      updateDateTime(date, newTime);
    }
  };

  const updateDateTime = (selectedDate: Date, selectedTime: string) => {
    const [hours, minutes] = selectedTime.split(':').map(Number);
    const newDate = new Date(selectedDate);
    newDate.setHours(hours, minutes, 0, 0);
    onSelect(newDate);
  };

  return (
    <div className={cn('space-y-4', className)}>
      <div className="space-y-2">
        <Label>Date</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'w-full justify-start text-left font-normal',
                !date && 'text-muted-foreground'
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date ? format(date, 'PPP') : 'Pick a date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={date}
              onSelect={handleDateSelect}
              disabled={(date) => date < minDate}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="space-y-2">
        <Label htmlFor="time">Time</Label>
        <div className="relative">
          <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="time"
            type="time"
            value={time}
            onChange={handleTimeChange}
            className="pl-10"
          />
        </div>
      </div>

      {date && (
        <div className="p-3 bg-muted rounded-lg">
          <p className="text-sm text-muted-foreground">Scheduled for:</p>
          <p className="font-medium">
            {format(
              new Date(
                date.setHours(
                  parseInt(time.split(':')[0]),
                  parseInt(time.split(':')[1])
                )
              ),
              'PPP p'
            )}
          </p>
        </div>
      )}
    </div>
  );
};