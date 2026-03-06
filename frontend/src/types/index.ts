// 用户类型
export type UserRole = 'admin' | 'manager' | 'operator';

export interface User {
  id: string;
  username: string;
  password?: string;
  realName?: string;
  role: UserRole;
  storeId: string | null;
  storeName?: string;
  phone?: string;
  email?: string;
  status: number;
  token?: string;
  createdAt?: string;
}

// 门店类型
export interface Store {
  id: string;
  name: string;
  code?: string;
  address?: string;
  contactName?: string;
  contactPhone?: string;
  balance: number;
  totalAsset: number;
  status: number;
  managerId?: string;
  managerName?: string;
  createdAt?: string;
}

// 邀请码类型
export interface InviteCode {
  id: string;
  code: string;
  role: 'manager' | 'operator';
  storeId?: string;
  storeName?: string;
  createdBy?: string;
  createdByName?: string;
  usedBy?: string;
  usedByName?: string;
  usedAt?: string;
  expireAt?: string;
  status: number;
  createdAt?: string;
}

// 品类类型
export interface Category {
  id: string;
  name: string;
  code: string;
  icon?: string;
  sortOrder?: number;
  status: number;
  subCategories?: SubCategory[];
}

export interface SubCategory {
  id: string;
  categoryId?: string;
  name: string;
  code: string;
  basePrice?: number;
  sortOrder?: number;
  status: number;
  categoryName?: string;
  sizeTemplates?: SizeTemplate[];
}

export interface SizeTemplate {
  id: string;
  subCategoryId?: string;
  name: string;
  code: string;
  sortOrder?: number;
}

// 款式类型
export interface Product {
  id: string;
  name: string;
  code?: string;
  categoryId: string;
  subCategoryId: string;
  image?: string;
  basePrice: number;
  description?: string;
  status: number;
  categoryName?: string;
  subCategoryName?: string;
  createdAt?: string;
}

// 面料类型
export interface Fabric {
  id: string;
  name: string;
  code?: string;
  category?: string;
  price: number;
  unit?: string;
  image?: string;
  description?: string;
  status: number;
  createdAt?: string;
}

// 辅料类型
export interface Accessory {
  id: string;
  name: string;
  code?: string;
  category?: string;
  price: number;
  unit?: string;
  isOptional?: number;
  status: number;
  createdAt?: string;
}

// 特体类型
export type SpecialBodyType = 
  | '平肩' 
  | '溜肩' 
  | '左溜肩' 
  | '右溜肩' 
  | '后溜肩' 
  | '前冲肩' 
  | '挺胸' 
  | '驼背' 
  | '大肚';

export type SpecialBodyLevel = '轻度' | '中度' | '重度';

export interface SpecialBody {
  type: SpecialBodyType;
  level: SpecialBodyLevel;
}

// 订单类型
export type OrderStatus = '待审核' | '生产中' | '待发货' | '已发货' | '已完成' | '已取消';
export type FabricType = 'catalog' | 'custom' | 'customer';
export type SizeMode = 'net' | 'garment';
export type EaseRule = 'fitted' | 'loose';
export type SleeveLength = 'long' | 'medium' | 'short';

// 订单辅料
export interface OrderAccessory {
  id?: string;
  orderId?: string;
  accessoryId: string;
  accessoryName: string;
  price: number;
  quantity: number;
}

// 订单工序
export interface OrderProcess {
  id?: string;
  orderId?: string;
  processName: string;
  status: 'pending' | 'processing' | 'completed';
  employeeId?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface Order {
  id: string;
  orderNo: string;
  storeId: string;
  userId: string;
  userName?: string;
  
  // 客户信息
  customerName: string;
  customerAge?: number;
  customerHeight?: number;
  customerWeight?: number;
  
  // 品类信息
  categoryId?: string;
  subCategoryId?: string;
  productId?: string;
  categoryName?: string;
  subCategoryName?: string;
  productName?: string;
  
  // 尺寸
  sleeveLength?: SleeveLength;
  sizeMode?: SizeMode;
  easeRule?: EaseRule;
  sizesJson?: string;
  sizes?: Record<string, number>;
  
  // 面料
  fabricType?: FabricType;
  fabricId?: string;
  fabricPrice?: number;
  processingFee?: number;
  
  // 数量
  quantity: number;
  
  // 价格
  productPrice: number;
  fabricTotal: number;
  accessoryTotal: number;
  totalPrice: number;
  
  // 地址
  express?: string;
  expressName?: string;
  province: string;
  city: string;
  district: string;
  addressDetail: string;
  contactName: string;
  contactPhone: string;
  
  // 备注
  remarkText?: string;
  remarkImages?: string;
  
  // 状态
  status: OrderStatus;
  auditTime?: string;
  auditBy?: string;
  produceTime?: string;
  shipTime?: string;
  completeTime?: string;
  
  // 关联数据
  accessories?: OrderAccessory[];
  processes?: OrderProcess[];
  
  createdAt?: string;
  updatedAt?: string;
}

// 工序类型
export interface Process {
  id: string;
  name: string;
  code?: string;
  categoryId?: string;
  categoryName?: string;
  pricePerPiece?: number;
  sortOrder?: number;
  status: number;
  createdAt?: string;
}

// 进销存类型
export type StockType = 'in' | 'out';
export type StockItemType = 'fabric' | 'accessory';

export interface StockRecord {
  id: string;
  itemType: StockItemType;
  itemId: string;
  itemName?: string;
  type: StockType;
  quantity: number;
  unitPrice?: number;
  totalAmount?: number;
  orderId?: string;
  remark?: string;
  operatorId?: string;
  createdAt?: string;
}

// 库存
export interface Inventory {
  id: string;
  itemType: StockItemType;
  itemId: string;
  itemName?: string;
  quantity: number;
  unit?: string;
  warningQuantity?: number;
}

// 员工类型
export interface Employee {
  id: string;
  name: string;
  code?: string;
  phone?: string;
  storeId?: string;
  storeName?: string;
  status: number;
  createdAt?: string;
}

// 计件工资
export interface PieceWorkRecord {
  id: string;
  employeeId: string;
  employeeName?: string;
  orderId: string;
  processId: string;
  processName?: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  workDate: string;
  remark?: string;
  createdAt?: string;
}

// 地址类型
export interface Address {
  id: string;
  userId: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  contactName: string;
  contactPhone: string;
  isDefault: boolean;
}

// 客服类型
export interface CustomerService {
  id: string;
  storeId: string;
  orderId?: string;
  type: 'consult' | 'complaint' | 'aftersale';
  content: string;
  images?: string[];
  status: 'pending' | 'processing' | 'resolved';
  reply?: string;
  repliedBy?: string;
  repliedAt?: string;
  createdAt?: string;
}

// 评价类型
export interface Review {
  id: string;
  orderId: string;
  storeId: string;
  rating: number;
  content?: string;
  images?: string[];
  isAnonymous: number;
  reply?: string;
  repliedAt?: string;
  status: number;
  createdAt?: string;
}

// 统计数据类型
export interface DashboardStats {
  totalOrders: number;
  todayOrders: number;
  monthOrders: number;
  totalAmount: number;
  todayAmount: number;
  monthAmount: number;
  pendingOrders: number;
  producingOrders: number;
  pendingAuditOrders: number;
}

// 分页结果
export interface PageResult<T> {
  records: T[];
  total: number;
  size: number;
  current: number;
  pages: number;
}
