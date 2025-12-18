import { useState, useEffect } from 'react';
import { HomePage } from './components/HomePage';
import { ProfilePage } from './components/ProfilePage';
import { AlarmPage } from './components/AlarmPage';

type Page = 'home' | 'alarm' | 'profile';

interface User {
  username: string;
  email: string;
}

export default function App() {
  // Simple default user - no authentication needed
  const [user] = useState<User>({
    username: 'User',
    email: 'user@local'
  });
  const [currentPage, setCurrentPage] = useState<Page>('home');

  const handleUpdateUser = (username: string) => {
    // Save username to localStorage for persistence
    localStorage.setItem('app_username', username);
  };

  // Load saved username on mount
  useEffect(() => {
    const savedUsername = localStorage.getItem('app_username');
    if (savedUsername) {
      user.username = savedUsername;
    }
  }, []);

  // Show appropriate page based on navigation
  switch (currentPage) {
    case 'home':
      return (
        <HomePage
          user={user}
          onNavigate={setCurrentPage}
        />
      );
    case 'profile':
      return (
        <ProfilePage
          user={user}
          onNavigate={setCurrentPage}
          onUpdateUser={handleUpdateUser}
        />
      );
    case 'alarm':
      return (
        <AlarmPage
          user={user}
          onNavigate={setCurrentPage}
        />
      );
    default:
      return (
        <HomePage
          user={user}
          onNavigate={setCurrentPage}
        />
      );
  }
}