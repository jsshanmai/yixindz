import type {
  User, Store, Product, Fabric, Accessory, Order, Process,
  StockRecord, Employee, PieceWorkRecord, Address, ActionLog, InviteCode,
  Category, AccessoryType, CustomerService, SystemConfig
} from '@/types';

// 存储键名
const KEYS = {
  USERS: 'xzs_users',
  STORES: 'xzs_stores',
  CATEGORIES: 'xzs_categories',
  PRODUCTS: 'xzs_products',
  FABRICS: 'xzs_fabrics',
  ACCESSORIES: 'xzs_accessories',
  ACCESSORY_TYPES: 'xzs_accessory_types',
  ORDERS: 'xzs_orders',
  PROCESSES: 'xzs_processes',
  STOCK_RECORDS: 'xzs_stock_records',
  EMPLOYEES: 'xzs_employees',
  PIECE_WORKS: 'xzs_piece_works',
  ADDRESSES: 'xzs_addresses',
  LOGS: 'xzs_logs',
  INVITE_CODES: 'xzs_invite_codes',
  CUSTOMER_SERVICES: 'xzs_customer_services',
  SYSTEM_CONFIG: 'xzs_system_config',
  CURRENT_USER: 'xzs_current_user',
  REMEMBERED_ACCOUNT: 'xzs_remembered_account'
};

// 通用CRUD操作
class Storage {
  static get<T>(key: string, defaultValue: T[] = []): T[] {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  static set<T>(key: string, value: T[]): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  static add<T extends { id: string }>(key: string, item: T): T {
    const items = this.get<T>(key);
    items.push(item);
    this.set(key, items);
    return item;
  }

  static update<T extends { id: string }>(key: string, id: string, updates: Partial<T>): T | null {
    const items = this.get<T>(key);
    const index = items.findIndex((item: any) => item.id === id);
    if (index === -1) return null;
    items[index] = { ...items[index], ...updates };
    this.set(key, items);
    return items[index] as T;
  }

  static delete<T extends { id: string }>(key: string, id: string): boolean {
    const items = this.get<T>(key);
    const filtered = items.filter((item: any) => item.id !== id);
    if (filtered.length === items.length) return false;
    this.set(key, filtered);
    return true;
  }

  static getById<T extends { id: string }>(key: string, id: string): T | null {
    const items = this.get<T>(key);
    return items.find((item: any) => item.id === id) || null;
  }
  
  // 获取单个配置值
  static getConfig<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch {
      return defaultValue;
    }
  }
  
  static setConfig<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }
}

// 用户管理
export const UserStorage = {
  getAll: (): User[] => Storage.get<User>(KEYS.USERS),
  getById: (id: string): User | null => Storage.getById<User>(KEYS.USERS, id),
  getByAccount: (account: string): User | null => {
    const users = Storage.get<User>(KEYS.USERS);
    return users.find(u => u.account === account) || null;
  },
  // 获取子账号
  getSubUsers: (parentId: string): User[] => {
    const users = Storage.get<User>(KEYS.USERS);
    return users.filter(u => u.parentId === parentId);
  },
  // 获取门店下的所有用户
  getByStore: (storeId: string): User[] => {
    const users = Storage.get<User>(KEYS.USERS);
    return users.filter(u => u.storeId === storeId);
  },
  add: (user: User): User => Storage.add(KEYS.USERS, user),
  update: (id: string, updates: Partial<User>): User | null => 
    Storage.update<User>(KEYS.USERS, id, updates),
  delete: (id: string): boolean => Storage.delete<User>(KEYS.USERS, id),
  setCurrent: (user: User | null): void => {
    if (user) {
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.CURRENT_USER);
    }
  },
  getCurrent: (): User | null => {
    try {
      const data = localStorage.getItem(KEYS.CURRENT_USER);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  // 记住密码功能
  setRemembered: (account: string, password: string): void => {
    localStorage.setItem(KEYS.REMEMBERED_ACCOUNT, JSON.stringify({ account, password }));
  },
  getRemembered: (): { account: string; password: string } | null => {
    try {
      const data = localStorage.getItem(KEYS.REMEMBERED_ACCOUNT);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  clearRemembered: (): void => {
    localStorage.removeItem(KEYS.REMEMBERED_ACCOUNT);
  }
};

// 门店管理
export const StoreStorage = {
  getAll: (): Store[] => Storage.get<Store>(KEYS.STORES),
  getById: (id: string): Store | null => Storage.getById<Store>(KEYS.STORES, id),
  add: (store: Store): Store => Storage.add(KEYS.STORES, store),
  update: (id: string, updates: Partial<Store>): Store | null => 
    Storage.update<Store>(KEYS.STORES, id, updates),
  delete: (id: string): boolean => Storage.delete<Store>(KEYS.STORES, id),
  // 更新余额
  updateBalance: (id: string, amount: number): Store | null => {
    const store = StoreStorage.getById(id);
    if (!store) return null;
    return StoreStorage.update(id, { balance: (store.balance || 0) + amount });
  }
};

// 品类管理（可动态增删）
export const CategoryStorage = {
  getAll: (): Category[] => {
    const categories = Storage.get<Category>(KEYS.CATEGORIES);
    return categories.sort((a, b) => a.sort - b.sort);
  },
  getById: (id: string): Category | null => Storage.getById<Category>(KEYS.CATEGORIES, id),
  getByType: (type: string): Category[] => {
    const categories = Storage.get<Category>(KEYS.CATEGORIES);
    return categories.filter(c => c.type === type).sort((a, b) => a.sort - b.sort);
  },
  add: (category: Category): Category => Storage.add(KEYS.CATEGORIES, category),
  update: (id: string, updates: Partial<Category>): Category | null => 
    Storage.update<Category>(KEYS.CATEGORIES, id, updates),
  delete: (id: string): boolean => Storage.delete<Category>(KEYS.CATEGORIES, id),
  // 添加子品类
  addSubCategory: (categoryId: string, subCategory: any): Category | null => {
    const category = CategoryStorage.getById(categoryId);
    if (!category) return null;
    const subCategories = [...category.subCategories, subCategory];
    return CategoryStorage.update(categoryId, { subCategories });
  },
  // 删除子品类
  deleteSubCategory: (categoryId: string, subId: string): Category | null => {
    const category = CategoryStorage.getById(categoryId);
    if (!category) return null;
    const subCategories = category.subCategories.filter(s => s.id !== subId);
    return CategoryStorage.update(categoryId, { subCategories });
  }
};

// 款式管理
export const ProductStorage = {
  getAll: (): Product[] => Storage.get<Product>(KEYS.PRODUCTS),
  getById: (id: string): Product | null => Storage.getById<Product>(KEYS.PRODUCTS, id),
  getByCategory: (categoryId: string): Product[] => {
    const products = Storage.get<Product>(KEYS.PRODUCTS);
    return products.filter(p => p.categoryId === categoryId && p.status === 'active');
  },
  getByCode: (code: string): Product | null => {
    const products = Storage.get<Product>(KEYS.PRODUCTS);
    return products.find(p => p.code === code && p.status === 'active') || null;
  },
  search: (keyword: string): Product[] => {
    const products = Storage.get<Product>(KEYS.PRODUCTS);
    return products.filter(p => 
      p.status === 'active' && 
      (p.name.includes(keyword) || p.code.includes(keyword))
    );
  },
  add: (product: Product): Product => Storage.add(KEYS.PRODUCTS, product),
  update: (id: string, updates: Partial<Product>): Product | null => 
    Storage.update<Product>(KEYS.PRODUCTS, id, updates),
  delete: (id: string): boolean => Storage.delete<Product>(KEYS.PRODUCTS, id)
};

// 面料管理
export const FabricStorage = {
  getAll: (): Fabric[] => Storage.get<Fabric>(KEYS.FABRICS),
  getById: (id: string): Fabric | null => Storage.getById<Fabric>(KEYS.FABRICS, id),
  getByCode: (code: string): Fabric | null => {
    const fabrics = Storage.get<Fabric>(KEYS.FABRICS);
    return fabrics.find(f => f.code === code) || null;
  },
  getActive: (): Fabric[] => {
    const fabrics = Storage.get<Fabric>(KEYS.FABRICS);
    return fabrics.filter(f => f.status === 'active');
  },
  getLowStock: (): Fabric[] => {
    const fabrics = Storage.get<Fabric>(KEYS.FABRICS);
    return fabrics.filter(f => f.stock <= f.minStock);
  },
  add: (fabric: Fabric): Fabric => Storage.add(KEYS.FABRICS, fabric),
  update: (id: string, updates: Partial<Fabric>): Fabric | null => 
    Storage.update<Fabric>(KEYS.FABRICS, id, updates),
  updateStock: (id: string, quantity: number): Fabric | null => {
    const fabric = Storage.getById<Fabric>(KEYS.FABRICS, id);
    if (!fabric) return null;
    return Storage.update<Fabric>(KEYS.FABRICS, id, { stock: fabric.stock + quantity });
  },
  delete: (id: string): boolean => Storage.delete<Fabric>(KEYS.FABRICS, id)
};

// 辅料品类管理
export const AccessoryTypeStorage = {
  getAll: (): AccessoryType[] => {
    const types = Storage.get<AccessoryType>(KEYS.ACCESSORY_TYPES);
    return types.sort((a, b) => a.sort - b.sort);
  },
  getById: (id: string): AccessoryType | null => Storage.getById<AccessoryType>(KEYS.ACCESSORY_TYPES, id),
  add: (type: AccessoryType): AccessoryType => Storage.add(KEYS.ACCESSORY_TYPES, type),
  update: (id: string, updates: Partial<AccessoryType>): AccessoryType | null => 
    Storage.update<AccessoryType>(KEYS.ACCESSORY_TYPES, id, updates),
  delete: (id: string): boolean => Storage.delete<AccessoryType>(KEYS.ACCESSORY_TYPES, id)
};

// 辅料管理
export const AccessoryStorage = {
  getAll: (): Accessory[] => Storage.get<Accessory>(KEYS.ACCESSORIES),
  getById: (id: string): Accessory | null => Storage.getById<Accessory>(KEYS.ACCESSORIES, id),
  getActive: (): Accessory[] => {
    const accessories = Storage.get<Accessory>(KEYS.ACCESSORIES);
    return accessories.filter(a => a.status === 'active');
  },
  getByType: (type: string): Accessory[] => {
    const accessories = Storage.get<Accessory>(KEYS.ACCESSORIES);
    return accessories.filter(a => a.type === type && a.status === 'active');
  },
  getLowStock: (): Accessory[] => {
    const accessories = Storage.get<Accessory>(KEYS.ACCESSORIES);
    return accessories.filter(a => a.stock <= a.minStock);
  },
  add: (accessory: Accessory): Accessory => Storage.add(KEYS.ACCESSORIES, accessory),
  update: (id: string, updates: Partial<Accessory>): Accessory | null => 
    Storage.update<Accessory>(KEYS.ACCESSORIES, id, updates),
  updateStock: (id: string, quantity: number): Accessory | null => {
    const accessory = Storage.getById<Accessory>(KEYS.ACCESSORIES, id);
    if (!accessory) return null;
    return Storage.update<Accessory>(KEYS.ACCESSORIES, id, { stock: accessory.stock + quantity });
  },
  delete: (id: string): boolean => Storage.delete<Accessory>(KEYS.ACCESSORIES, id)
};

// 订单管理
export const OrderStorage = {
  getAll: (): Order[] => Storage.get<Order>(KEYS.ORDERS),
  getById: (id: string): Order | null => Storage.getById<Order>(KEYS.ORDERS, id),
  getByOrderNo: (orderNo: string): Order | null => {
    const orders = Storage.get<Order>(KEYS.ORDERS);
    return orders.find(o => o.orderNo === orderNo) || null;
  },
  getByStore: (storeId: string): Order[] => {
    const orders = Storage.get<Order>(KEYS.ORDERS);
    return orders.filter(o => o.storeId === storeId);
  },
  getByUser: (userId: string): Order[] => {
    const orders = Storage.get<Order>(KEYS.ORDERS);
    return orders.filter(o => o.userId === userId);
  },
  add: (order: Order): Order => Storage.add(KEYS.ORDERS, order),
  update: (id: string, updates: Partial<Order>): Order | null => 
    Storage.update<Order>(KEYS.ORDERS, id, updates),
  delete: (id: string): boolean => Storage.delete<Order>(KEYS.ORDERS, id),
  getNextOrderNo: (): string => {
    const date = new Date();
    const prefix = `XS${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    const orders = Storage.get<Order>(KEYS.ORDERS);
    const todayOrders = orders.filter(o => o.orderNo.startsWith(prefix));
    const seq = String(todayOrders.length + 1).padStart(4, '0');
    return `${prefix}${seq}`;
  }
};

// 工序管理
export const ProcessStorage = {
  getAll: (): Process[] => {
    const processes = Storage.get<Process>(KEYS.PROCESSES);
    return processes.sort((a, b) => a.sort - b.sort);
  },
  getById: (id: string): Process | null => Storage.getById<Process>(KEYS.PROCESSES, id),
  add: (process: Process): Process => Storage.add(KEYS.PROCESSES, process),
  update: (id: string, updates: Partial<Process>): Process | null => 
    Storage.update<Process>(KEYS.PROCESSES, id, updates),
  delete: (id: string): boolean => Storage.delete<Process>(KEYS.PROCESSES, id),
  reorder: (processes: Process[]): void => {
    Storage.set(KEYS.PROCESSES, processes);
  }
};

// 进销存管理
export const StockStorage = {
  getAll: (): StockRecord[] => Storage.get<StockRecord>(KEYS.STOCK_RECORDS),
  getByItem: (itemType: string, itemId: string): StockRecord[] => {
    const records = Storage.get<StockRecord>(KEYS.STOCK_RECORDS);
    return records.filter(r => r.itemType === itemType && r.itemId === itemId);
  },
  getByDate: (startDate: string, endDate: string): StockRecord[] => {
    const records = Storage.get<StockRecord>(KEYS.STOCK_RECORDS);
    return records.filter(r => r.createdAt >= startDate && r.createdAt <= endDate);
  },
  add: (record: StockRecord): StockRecord => {
    // 更新库存
    if (record.itemType === 'fabric') {
      FabricStorage.updateStock(record.itemId, record.type === 'in' ? record.quantity : -record.quantity);
    } else {
      AccessoryStorage.updateStock(record.itemId, record.type === 'in' ? record.quantity : -record.quantity);
    }
    return Storage.add(KEYS.STOCK_RECORDS, record);
  },
  delete: (id: string): boolean => Storage.delete<StockRecord>(KEYS.STOCK_RECORDS, id)
};

// 员工管理
export const EmployeeStorage = {
  getAll: (): Employee[] => Storage.get<Employee>(KEYS.EMPLOYEES),
  getById: (id: string): Employee | null => Storage.getById<Employee>(KEYS.EMPLOYEES, id),
  getActive: (): Employee[] => {
    const employees = Storage.get<Employee>(KEYS.EMPLOYEES);
    return employees.filter(e => e.status === 'active');
  },
  add: (employee: Employee): Employee => Storage.add(KEYS.EMPLOYEES, employee),
  update: (id: string, updates: Partial<Employee>): Employee | null => 
    Storage.update<Employee>(KEYS.EMPLOYEES, id, updates),
  delete: (id: string): boolean => Storage.delete<Employee>(KEYS.EMPLOYEES, id)
};

// 计件工资管理
export const PieceWorkStorage = {
  getAll: (): PieceWorkRecord[] => Storage.get<PieceWorkRecord>(KEYS.PIECE_WORKS),
  getByEmployee: (employeeId: string): PieceWorkRecord[] => {
    const records = Storage.get<PieceWorkRecord>(KEYS.PIECE_WORKS);
    return records.filter(r => r.employeeId === employeeId);
  },
  getByDate: (startDate: string, endDate: string): PieceWorkRecord[] => {
    const records = Storage.get<PieceWorkRecord>(KEYS.PIECE_WORKS);
    return records.filter(r => r.date >= startDate && r.date <= endDate);
  },
  getByEmployeeAndDate: (employeeId: string, startDate: string, endDate: string): PieceWorkRecord[] => {
    const records = Storage.get<PieceWorkRecord>(KEYS.PIECE_WORKS);
    return records.filter(r => r.employeeId === employeeId && r.date >= startDate && r.date <= endDate);
  },
  add: (record: PieceWorkRecord): PieceWorkRecord => Storage.add(KEYS.PIECE_WORKS, record),
  update: (id: string, updates: Partial<PieceWorkRecord>): PieceWorkRecord | null => 
    Storage.update<PieceWorkRecord>(KEYS.PIECE_WORKS, id, updates),
  delete: (id: string): boolean => Storage.delete<PieceWorkRecord>(KEYS.PIECE_WORKS, id),
  getStats: (employeeId: string, startDate: string, endDate: string) => {
    const records = PieceWorkStorage.getByEmployeeAndDate(employeeId, startDate, endDate);
    return {
      totalQuantity: records.reduce((sum, r) => sum + r.quantity, 0),
      totalAmount: records.reduce((sum, r) => sum + r.total, 0),
      recordCount: records.length
    };
  }
};

// 地址管理
export const AddressStorage = {
  getAll: (): Address[] => Storage.get<Address>(KEYS.ADDRESSES),
  getByUser: (userId: string): Address[] => {
    const addresses = Storage.get<Address>(KEYS.ADDRESSES);
    return addresses.filter(a => a.userId === userId);
  },
  getDefault: (userId: string): Address | null => {
    const addresses = AddressStorage.getByUser(userId);
    return addresses.find(a => a.isDefault) || addresses[0] || null;
  },
  getExpressDefault: (userId: string): Address | null => {
    const addresses = AddressStorage.getByUser(userId);
    return addresses.find(a => a.isExpressDefault) || AddressStorage.getDefault(userId);
  },
  add: (address: Address): Address => {
    if (address.isDefault) {
      const addresses = AddressStorage.getByUser(address.userId);
      addresses.forEach(a => {
        if (a.isDefault) {
          Storage.update<Address>(KEYS.ADDRESSES, a.id, { isDefault: false });
        }
      });
    }
    return Storage.add(KEYS.ADDRESSES, address);
  },
  update: (id: string, updates: Partial<Address>): Address | null => 
    Storage.update<Address>(KEYS.ADDRESSES, id, updates),
  delete: (id: string): boolean => Storage.delete<Address>(KEYS.ADDRESSES, id),
  // 设置快递默认地址
  setExpressDefault: (id: string, userId: string): void => {
    const addresses = AddressStorage.getByUser(userId);
    addresses.forEach(a => {
      Storage.update<Address>(KEYS.ADDRESSES, a.id, { isExpressDefault: false });
    });
    Storage.update<Address>(KEYS.ADDRESSES, id, { isExpressDefault: true });
  }
};

// 日志管理
export const LogStorage = {
  getAll: (): ActionLog[] => Storage.get<ActionLog>(KEYS.LOGS),
  add: (log: ActionLog): ActionLog => {
    const logs = Storage.get<ActionLog>(KEYS.LOGS);
    logs.push(log);
    if (logs.length > 1000) {
      logs.shift();
    }
    Storage.set(KEYS.LOGS, logs);
    return log;
  },
  clear: (): void => {
    Storage.set(KEYS.LOGS, []);
  }
};

// 邀请码管理
export const InviteCodeStorage = {
  getAll: (): InviteCode[] => Storage.get<InviteCode>(KEYS.INVITE_CODES),
  getById: (id: string): InviteCode | null => Storage.getById<InviteCode>(KEYS.INVITE_CODES, id),
  getByCode: (code: string): InviteCode | null => {
    const codes = Storage.get<InviteCode>(KEYS.INVITE_CODES);
    return codes.find(c => c.code === code) || null;
  },
  getByType: (type: 'manager' | 'operator'): InviteCode[] => {
    const codes = Storage.get<InviteCode>(KEYS.INVITE_CODES);
    return codes.filter(c => c.type === type);
  },
  getByParent: (parentId: string): InviteCode[] => {
    const codes = Storage.get<InviteCode>(KEYS.INVITE_CODES);
    return codes.filter(c => c.parentId === parentId);
  },
  getUnused: (): InviteCode[] => {
    const codes = Storage.get<InviteCode>(KEYS.INVITE_CODES);
    return codes.filter(c => !c.usedBy);
  },
  add: (code: InviteCode): InviteCode => Storage.add(KEYS.INVITE_CODES, code),
  update: (id: string, updates: Partial<InviteCode>): InviteCode | null => 
    Storage.update<InviteCode>(KEYS.INVITE_CODES, id, updates),
  delete: (id: string): boolean => Storage.delete<InviteCode>(KEYS.INVITE_CODES, id),
  // 生成6位随机邀请码
  generateCode: (): string => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    const existingCodes = InviteCodeStorage.getAll().map(c => c.code);
    do {
      code = '';
      for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
    } while (existingCodes.includes(code));
    return code;
  }
};

// 客服管理
export const CustomerServiceStorage = {
  getAll: (): CustomerService[] => Storage.get<CustomerService>(KEYS.CUSTOMER_SERVICES),
  getById: (id: string): CustomerService | null => Storage.getById<CustomerService>(KEYS.CUSTOMER_SERVICES, id),
  getActive: (): CustomerService[] => {
    const services = Storage.get<CustomerService>(KEYS.CUSTOMER_SERVICES);
    return services.filter(s => s.status === 'active');
  },
  add: (service: CustomerService): CustomerService => Storage.add(KEYS.CUSTOMER_SERVICES, service),
  update: (id: string, updates: Partial<CustomerService>): CustomerService | null => 
    Storage.update<CustomerService>(KEYS.CUSTOMER_SERVICES, id, updates),
  delete: (id: string): boolean => Storage.delete<CustomerService>(KEYS.CUSTOMER_SERVICES, id)
};

// 系统配置管理
export const SystemConfigStorage = {
  get: (key: string, defaultValue?: any): any => {
    const configs = Storage.get<SystemConfig>(KEYS.SYSTEM_CONFIG);
    const config = configs.find(c => c.key === key);
    return config ? config.value : defaultValue;
  },
  set: (key: string, value: any, description?: string): void => {
    const configs = Storage.get<SystemConfig>(KEYS.SYSTEM_CONFIG);
    const index = configs.findIndex(c => c.key === key);
    if (index >= 0) {
      configs[index] = { ...configs[index], value };
    } else {
      configs.push({ id: 'config_' + Date.now(), key, value, description });
    }
    Storage.set(KEYS.SYSTEM_CONFIG, configs);
  },
  getAll: (): SystemConfig[] => Storage.get<SystemConfig>(KEYS.SYSTEM_CONFIG)
};

// 初始化默认数据
export function initDefaultData() {
  // 初始化默认管理员
  const users = UserStorage.getAll();
  if (!users.some(u => u.account === 'admin')) {
    UserStorage.add({
      id: 'admin_' + Date.now(),
      account: 'admin',
      password: btoa('admin123'),
      username: '总管理员',
      role: 'admin',
      storeId: null,
      createdAt: new Date().toISOString()
    });
  }

  // 初始化默认门店
  const stores = StoreStorage.getAll();
  if (stores.length === 0) {
    StoreStorage.add({
      id: 'store_' + Date.now(),
      name: '总店',
      province: '广东省',
      city: '广州市',
      district: '天河区',
      address: '天河路1号',
      contact: '管理员',
      phone: '13800138000',
      balance: 0,
      totalAsset: 0,
      createdAt: new Date().toISOString()
    });
  }

  // 初始化默认品类
  const categories = CategoryStorage.getAll();
  if (categories.length === 0) {
    const defaultCategories = [
      {
        id: 'cat_men',
        name: '新中式男装',
        icon: '👔',
        type: 'men',
        sort: 0,
        subCategories: [
          { id: 'men_shirt', name: '新中式衬衫', type: 'shirt', desc: '传统立领设计' },
          { id: 'men_jacket', name: '新中式外套', type: 'jacket', desc: '经典盘扣款式' },
          { id: 'men_vest', name: '新中式马甲', type: 'vest', desc: '修身马甲版型' }
        ]
      },
      {
        id: 'cat_women',
        name: '新中式女装',
        icon: '👗',
        type: 'women',
        sort: 1,
        subCategories: [
          { id: 'women_shirt', name: '新中式衬衫', type: 'shirt', desc: '优雅立领设计' },
          { id: 'women_jacket', name: '新中式外套', type: 'jacket', desc: '精致盘扣款式' },
          { id: 'women_vest', name: '新中式马甲', type: 'vest', desc: '时尚马甲版型' }
        ]
      },
      {
        id: 'cat_men_suit',
        name: '新中式男套装',
        icon: '🤵',
        type: 'menSuit',
        sort: 2,
        subTypes: ['top', 'pants'],
        subCategories: [
          { id: 'mensuit_shirt', name: '新中式衬衫', type: 'shirt', desc: '套装上衣' },
          { id: 'mensuit_jacket', name: '新中式外套', type: 'jacket', desc: '套装外套' },
          { id: 'mensuit_pants', name: '套装裤子', type: 'pants', desc: '配套长裤' }
        ]
      },
      {
        id: 'cat_women_suit',
        name: '新中式女套装',
        icon: '👘',
        type: 'womenSuit',
        sort: 3,
        subTypes: ['top', 'pants'],
        subCategories: [
          { id: 'womensuit_shirt', name: '新中式衬衫', type: 'shirt', desc: '套装上衣' },
          { id: 'womensuit_jacket', name: '新中式外套', type: 'jacket', desc: '套装外套' },
          { id: 'womensuit_pants', name: '套装裤子', type: 'pants', desc: '配套长裤' }
        ]
      },
      {
        id: 'cat_men_pants',
        name: '男裤',
        icon: '👖',
        type: 'menPants',
        sort: 4,
        subCategories: [
          { id: 'menpants_straight', name: '直筒松紧裤', type: 'straight', desc: '舒适直筒版型' },
          { id: 'menpants_wide', name: '阔腿休闲裤', type: 'wide', desc: '宽松阔腿裤' }
        ]
      },
      {
        id: 'cat_women_pants',
        name: '女裤',
        icon: '🩳',
        type: 'womenPants',
        sort: 5,
        subCategories: [
          { id: 'womenpants_straight', name: '直筒松紧裤', type: 'straight', desc: '舒适直筒版型' },
          { id: 'womenpants_wide', name: '阔腿休闲裤', type: 'wide', desc: '宽松阔腿裤' }
        ]
      }
    ];
    defaultCategories.forEach(cat => CategoryStorage.add(cat as Category));
  }

  // 初始化默认工序
  const processes = ProcessStorage.getAll();
  if (processes.length === 0) {
    const defaultProcesses = ['裁床', '印花/绣花', '车缝', '质检', '后整', '包装', '入库'];
    defaultProcesses.forEach((name, index) => {
      ProcessStorage.add({
        id: 'process_' + Date.now() + '_' + index,
        name,
        sort: index,
        price: 0,
        description: ''
      });
    });
  }

  // 初始化默认辅料品类
  const accessoryTypes = AccessoryTypeStorage.getAll();
  if (accessoryTypes.length === 0) {
    const defaultTypes = [
      { id: 'type_button', name: '扣子', sort: 0 },
      { id: 'type_decoration', name: '装饰', sort: 1 },
      { id: 'type_other', name: '其他', sort: 2 }
    ];
    defaultTypes.forEach(type => AccessoryTypeStorage.add(type));
  }

  // 初始化默认面料
  const fabrics = FabricStorage.getAll();
  if (fabrics.length === 0) {
    FabricStorage.add({
      id: 'fabric_' + Date.now(),
      name: '真丝素绉缎',
      code: 'ZS-001',
      image: '',
      price: 280,
      unit: '米',
      stock: 100,
      minStock: 20,
      supplier: '杭州丝绸厂',
      description: '高档真丝面料',
      status: 'active',
      createdAt: new Date().toISOString()
    });
    FabricStorage.add({
      id: 'fabric_' + (Date.now() + 1),
      name: '棉麻混纺',
      code: 'CM-001',
      image: '',
      price: 120,
      unit: '米',
      stock: 200,
      minStock: 30,
      supplier: '江苏纺织厂',
      description: '舒适棉麻面料',
      status: 'active',
      createdAt: new Date().toISOString()
    });
  }

  // 初始化默认辅料
  const accessories = AccessoryStorage.getAll();
  if (accessories.length === 0) {
    AccessoryStorage.add({
      id: 'acc_' + Date.now(),
      name: '贝扣',
      type: 'button',
      typeName: '扣子',
      image: '',
      price: 5,
      unit: '个',
      stock: 500,
      minStock: 100,
      status: 'active',
      createdAt: new Date().toISOString()
    });
    AccessoryStorage.add({
      id: 'acc_' + (Date.now() + 1),
      name: '盘扣',
      type: 'button',
      typeName: '扣子',
      image: '',
      price: 15,
      unit: '对',
      stock: 200,
      minStock: 50,
      status: 'active',
      createdAt: new Date().toISOString()
    });
  }

  // 初始化系统配置
  const maxProducts = SystemConfigStorage.get('maxProductsPerOrder');
  if (maxProducts === undefined) {
    SystemConfigStorage.set('maxProductsPerOrder', 3, '每单最多可选款式数量');
  }
  const maxFabrics = SystemConfigStorage.get('maxFabricsPerOrder');
  if (maxFabrics === undefined) {
    SystemConfigStorage.set('maxFabricsPerOrder', 3, '每单最多可选面料数量');
  }
  const maxRemarkImages = SystemConfigStorage.get('maxRemarkImages');
  if (maxRemarkImages === undefined) {
    SystemConfigStorage.set('maxRemarkImages', 4, '备注最多可上传图片数量');
  }
}
