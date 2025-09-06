/**
 * 日付フォーマッターユーティリティ
 * 日付の表示形式を統一し、相対時間表示を提供
 */

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(d.getTime())) {
    return '無効な日付';
  }
  
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(d.getTime())) {
    return '無効な日付';
  }
  
  const dateStr = formatDate(d);
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  
  return `${dateStr} ${hours}:${minutes}`;
}

export function getRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(d.getTime())) {
    return '無効な日付';
  }
  
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours > 0) {
      return `${diffHours}時間後`;
    } else if (diffHours < 0) {
      return `${Math.abs(diffHours)}時間前`;
    } else {
      return '今';
    }
  } else if (diffDays > 0) {
    if (diffDays === 1) {
      return '明日';
    } else if (diffDays <= 7) {
      return `${diffDays}日後`;
    } else if (diffDays <= 30) {
      const weeks = Math.floor(diffDays / 7);
      return `${weeks}週間後`;
    } else {
      const months = Math.floor(diffDays / 30);
      return `${months}ヶ月後`;
    }
  } else {
    if (diffDays === -1) {
      return '昨日';
    } else if (diffDays >= -7) {
      return `${Math.abs(diffDays)}日前`;
    } else if (diffDays >= -30) {
      const weeks = Math.floor(Math.abs(diffDays) / 7);
      return `${weeks}週間前`;
    } else {
      const months = Math.floor(Math.abs(diffDays) / 30);
      return `${months}ヶ月前`;
    }
  }
}

export function getExpirationStatus(expirationDate: string | Date | undefined): {
  status: 'expired' | 'warning' | 'ok' | 'unknown';
  message: string;
  daysRemaining?: number;
} {
  if (!expirationDate) {
    return {
      status: 'unknown',
      message: '期限未設定',
    };
  }
  
  const d = typeof expirationDate === 'string' ? new Date(expirationDate) : expirationDate;
  
  if (isNaN(d.getTime())) {
    return {
      status: 'unknown',
      message: '無効な期限',
    };
  }
  
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) {
    return {
      status: 'expired',
      message: '期限切れ',
      daysRemaining: diffDays,
    };
  } else if (diffDays === 0) {
    return {
      status: 'warning',
      message: '本日期限',
      daysRemaining: 0,
    };
  } else if (diffDays <= 7) {
    return {
      status: 'warning',
      message: `あと${diffDays}日`,
      daysRemaining: diffDays,
    };
  } else {
    return {
      status: 'ok',
      message: formatDate(d),
      daysRemaining: diffDays,
    };
  }
}

export function isExpiringSoon(expirationDate: string | Date | undefined, warningDays: number = 7): boolean {
  const status = getExpirationStatus(expirationDate);
  return status.status === 'expired' || 
         (status.status === 'warning' && (status.daysRemaining ?? Infinity) <= warningDays);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}分`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours}時間`;
  }
  
  return `${hours}時間${remainingMinutes}分`;
}

export function parseJapaneseDate(dateStr: string): Date | null {
  const patterns = [
    /^(\d{4})年(\d{1,2})月(\d{1,2})日$/,
    /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/,
    /^(\d{1,2})月(\d{1,2})日$/,
  ];
  
  for (const pattern of patterns) {
    const match = dateStr.match(pattern);
    if (match) {
      if (match.length === 4) {
        const [, year, month, day] = match;
        return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      } else if (match.length === 3) {
        const [, month, day] = match;
        const currentYear = new Date().getFullYear();
        return new Date(currentYear, parseInt(month) - 1, parseInt(day));
      }
    }
  }
  
  const standardDate = new Date(dateStr);
  return isNaN(standardDate.getTime()) ? null : standardDate;
}