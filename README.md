# 新中式男女装定制系统 - 部署指南

## 项目结构

```
xinzhongshi-deploy/
├── backend/          # Spring Boot后端项目
├── frontend/         # React前端项目
├── database/         # 数据库SQL文件
├── nginx/            # Nginx配置文件
└── README.md         # 部署说明
```

## 环境要求

- Java 17+
- MySQL 8.0+
- Node.js 18+
- Nginx

## 部署步骤

### 1. 数据库部署

```bash
# 登录MySQL
mysql -u root -p

# 创建数据库
CREATE DATABASE xinzhongshi DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 导入数据表结构
mysql -u root -p xinzhongshi < database/schema.sql
```

### 2. 后端部署

```bash
cd backend

# 修改数据库配置
vim src/main/resources/application.yml
# 修改以下配置：
# spring.datasource.url: jdbc:mysql://localhost:3306/xinzhongshi?...
# spring.datasource.username: root
# spring.datasource.password: 你的密码

# 编译打包
mvn clean package -DskipTests

# 运行
java -jar target/xinzhongshi-system-1.0.0.jar

# 或使用nohup后台运行
nohup java -jar target/xinzhongshi-system-1.0.0.jar > app.log 2>&1 &
```

### 3. 前端部署

```bash
cd frontend

# 安装依赖
npm install

# 修改API地址（如果需要）
vim .env.production
# VITE_API_URL=http://你的服务器IP:8080/api

# 构建
npm run build

# 将dist文件夹内容复制到Nginx目录
cp -r dist/* /www/wwwroot/xinzhongshi/frontend/
```

### 4. Nginx配置

```bash
# 复制配置文件
sudo cp nginx/nginx.conf /etc/nginx/conf.d/xinzhongshi.conf

# 创建目录
sudo mkdir -p /www/wwwroot/xinzhongshi/frontend
sudo mkdir -p /www/wwwroot/xinzhongshi/uploads

# 测试配置
sudo nginx -t

# 重载Nginx
sudo nginx -s reload
```

### 5. 系统服务配置（可选）

创建后端服务文件 `/etc/systemd/system/xinzhongshi.service`：

```ini
[Unit]
Description=Xinzhongshi System
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/www/wwwroot/xinzhongshi/backend
ExecStart=/usr/bin/java -jar target/xinzhongshi-system-1.0.0.jar
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

启用服务：

```bash
sudo systemctl daemon-reload
sudo systemctl enable xinzhongshi
sudo systemctl start xinzhongshi
sudo systemctl status xinzhongshi
```

## 默认账号

- 管理员账号：`admin`
- 默认密码：`admin123`

## 目录说明

### 阿里云轻服务器部署路径

```
/www/wwwroot/xinzhongshi/
├── backend/          # 后端jar包和配置
├── frontend/         # 前端静态文件
├── uploads/          # 上传文件存储
└── logs/             # 日志文件
```

## 常见问题

### 1. 跨域问题

确保Nginx配置中已添加跨域头：

```nginx
add_header 'Access-Control-Allow-Origin' '*' always;
add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS' always;
```

### 2. 数据库连接失败

检查：
- MySQL服务是否启动
- 数据库配置是否正确
- 防火墙是否放行3306端口

### 3. 文件上传失败

检查：
- `/www/wwwroot/xinzhongshi/uploads/` 目录是否存在且有写入权限
- Nginx配置中的上传大小限制

### 4. 前端API调用失败

检查：
- 前端`.env.production`中的API地址是否正确
- 后端服务是否正常运行
- Nginx代理配置是否正确

## 更新部署

### 前端更新

```bash
cd frontend
npm run build
sudo cp -r dist/* /www/wwwroot/xinzhongshi/frontend/
```

### 后端更新

```bash
cd backend
mvn clean package -DskipTests
sudo systemctl restart xinzhongshi
```

## 备份

### 数据库备份

```bash
mysqldump -u root -p xinzhongshi > backup_$(date +%Y%m%d).sql
```

### 上传文件备份

```bash
tar -czvf uploads_backup_$(date +%Y%m%d).tar.gz /www/wwwroot/xinzhongshi/uploads/
```
