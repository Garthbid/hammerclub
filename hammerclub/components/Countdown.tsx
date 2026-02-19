
import React, { useState, useEffect } from 'react';

interface CountdownProps {
  endTime: string;
  className?: string;
}

export const Countdown: React.FC<CountdownProps> = ({ endTime, className = "" }) => {
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    const target = new Date(endTime).getTime();
    
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const difference = target - now;

      if (difference <= 0) {
        setTimeLeft('ENDED');
        clearInterval(interval);
        return;
      }

      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      const parts = [];
      if (hours > 0) parts.push(`${hours}h`);
      parts.push(`${minutes}m`);
      parts.push(`${seconds}s`);

      setTimeLeft(parts.join(' '));
    }, 1000);

    return () => clearInterval(interval);
  }, [endTime]);

  const isUrgent = timeLeft.includes('m') && !timeLeft.includes('h') && parseInt(timeLeft) < 60;

  return (
    <span className={`mono font-medium ${isUrgent ? 'text-red-500 animate-pulse' : 'text-emerald-400'} ${className}`}>
      {timeLeft}
    </span>
  );
};
