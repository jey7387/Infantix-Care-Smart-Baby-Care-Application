export interface AgeBreakdown {
  years: number;
  months: number;
  weeks: number;
  days: number;
  totalDays: number;
}

export function calculateAge(dob: Date): AgeBreakdown {
  const now = new Date();
  const birthDate = new Date(dob);
  
  let years = now.getFullYear() - birthDate.getFullYear();
  let months = now.getMonth() - birthDate.getMonth();
  let days = now.getDate() - birthDate.getDate();

  if (days < 0) {
    months--;
    const lastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += lastMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  // Calculate total days
  const diffTime = now.getTime() - birthDate.getTime();
  const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  // Calculate weeks
  const weeks = Math.floor(totalDays / 7);

  return {
    years,
    months,
    weeks,
    days: totalDays % 7,
    totalDays,
  };
}

export function formatAge(age: AgeBreakdown): string {
  if (age.totalDays < 7) {
    return `${age.totalDays} ${age.totalDays === 1 ? 'day' : 'days'} old`;
  } else if (age.totalDays < 30) {
    return `${age.weeks} ${age.weeks === 1 ? 'week' : 'weeks'} old`;
  } else if (age.totalDays < 365) {
    const monthsText = age.months > 0 
      ? `${age.months} ${age.months === 1 ? 'month' : 'months'}`
      : '';
    const weeksText = age.weeks % 4 > 0 
      ? ` ${age.weeks % 4} ${(age.weeks % 4) === 1 ? 'week' : 'weeks'}`
      : '';
    return (monthsText + weeksText).trim() || 'Less than a month';
  } else {
    const yearsText = `${age.years} ${age.years === 1 ? 'year' : 'years'}`;
    const monthsText = age.months > 0 
      ? ` ${age.months} ${age.months === 1 ? 'month' : 'months'}`
      : '';
    return (yearsText + monthsText).trim();
  }
}

