import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { User, Lock, Camera, Building2, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import type { User as UserType, Store } from '@/types';
import { UserStorage, StoreStorage } from '@/lib/storage';
import { hashPassword, formatMoney, formatDate } from '@/lib/utils';

interface AccountSettingsPageProps {
  user: UserType;
}

export default function AccountSettingsPage({ user }: AccountSettingsPageProps) {
  const [profileForm, setProfileForm] = useState({ username: user.username, realName: user.realName || '', phone: user.phone || '', email: user.email || '' });
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [store, setStore] = useState<Store | null>(null);

  useEffect(() => {
    if (user.storeId) {
      const s = StoreStorage.getById(user.storeId);
      setStore(s);
    }
  }, [user.storeId]);

  const handleProfileUpdate = () => {
    if (!profileForm.realName.trim()) { toast.error('请输入真实姓名'); return; }
    if (!profileForm.phone.trim()) { toast.error('请输入手机号'); return; }
    if (!/^1[3-9]\d{9}$/.test(profileForm.phone)) { toast.error('手机号格式不正确'); return; }
    setIsUpdatingProfile(true);
    try {
      const updatedUser = { ...user, realName: profileForm.realName, phone: profileForm.phone, email: profileForm.email || undefined };
      UserStorage.update(user.id, updatedUser);
      UserStorage.setCurrent(updatedUser);
      toast.success('个人信息更新成功');
    } catch { toast.error('更新失败，请重试'); }
    finally { setIsUpdatingProfile(false); }
  };

  const handlePasswordUpdate = () => {
    if (!passwordForm.oldPassword) { toast.error('请输入原密码'); return; }
    if (!passwordForm.newPassword) { toast.error('请输入新密码'); return; }
    if (passwordForm.newPassword.length < 6) { toast.error('新密码长度不能少于6位'); return; }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) { toast.error('两次输入的新密码不一致'); return; }
    setIsUpdatingPassword(true);
    try {
      const hashedOldPassword = hashPassword(passwordForm.oldPassword);
      if (hashedOldPassword !== user.password) { toast.error('原密码不正确'); setIsUpdatingPassword(false); return; }
      const hashedNewPassword = hashPassword(passwordForm.newPassword);
      const updatedUser = { ...user, password: hashedNewPassword };
      UserStorage.update(user.id, updatedUser);
      UserStorage.setCurrent(updatedUser);
      toast.success('密码修改成功');
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch { toast.error('修改失败，请重试'); }
    finally { setIsUpdatingPassword(false); }
  };

  const getRoleText = (role: string) => {
    switch (role) {
      case 'admin': return '总管理员';
      case 'manager': return '门店主理人';
      case 'operator': return '门店下单员';
      default: return role;
    }
  };

  const getInitials = (name: string) => name.slice(0, 2).toUpperCase();

  return (
    <div className="max-w-4xl mx-auto space-y-1">
      <h1 className="text-base font-bold text-[#3e3a37]">账号设置</h1>

      {/* 用户信息卡片 */}
      <div className="flex items-center gap-2 p-1.5 bg-white rounded border border-[#e5e5e5]">
        <div className="relative">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-[#2c5f2d] text-white text-xs">{getInitials(user.username)}</AvatarFallback>
          </Avatar>
          <button className="absolute -bottom-0.5 -right-0.5 p-0.5 bg-[#b35c44] text-white rounded-full hover:bg-[#a0503a] transition-colors">
            <Camera size={8} />
          </button>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <h2 className="font-semibold text-[#3e3a37] text-[11px]">{user.username}</h2>
            <span className="text-[9px] px-1 py-0 bg-[#f0f7f0] text-[#2c5f2d] rounded">{getRoleText(user.role)}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1 mt-0 text-[9px] text-gray-500">
            <span>账号: {user.account}</span>
            <span>ID: {user.id.slice(-8)}</span>
            {user.inviteCode && <span>邀请码: {user.inviteCode}</span>}
          </div>
        </div>
        {user.role === 'manager' && store && (
          <div className="flex items-center gap-2 border-l pl-2">
            <div className="text-center">
              <div className="text-[9px] text-gray-500">总资产</div>
              <div className="text-xs font-bold text-[#2c5f2d]">{formatMoney(store.totalAsset)}</div>
            </div>
            <div className="text-center">
              <div className="text-[9px] text-gray-500">余额</div>
              <div className="text-xs font-bold text-[#2c5f2d]">{formatMoney(store.balance)}</div>
            </div>
          </div>
        )}
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-white border border-[#e5e5e5] h-7">
          <TabsTrigger value="profile" className="text-[10px] data-[state=active]:bg-[#2c5f2d] data-[state=active]:text-white">
            <User size={10} className="mr-1" />个人信息
          </TabsTrigger>
          <TabsTrigger value="password" className="text-[10px] data-[state=active]:bg-[#2c5f2d] data-[state=active]:text-white">
            <Lock size={10} className="mr-1" />修改密码
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-1 space-y-1">
          <Card className="border-[#e5e5e5] shadow-sm">
            <CardHeader className="py-1 px-1.5"><CardTitle className="text-[11px] text-[#3e3a37]">基本信息</CardTitle></CardHeader>
            <CardContent className="space-y-1 pt-0 pb-1 px-1.5">
              <div className="grid grid-cols-2 gap-1">
                <div className="space-y-0">
                  <Label className="text-[9px]">用户名</Label>
                  <Input value={profileForm.username} disabled className="h-5 text-[10px] bg-gray-50" />
                </div>
                <div className="space-y-0">
                  <Label className="text-[9px]">真实姓名 <span className="text-red-500">*</span></Label>
                  <Input value={profileForm.realName} onChange={(e) => setProfileForm({ ...profileForm, realName: e.target.value })} placeholder="请输入" className="h-5 text-[10px]" />
                </div>
                <div className="space-y-0">
                  <Label className="text-[9px]">手机号 <span className="text-red-500">*</span></Label>
                  <Input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} placeholder="请输入" maxLength={11} className="h-5 text-[10px]" />
                </div>
                <div className="space-y-0">
                  <Label className="text-[9px]">邮箱</Label>
                  <Input type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} placeholder="选填" className="h-5 text-[10px]" />
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={handleProfileUpdate} disabled={isUpdatingProfile} size="sm" className="bg-[#2c5f2d] hover:bg-[#1e421f] h-6 text-[10px]">
                  {isUpdatingProfile ? '保存中...' : '保存'}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#e5e5e5] shadow-sm">
            <CardHeader className="py-1 px-1.5"><CardTitle className="text-[11px] text-[#3e3a37]">所属信息</CardTitle></CardHeader>
            <CardContent className="pt-0 pb-1 px-1.5">
              <div className="grid grid-cols-2 gap-1">
                <div className="space-y-0">
                  <Label className="text-[9px]">所属门店</Label>
                  <div className="flex items-center gap-1 p-1 bg-gray-50 rounded text-[10px]">
                    <Building2 size={10} className="text-gray-400" />
                    {user.storeName || (user.role === 'admin' ? '总部' : '未分配')}
                  </div>
                </div>
                <div className="space-y-0">
                  <Label className="text-[9px]">账号角色</Label>
                  <div className="flex items-center gap-1 p-1 bg-gray-50 rounded text-[10px]">
                    <User size={10} className="text-gray-400" />
                    {getRoleText(user.role)}
                  </div>
                </div>
                {store && (
                  <>
                    <div className="space-y-0">
                      <Label className="text-[9px]">门店地址</Label>
                      <div className="p-1 bg-gray-50 rounded text-[10px] truncate">{store.province} {store.city} {store.district}</div>
                    </div>
                    <div className="space-y-0">
                      <Label className="text-[9px]">创建时间</Label>
                      <div className="flex items-center gap-1 p-1 bg-gray-50 rounded text-[10px]">
                        <Calendar size={10} className="text-gray-400" />
                        {formatDate(store.createdAt, 'YYYY-MM-DD')}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="password" className="mt-1">
          <Card className="border-[#e5e5e5] shadow-sm">
            <CardHeader className="py-1 px-1.5"><CardTitle className="text-[11px] text-[#3e3a37]">修改密码</CardTitle></CardHeader>
            <CardContent className="space-y-1 pt-0 pb-1 px-1.5">
              <div className="grid grid-cols-1 gap-1 max-w-md">
                <div className="space-y-0">
                  <Label className="text-[9px]">原密码 <span className="text-red-500">*</span></Label>
                  <Input type="password" value={passwordForm.oldPassword} onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })} placeholder="请输入" className="h-5 text-[10px]" />
                </div>
                <div className="space-y-0">
                  <Label className="text-[9px]">新密码 <span className="text-red-500">*</span></Label>
                  <Input type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} placeholder="至少6位" className="h-5 text-[10px]" />
                </div>
                <div className="space-y-0">
                  <Label className="text-[9px]">确认新密码 <span className="text-red-500">*</span></Label>
                  <Input type="password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} placeholder="请再次输入" className="h-5 text-[10px]" />
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={handlePasswordUpdate} disabled={isUpdatingPassword} size="sm" className="bg-[#b35c44] hover:bg-[#a0503a] h-6 text-[10px]">
                  {isUpdatingPassword ? '修改中...' : '修改密码'}
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="mt-1 p-1.5 bg-amber-50 border border-amber-200 rounded">
            <h4 className="text-amber-800 font-medium mb-0.5 text-[10px]">密码安全提示</h4>
            <ul className="text-[9px] text-amber-700 space-y-0">
              <li>• 密码长度建议不少于6位</li>
              <li>• 建议使用字母、数字组合</li>
              <li>• 请定期更换密码以保障账号安全</li>
            </ul>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
