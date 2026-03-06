import { useState, useEffect } from 'react';
import { initDefaultData, UserStorage } from '@/lib/storage';
import type { User } from '@/types';
import LoginPage from '@/pages/LoginPage';
import MainLayout from '@/layouts/MainLayout';
import { Toaster } from '@/components/ui/sonner';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 初始化默认数据
    initDefaultData();
    
    // 检查登录状态
    const currentUser = UserStorage.getCurrent();
    if (currentUser) {
      setUser(currentUser);
    }
    setLoading(false);
  }, []);

  const handleLogin = (user: User) => {
    setUser(user);
    UserStorage.setCurrent(user);
  };

  const handleLogout = () => {
    setUser(null);
    UserStorage.setCurrent(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f0ea]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2c5f2d] mx-auto"></div>
          <p className="mt-4 text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {user ? (
        <MainLayout user={user} onLogout={handleLogout} />
      ) : (
        <LoginPage onLogin={handleLogin} />
      )}
      <Toaster position="top-right" />
    </>
  );
}

export default App;
