/**
 * Utility functions for checking mentor availability
 */

export interface AvailabilityWindow {
  days: number[]; // 0 = Sunday, 1 = Monday, etc.
  startHour: number;
  endHour: number;
  timezone?: string;
}

/**
 * Parse common availability formats
 * Examples:
 * - "Weekdays 9AM-5PM"
 * - "Monday-Friday 9:00-17:00"
 * - "Mon-Fri 9-5"
 * - "Available 24/7"
 */
export function parseAvailability(availabilityStr: string): AvailabilityWindow | null {
  if (!availabilityStr) return null;
  
  const lower = availabilityStr.toLowerCase();
  
  // Check for 24/7 availability
  if (lower.includes('24/7') || lower.includes('always') || lower.includes('anytime')) {
    return {
      days: [0, 1, 2, 3, 4, 5, 6],
      startHour: 0,
      endHour: 24
    };
  }
  
  // Extract days
  let days: number[] = [];
  if (lower.includes('weekday') || lower.includes('monday-friday') || lower.includes('mon-fri')) {
    days = [1, 2, 3, 4, 5]; // Monday to Friday
  } else if (lower.includes('weekend')) {
    days = [0, 6]; // Sunday and Saturday
  } else if (lower.includes('everyday') || lower.includes('daily')) {
    days = [0, 1, 2, 3, 4, 5, 6];
  } else {
    // Default to weekdays if no specific mention
    days = [1, 2, 3, 4, 5];
  }
  
  // Extract hours using regex
  const timePattern = /(\d{1,2})(?::?(\d{2}))?\s*(am|pm)?[\s-]*(?:to|-)?\s*(\d{1,2})(?::?(\d{2}))?\s*(am|pm)?/i;
  const match = availabilityStr.match(timePattern);
  
  if (match) {
    let startHour = parseInt(match[1]);
    const startMinute = match[2] ? parseInt(match[2]) : 0;
    const startPeriod = match[3]?.toLowerCase();
    
    let endHour = parseInt(match[4]);
    const endMinute = match[5] ? parseInt(match[5]) : 0;
    const endPeriod = match[6]?.toLowerCase();
    
    // Convert to 24-hour format
    if (startPeriod === 'pm' && startHour !== 12) startHour += 12;
    if (startPeriod === 'am' && startHour === 12) startHour = 0;
    if (endPeriod === 'pm' && endHour !== 12) endHour += 12;
    if (endPeriod === 'am' && endHour === 12) endHour = 0;
    
    return {
      days,
      startHour,
      endHour
    };
  }
  
  // If we can't parse, assume standard business hours on weekdays
  return {
    days: [1, 2, 3, 4, 5],
    startHour: 9,
    endHour: 17
  };
}

/**
 * Check if a mentor is currently available based on their availability string
 */
export function isMentorAvailable(availabilityStr: string): boolean {
  const window = parseAvailability(availabilityStr);
  if (!window) return false;
  
  const now = new Date();
  const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const currentHour = now.getHours();
  
  // Check if current day is in available days
  if (!window.days.includes(currentDay)) {
    return false;
  }
  
  // Check if current hour is within available hours
  return currentHour >= window.startHour && currentHour < window.endHour;
}

/**
 * Get a human-readable description of when the mentor will be available next
 */
export function getNextAvailability(availabilityStr: string): string {
  const window = parseAvailability(availabilityStr);
  if (!window) return 'Availability not specified';
  
  if (isMentorAvailable(availabilityStr)) {
    return 'Available now';
  }
  
  const now = new Date();
  const currentDay = now.getDay();
  const currentHour = now.getHours();
  
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  // If today is in available days but outside hours
  if (window.days.includes(currentDay)) {
    if (currentHour < window.startHour) {
      return `Available today at ${formatHour(window.startHour)}`;
    }
  }
  
  // Find next available day
  for (let i = 1; i <= 7; i++) {
    const nextDay = (currentDay + i) % 7;
    if (window.days.includes(nextDay)) {
      return `Next available: ${dayNames[nextDay]} at ${formatHour(window.startHour)}`;
    }
  }
  
  return 'Schedule not available';
}

function formatHour(hour: number): string {
  if (hour === 0) return '12:00 AM';
  if (hour === 12) return '12:00 PM';
  if (hour < 12) return `${hour}:00 AM`;
  return `${hour - 12}:00 PM`;
}
