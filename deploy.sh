#!/bin/bash

# 新中式男女装定制系统 - 一键部署脚本
# 适用于阿里云轻服务器

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置
DEPLOY_DIR="/www/wwwroot/xinzhongshi"
DB_NAME="xinzhongshi"
DB_USER="root"
DB_PASS=""

# 打印信息
print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

# 检查命令是否存在
check_command() {
    if ! command -v $1 &> /dev/null; then
        print_error "$1 未安装，请先安装"
        exit 1
    fi
}

# 初始化
init() {
    print_info "开始部署新中式男女装定制系统..."
    
    # 检查必要命令
    check_command java
    check_command mysql
    check_command nginx
    check_command npm
    check_command mvn
    
    print_info "环境检查通过"
}

# 创建目录结构
create_dirs() {
    print_info "创建目录结构..."
    sudo mkdir -p $DEPLOY_DIR/{backend,frontend,uploads,logs}
    sudo chmod -R 755 $DEPLOY_DIR
}

# 部署数据库
deploy_database() {
    print_info "部署数据库..."
    
    # 读取数据库密码
    read -sp "请输入MySQL root密码: " DB_PASS
    echo
    
    # 创建数据库
    mysql -u$DB_USER -p$DB_PASS -e "CREATE DATABASE IF NOT EXISTS $DB_NAME DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;" || {
        print_error "数据库创建失败"
        exit 1
    }
    
    # 导入表结构
    mysql -u$DB_USER -p$DB_PASS $DB_NAME < database/schema.sql || {
        print_error "数据库表结构导入失败"
        exit 1
    }
    
    print_info "数据库部署完成"
}

# 部署后端
deploy_backend() {
    print_info "部署后端服务..."
    
    cd backend
    
    # 修改数据库配置
    print_info "请确认数据库配置..."
    read -p "数据库地址 [localhost]: " db_host
    db_host=${db_host:-localhost}
    read -p "数据库用户名 [root]: " db_user
    db_user=${db_user:-root}
    read -sp "数据库密码: " db_pass
    echo
    
    # 更新配置文件
    sed -i "s|url: jdbc:mysql://localhost:3306/xinzhongshi|url: jdbc:mysql://$db_host:3306/$DB_NAME|g" src/main/resources/application.yml
    sed -i "s/username: root/username: $db_user/g" src/main/resources/application.yml
    sed -i "s/password: your_password_here/password: $db_pass/g" src/main/resources/application.yml
    
    # 编译打包
    print_info "编译后端项目..."
    mvn clean package -DskipTests || {
        print_error "后端编译失败"
        exit 1
    }
    
    # 复制jar包
    cp target/xinzhongshi-system-1.0.0.jar $DEPLOY_DIR/backend/
    cp src/main/resources/application.yml $DEPLOY_DIR/backend/
    
    cd ..
    print_info "后端部署完成"
}

# 部署前端
deploy_frontend() {
    print_info "部署前端..."
    
    cd frontend
    
    # 安装依赖
    print_info "安装前端依赖..."
    npm install || {
        print_error "前端依赖安装失败"
        exit 1
    }
    
    # 构建
    print_info "构建前端项目..."
    npm run build || {
        print_error "前端构建失败"
        exit 1
    }
    
    # 复制到部署目录
    cp -r dist/* $DEPLOY_DIR/frontend/
    
    cd ..
    print_info "前端部署完成"
}

# 配置Nginx
config_nginx() {
    print_info "配置Nginx..."
    
    # 复制配置文件
    sudo cp nginx/nginx.conf /etc/nginx/conf.d/xinzhongshi.conf
    
    # 测试配置
    sudo nginx -t || {
        print_error "Nginx配置测试失败"
        exit 1
    }
    
    # 重载Nginx
    sudo nginx -s reload
    
    print_info "Nginx配置完成"
}

# 创建系统服务
create_service() {
    print_info "创建系统服务..."
    
    sudo tee /etc/systemd/system/xinzhongshi.service > /dev/null <<EOF
[Unit]
Description=Xinzhongshi System
After=network.target mysql.service

[Service]
Type=simple
User=root
WorkingDirectory=$DEPLOY_DIR/backend
ExecStart=/usr/bin/java -jar $DEPLOY_DIR/backend/xinzhongshi-system-1.0.0.jar
Restart=always
RestartSec=10
StandardOutput=append:$DEPLOY_DIR/logs/app.log
StandardError=append:$DEPLOY_DIR/logs/error.log

[Install]
WantedBy=multi-user.target
EOF

    sudo systemctl daemon-reload
    sudo systemctl enable xinzhongshi
    
    print_info "系统服务创建完成"
}

# 启动服务
start_service() {
    print_info "启动后端服务..."
    sudo systemctl start xinzhongshi
    
    sleep 3
    
    # 检查服务状态
    if sudo systemctl is-active --quiet xinzhongshi; then
        print_info "后端服务启动成功"
    else
        print_error "后端服务启动失败，请检查日志"
        sudo journalctl -u xinzhongshi -n 20
        exit 1
    fi
}

# 显示部署信息
show_info() {
    echo
    echo "=========================================="
    echo -e "${GREEN}部署完成！${NC}"
    echo "=========================================="
    echo
    echo "访问地址: http://你的服务器IP"
    echo "管理员账号: admin"
    echo "管理员密码: admin123"
    echo
    echo "后端服务: systemctl {start|stop|restart|status} xinzhongshi"
    echo "日志文件: $DEPLOY_DIR/logs/"
    echo "上传文件: $DEPLOY_DIR/uploads/"
    echo
    echo "=========================================="
}

# 主函数
main() {
    init
    create_dirs
    deploy_database
    deploy_backend
    deploy_frontend
    config_nginx
    create_service
    start_service
    show_info
}

# 运行主函数
main
