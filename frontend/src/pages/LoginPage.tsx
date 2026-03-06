import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Eye, EyeOff, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import type { User } from '@/types';
import { AuthAPI, InviteCodeAPI } from '@/lib/api';
import { CHINA_REGIONS } from '@/lib/constants';
import { generateCaptcha, validateAccount, validatePassword } from '@/lib/utils';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

// 新中式Logo组件
const XinzhongshiLogo = () => (
  <svg viewBox="0 0 100 100" className="w-16 h-16">
    {/* 外圆 - 墨绿色 */}
    <circle cx="50" cy="50" r="48" fill="#2c5f2d" />
    {/* 内圆 - 浅墨绿 */}
    <circle cx="50" cy="50" r="42" fill="#3d7a3e" />
    {/* 云纹装饰 */}
    <path 
      d="M25,50 Q35,35 50,35 T75,50" 
      stroke="#5a9c5b" 
      strokeWidth="2" 
      fill="none"
      strokeLinecap="round"
    />
    <path 
      d="M25,55 Q35,40 50,40 T75,55" 
      stroke="#5a9c5b" 
      strokeWidth="1.5" 
      fill="none"
      strokeLinecap="round"
    />
    {/* 中字 */}
    <text 
      x="50" 
      y="58" 
      textAnchor="middle" 
      fill="#f4f0ea" 
      fontSize="36" 
      fontWeight="bold"
      fontFamily="serif"
    >
      中
    </text>
    {/* 底部装饰线 */}
    <path 
      d="M35,72 Q50,78 65,72" 
      stroke="#b35c44" 
      strokeWidth="2" 
      fill="none"
      strokeLinecap="round"
    />
  </svg>
);

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [activeTab, setActiveTab] = useState('login');
  
  // 登录表单
  const [loginAccount, setLoginAccount] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginCaptcha, setLoginCaptcha] = useState('');
  const [loginCaptchaCode, setLoginCaptchaCode] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberPassword, setRememberPassword] = useState(false);
  
  // 注册表单
  const [storeName, setStoreName] = useState('');
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [registerAccount, setRegisterAccount] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirm, setRegisterConfirm] = useState('');
  const [registerCaptcha, setRegisterCaptcha] = useState('');
  const [registerCaptchaCode, setRegisterCaptchaCode] = useState('');
  const [registerRole, setRegisterRole] = useState('manager');
  const [inviteCode, setInviteCode] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterConfirm, setShowRegisterConfirm] = useState(false);
  
  // 城市列表
  const [cities, setCities] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);

  useEffect(() => {
    setLoginCaptchaCode(generateCaptcha());
    setRegisterCaptchaCode(generateCaptcha());
    // 加载记住的账号密码
    const rememberedAccount = localStorage.getItem('rememberedAccount');
    const rememberedPassword = localStorage.getItem('rememberedPassword');
    if (rememberedAccount && rememberedPassword) {
      setLoginAccount(rememberedAccount);
      setLoginPassword(rememberedPassword);
      setRememberPassword(true);
    }
  }, []);

  useEffect(() => {
    if (province && CHINA_REGIONS[province]) {
      setCities(Object.keys(CHINA_REGIONS[province]));
      setCity('');
      setDistrict('');
    }
  }, [province]);

  useEffect(() => {
    if (province && city && CHINA_REGIONS[province]?.[city]) {
      setDistricts(CHINA_REGIONS[province][city]);
      setDistrict('');
    }
  }, [city, province]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 验证验证码
    if (loginCaptcha.toUpperCase() !== loginCaptchaCode.toUpperCase()) {
      toast.error('验证码错误');
      setLoginCaptchaCode(generateCaptcha());
      setLoginCaptcha('');
      return;
    }

    // admin账号特殊处理
    if (loginAccount !== 'admin') {
      if (!validateAccount(loginAccount)) {
        toast.error('账号格式错误，需为4-16位字母加数字');
        return;
      }
      if (!validatePassword(loginPassword)) {
        toast.error('密码格式错误，需为8-16位字母加数字');
        return;
      }
    }

    try {
      const user = await AuthAPI.login(loginAccount, loginPassword);
      
      // 保存token
      if (user.token) {
        localStorage.setItem('token', user.token);
      }
      
      // 记住密码
      if (rememberPassword) {
        localStorage.setItem('rememberedAccount', loginAccount);
        localStorage.setItem('rememberedPassword', loginPassword);
      } else {
        localStorage.removeItem('rememberedAccount');
        localStorage.removeItem('rememberedPassword');
      }

      toast.success('登录成功');
      onLogin(user);
    } catch (error: any) {
      toast.error(error.message || '登录失败');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 主理人需要邀请码
    if (registerRole === 'manager') {
      if (!inviteCode) {
        toast.error('请输入邀请码');
        return;
      }
      try {
        const codeData = await InviteCodeAPI.validate(inviteCode.toUpperCase());
        if (!codeData) {
          toast.error('邀请码无效');
          return;
        }
      } catch (error: any) {
        toast.error(error.message || '邀请码验证失败');
        return;
      }
    }
    
    // 验证必填项
    if (!storeName) {
      toast.error('请输入门店名称');
      return;
    }
    if (!province || !city || !district) {
      toast.error('请选择完整的所在地区');
      return;
    }
    if (!validateAccount(registerAccount)) {
      toast.error('账号需为4-16位字母加数字');
      return;
    }
    if (!validatePassword(registerPassword)) {
      toast.error('密码需为8-16位字母加数字');
      return;
    }
    if (registerPassword !== registerConfirm) {
      toast.error('两次密码不一致');
      return;
    }
    if (registerCaptcha.toUpperCase() !== registerCaptchaCode.toUpperCase()) {
      toast.error('验证码错误');
      setRegisterCaptchaCode(generateCaptcha());
      setRegisterCaptcha('');
      return;
    }

    try {
      const user = await AuthAPI.register({
        username: registerAccount.toLowerCase(),
        password: registerPassword,
        realName: storeName,
        phone: '',
        email: '',
        inviteCode: inviteCode.toUpperCase(),
      });

      // 保存token
      if (user.token) {
        localStorage.setItem('token', user.token);
      }

      toast.success('注册成功');
      onLogin(user);
    } catch (error: any) {
      toast.error(error.message || '注册失败');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f4f0ea] via-[#e8e0d5] to-[#d9d2c9] flex items-start justify-center pt-8 pb-4 px-4 overflow-hidden">
      {/* 新中式背景装饰 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-80 h-80 bg-[#2c5f2d]/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-[#b35c44]/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>
        {/* 水墨纹理 */}
        <div className="absolute top-1/4 right-1/4 w-48 h-48 opacity-10">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <path d="M40,100 Q60,60 100,80 T160,100" stroke="#2c5f2d" strokeWidth="2" fill="none" strokeLinecap="round"/>
            <path d="M50,120 Q70,90 110,110 T150,120" stroke="#2c5f2d" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
            <circle cx="80" cy="70" r="3" fill="#b35c44"/>
            <circle cx="120" cy="85" r="2" fill="#b35c44"/>
          </svg>
        </div>
      </div>

      {/* 登录框 - 比例缩小，紧凑布局 */}
      <Card className="w-full max-w-sm border-none shadow-xl bg-white/95 backdrop-blur relative z-10">
        {/* 顶部装饰线 */}
        <div className="h-1 bg-gradient-to-r from-[#2c5f2d] via-[#b35c44] to-[#2c5f2d]"></div>
        
        <CardContent className="p-4">
          {/* Logo */}
          <div className="flex justify-center mb-2">
            <XinzhongshiLogo />
          </div>
          
          {/* 标题 */}
          <div className="text-center mb-3">
            <h1 className="text-lg font-bold text-[#3e3a37] tracking-wider">
              新中式男女装定制
            </h1>
            <p className="text-sm text-[#2c5f2d] mt-0.5">下单系统</p>
          </div>
          
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 mb-3 h-8 bg-[#f4f0ea]">
              <TabsTrigger 
                value="login" 
                className="text-xs data-[state=active]:bg-[#2c5f2d] data-[state=active]:text-white"
              >
                登录
              </TabsTrigger>
              <TabsTrigger 
                value="register"
                className="text-xs data-[state=active]:bg-[#2c5f2d] data-[state=active]:text-white"
              >
                注册
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="login" className="mt-0">
              <form onSubmit={handleLogin} className="space-y-2">
                <div className="space-y-1">
                  <Label htmlFor="loginAccount" className="text-xs text-[#3e3a37]">账号 <span className="text-[#b35c44]">*</span></Label>
                  <Input
                    id="loginAccount"
                    value={loginAccount}
                    onChange={(e) => setLoginAccount(e.target.value)}
                    placeholder="请输入账号"
                    className="h-8 text-sm border-[#d9d2c9] focus:border-[#2c5f2d] focus:ring-[#2c5f2d]"
                    required
                  />
                </div>
                
                <div className="space-y-1">
                  <Label htmlFor="loginPassword" className="text-xs text-[#3e3a37]">密码 <span className="text-[#b35c44]">*</span></Label>
                  <div className="relative">
                    <Input
                      id="loginPassword"
                      type={showLoginPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="请输入密码"
                      className="h-8 text-sm border-[#d9d2c9] focus:border-[#2c5f2d] focus:ring-[#2c5f2d] pr-8"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#2c5f2d]"
                    >
                      {showLoginPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
                
                {/* 验证码 - 三个元素平行对齐 */}
                <div className="space-y-1">
                  <Label htmlFor="loginCaptcha" className="text-xs text-[#3e3a37]">验证码 <span className="text-[#b35c44]">*</span></Label>
                  <div className="flex h-8">
                    <Input
                      id="loginCaptcha"
                      value={loginCaptcha}
                      onChange={(e) => setLoginCaptcha(e.target.value)}
                      placeholder="输入验证码"
                      className="rounded-r-none border-r-0 text-sm border-[#d9d2c9] focus:border-[#2c5f2d] flex-1 h-8"
                      required
                    />
                    <div className="w-[70px] bg-gradient-to-r from-[#6a11cb] to-[#2575fc] flex items-center justify-center text-white font-bold tracking-wider text-xs">
                      {loginCaptchaCode}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setLoginCaptchaCode(generateCaptcha())}
                      className="rounded-l-none px-2 h-8 border-[#d9d2c9] hover:bg-[#f4f0ea]"
                    >
                      <RefreshCw size={12} />
                    </Button>
                  </div>
                </div>
                
                {/* 记住密码 */}
                <div className="flex items-center space-x-1">
                  <Checkbox 
                    id="remember" 
                    checked={rememberPassword}
                    onCheckedChange={(checked) => setRememberPassword(checked as boolean)}
                    className="h-4 w-4 border-[#d9d2c9] data-[state=checked]:bg-[#2c5f2d]"
                  />
                  <Label htmlFor="remember" className="text-xs text-gray-600 cursor-pointer">
                    记住密码
                  </Label>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full h-8 text-sm bg-gradient-to-r from-[#2c5f2d] to-[#3d7a3e] hover:from-[#1e4a1f] hover:to-[#2c5f2d] text-white"
                >
                  登入系统
                </Button>
              </form>
            </TabsContent>
            
            <TabsContent value="register" className="mt-0">
              <form onSubmit={handleRegister} className="space-y-2">
                {/* 主理人邀请码 */}
                {registerRole === 'manager' && (
                  <div className="space-y-1">
                    <Label htmlFor="inviteCode" className="text-xs text-[#3e3a37]">邀请码 <span className="text-[#b35c44]">*</span></Label>
                    <Input
                      id="inviteCode"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                      placeholder="请输入邀请码"
                      maxLength={8}
                      className="h-8 text-sm border-[#d9d2c9] uppercase"
                    />
                  </div>
                )}
                
                <div className="space-y-1">
                  <Label htmlFor="storeName" className="text-xs text-[#3e3a37]">门店名称 <span className="text-[#b35c44]">*</span></Label>
                  <Input
                    id="storeName"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="请输入门店名称"
                    className="h-8 text-sm border-[#d9d2c9]"
                    required
                  />
                </div>
                
                <div className="space-y-1">
                  <Label className="text-xs text-[#3e3a37]">所在地区 <span className="text-[#b35c44]">*</span></Label>
                  <div className="grid grid-cols-3 gap-1">
                    <Select value={province} onValueChange={setProvince}>
                      <SelectTrigger className="h-8 text-xs border-[#d9d2c9]">
                        <SelectValue placeholder="省" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(CHINA_REGIONS).map((p) => (
                          <SelectItem key={p} value={p} className="text-xs">{p}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={city} onValueChange={setCity} disabled={!province}>
                      <SelectTrigger className="h-8 text-xs border-[#d9d2c9]">
                        <SelectValue placeholder="市" />
                      </SelectTrigger>
                      <SelectContent>
                        {cities.map((c) => (
                          <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={district} onValueChange={setDistrict} disabled={!city}>
                      <SelectTrigger className="h-8 text-xs border-[#d9d2c9]">
                        <SelectValue placeholder="区" />
                      </SelectTrigger>
                      <SelectContent>
                        {districts.map((d) => (
                          <SelectItem key={d} value={d} className="text-xs">{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <Label htmlFor="registerAccount" className="text-xs text-[#3e3a37]">账号 <span className="text-[#b35c44]">*</span></Label>
                  <Input
                    id="registerAccount"
                    value={registerAccount}
                    onChange={(e) => setRegisterAccount(e.target.value)}
                    placeholder="4-16位字母+数字"
                    className="h-8 text-sm border-[#d9d2c9]"
                    required
                  />
                </div>
                
                <div className="space-y-1">
                  <Label htmlFor="registerPassword" className="text-xs text-[#3e3a37]">密码 <span className="text-[#b35c44]">*</span></Label>
                  <div className="relative">
                    <Input
                      id="registerPassword"
                      type={showRegisterPassword ? 'text' : 'password'}
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      placeholder="8-16位字母+数字"
                      className="h-8 text-sm border-[#d9d2c9] pr-8"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {showRegisterPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <Label htmlFor="registerConfirm" className="text-xs text-[#3e3a37]">确认密码 <span className="text-[#b35c44]">*</span></Label>
                  <div className="relative">
                    <Input
                      id="registerConfirm"
                      type={showRegisterConfirm ? 'text' : 'password'}
                      value={registerConfirm}
                      onChange={(e) => setRegisterConfirm(e.target.value)}
                      placeholder="请再次输入密码"
                      className="h-8 text-sm border-[#d9d2c9] pr-8"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegisterConfirm(!showRegisterConfirm)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {showRegisterConfirm ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
                
                {/* 注册页验证码 - 三个元素平行对齐 */}
                <div className="space-y-1">
                  <Label htmlFor="registerCaptcha" className="text-xs text-[#3e3a37]">验证码 <span className="text-[#b35c44]">*</span></Label>
                  <div className="flex h-8">
                    <Input
                      id="registerCaptcha"
                      value={registerCaptcha}
                      onChange={(e) => setRegisterCaptcha(e.target.value)}
                      placeholder="输入验证码"
                      className="rounded-r-none border-r-0 text-sm border-[#d9d2c9] flex-1 h-8"
                      required
                    />
                    <div className="w-[70px] bg-gradient-to-r from-[#6a11cb] to-[#2575fc] flex items-center justify-center text-white font-bold tracking-wider text-xs">
                      {registerCaptchaCode}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setRegisterCaptchaCode(generateCaptcha())}
                      className="rounded-l-none px-2 h-8 border-[#d9d2c9]"
                    >
                      <RefreshCw size={12} />
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <Label htmlFor="registerRole" className="text-xs text-[#3e3a37]">注册身份</Label>
                  <Select value={registerRole} onValueChange={setRegisterRole}>
                    <SelectTrigger className="h-8 text-sm border-[#d9d2c9]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manager" className="text-sm">门店主理人</SelectItem>
                      <SelectItem value="operator" className="text-sm">门店下单员</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full h-8 text-sm bg-gradient-to-r from-[#2c5f2d] to-[#3d7a3e] hover:from-[#1e4a1f] hover:to-[#2c5f2d] text-white"
                >
                  注册并登录
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
