import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Eye, EyeOff, Search, Key } from 'lucide-react';
import type { User as UserType } from '@/types';
import { UserStorage, StoreStorage } from '@/lib/storage';
import { generateId, hashPassword } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function UserPage() {
  const [users, setUsers] = useState<UserType[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '' });
  
  const [formData, setFormData] = useState({
    account: '',
    password: '',
    username: '',
    role: 'operator',
    storeId: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setUsers(UserStorage.getAll());
    setStores(StoreStorage.getAll());
  };

  const resetForm = () => {
    setFormData({
      account: '',
      password: '',
      username: '',
      role: 'operator',
      storeId: ''
    });
    setEditingUser(null);
    setShowPassword(false);
  };

  const handleOpenDialog = (user?: UserType) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        account: user.account,
        password: '',
        username: user.username,
        role: user.role,
        storeId: user.storeId || ''
      });
    } else {
      resetForm();
    }
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.account || (!editingUser && !formData.password) || !formData.username) {
      toast.error('请填写必填项');
      return;
    }

    const userData: any = {
      account: formData.account,
      username: formData.username,
      role: formData.role as 'admin' | 'manager' | 'operator',
      storeId: formData.storeId || null
    };

    if (formData.password) {
      userData.password = hashPassword(formData.password);
    }

    if (editingUser) {
      UserStorage.update(editingUser.id, userData);
      toast.success('用户更新成功');
    } else {
      if (UserStorage.getByAccount(formData.account)) {
        toast.error('该账号已存在');
        return;
      }
      UserStorage.add({
        id: generateId('user_'),
        ...userData,
        password: hashPassword(formData.password),
        createdAt: new Date().toISOString()
      });
      toast.success('用户添加成功');
    }

    setDialogOpen(false);
    resetForm();
    loadData();
  };

  const handleDelete = (user: UserType) => {
    if (user.account === 'admin') {
      toast.error('不能删除管理员账号');
      return;
    }
    if (!confirm('确定要删除此用户吗？')) return;
    UserStorage.delete(user.id);
    toast.success('用户已删除');
    loadData();
  };

  const handleOpenPasswordDialog = (user: UserType) => {
    setEditingUser(user);
    setPasswordForm({ oldPassword: '', newPassword: '' });
    setPasswordDialogOpen(true);
  };

  const handleChangePassword = () => {
    if (!editingUser) return;
    
    if (!passwordForm.newPassword) {
      toast.error('请输入新密码');
      return;
    }

    UserStorage.update(editingUser.id, {
      password: hashPassword(passwordForm.newPassword)
    });
    toast.success('密码已修改');
    setPasswordDialogOpen(false);
    setEditingUser(null);
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return '总管理员';
      case 'manager': return '门店主理人';
      case 'operator': return '门店下单员';
      default: return role;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-500';
      case 'manager': return 'bg-blue-500';
      case 'operator': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  // 搜索过滤
  const filteredUsers = users.filter(u => 
    u.account.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.inviteCode && u.inviteCode.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#3e3a37]">用户管理</h1>
        <Button onClick={() => handleOpenDialog()} className="bg-[#2c5f2d] hover:bg-[#1e4a1f]">
          <Plus size={16} className="mr-1" />
          添加用户
        </Button>
      </div>

      {/* 搜索 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="搜索账号、用户名、邀请码..."
          className="pl-9 border-[#e5e5e5]"
        />
      </div>

      {/* 用户列表 */}
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#f4f0ea]">
            <tr>
              <th className="px-3 py-2 text-left">账号</th>
              <th className="px-3 py-2 text-left">用户名</th>
              <th className="px-3 py-2 text-left">角色</th>
              <th className="px-3 py-2 text-left">门店</th>
              <th className="px-3 py-2 text-left">邀请码</th>
              <th className="px-3 py-2 text-left">创建时间</th>
              <th className="px-3 py-2 text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id} className="border-t hover:bg-gray-50">
                <td className="px-3 py-2 font-medium">{user.account}</td>
                <td className="px-3 py-2">{user.username}</td>
                <td className="px-3 py-2">
                  <Badge className={`${getRoleColor(user.role)} text-white text-xs`}>
                    {getRoleLabel(user.role)}
                  </Badge>
                </td>
                <td className="px-3 py-2 text-gray-600">
                  {stores.find(s => s.id === user.storeId)?.name || '-'}
                </td>
                <td className="px-3 py-2 font-mono text-xs">
                  {user.inviteCode || '-'}
                </td>
                <td className="px-3 py-2 text-gray-500 text-xs">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td className="px-3 py-2 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenPasswordDialog(user)}
                      title="修改密码"
                    >
                      <Key size={14} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenDialog(user)}
                    >
                      <Edit size={14} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => handleDelete(user)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-gray-500">
                  暂无用户数据
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 添加/编辑用户弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingUser ? '编辑用户' : '添加用户'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>账号 *</Label>
              <Input
                value={formData.account}
                onChange={(e) => setFormData({ ...formData, account: e.target.value })}
                placeholder="请输入账号"
                disabled={!!editingUser}
              />
              {editingUser && <p className="text-xs text-gray-500">账号不可修改</p>}
            </div>
            
            <div className="space-y-2">
              <Label>{editingUser ? '密码 (留空不修改)' : '密码 *'}</Label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder={editingUser ? '留空不修改' : '请输入密码'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>用户名 *</Label>
              <Input
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="请输入用户名"
              />
            </div>
            
            <div className="space-y-2">
              <Label>角色</Label>
              <Select value={formData.role} onValueChange={(v) => setFormData({ ...formData, role: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">总管理员</SelectItem>
                  <SelectItem value="manager">门店主理人</SelectItem>
                  <SelectItem value="operator">门店下单员</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {formData.role !== 'admin' && (
              <div className="space-y-2">
                <Label>所属门店</Label>
                <Select value={formData.storeId} onValueChange={(v) => setFormData({ ...formData, storeId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择门店" />
                  </SelectTrigger>
                  <SelectContent>
                    {stores.map((store) => (
                      <SelectItem key={store.id} value={store.id}>{store.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            <div className="flex gap-2 pt-2">
              <Button onClick={handleSubmit} className="flex-1 bg-[#2c5f2d] hover:bg-[#1e4a1f]">
                {editingUser ? '更新' : '添加'}
              </Button>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                取消
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 修改密码弹窗 */}
      <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>修改密码 - {editingUser?.account}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>原密码</Label>
              <Input
                type="password"
                value={passwordForm.oldPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                placeholder="输入原密码（管理员可跳过）"
              />
              <p className="text-xs text-gray-500">管理员可直接输入新密码</p>
            </div>
            <div className="space-y-2">
              <Label>新密码 *</Label>
              <Input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                placeholder="输入新密码"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={handleChangePassword} className="flex-1 bg-[#2c5f2d] hover:bg-[#1e4a1f]">
                确认修改
              </Button>
              <Button variant="outline" onClick={() => setPasswordDialogOpen(false)}>
                取消
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
