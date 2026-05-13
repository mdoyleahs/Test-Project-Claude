/**
 * Utility to clear mock data from localStorage
 * Run this when you want to ensure fresh data from Supabase
 */
export function clearMockData() {
  const keysToRemove = [
    'mockUserRoles',
    'mockProfiles',
    'mockUsers',
    'mockAuth',
    'mockCompleteStatus'
  ];
  
  keysToRemove.forEach(key => {
    localStorage.removeItem(key);
    console.log(`[clearMockData] Removed ${key} from localStorage`);
  });
  
  console.log('[clearMockData] All mock data cleared from localStorage');
}

// Auto-clear on page load in development if using Supabase
if (import.meta.env.VITE_USE_MOCK === 'false') {
  clearMockData();
}