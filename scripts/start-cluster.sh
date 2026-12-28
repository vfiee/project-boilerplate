#!/bin/bash

# 数据库集群管理脚本 (MongoDB + Redis)

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印带颜色的消息
print_message() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}================================${NC}"
    echo -e "${BLUE}  数据库集群管理工具${NC}"
    echo -e "${BLUE}  MongoDB + Redis${NC}"
    echo -e "${BLUE}================================${NC}"
}

# 检查Docker和Docker Compose
check_prerequisites() {
    print_message "检查系统依赖..."
    
    if ! command -v docker &> /dev/null; then
        print_error "Docker 未安装，请先安装 Docker"
        exit 1
    fi
    
    # 检查 Docker 是否正在运行
    if ! docker info &> /dev/null; then
        print_error "Docker 未启动，请先启动 Docker"
        print_message "Mac 用户请启动 Docker Desktop"
        print_message "Linux 用户请运行: sudo systemctl start docker"
        print_message "Windows 用户请启动 Docker Desktop"
        exit 1
    fi
    
    # 检查 Docker Compose 命令（兼容 Mac 环境）
    DOCKER_COMPOSE_CMD=""
    if command -v docker-compose &> /dev/null; then
        DOCKER_COMPOSE_CMD="docker-compose"
        print_message "使用 docker-compose 命令"
    elif docker compose version &> /dev/null; then
        DOCKER_COMPOSE_CMD="docker compose"
        print_message "使用 docker compose 命令"
    else
        print_error "Docker Compose 未安装，请先安装 Docker Compose"
        exit 1
    fi
    
    # 将命令保存为全局变量供后续使用
    export DOCKER_COMPOSE_CMD
    
    print_message "系统依赖检查完成"
}

# 创建必要目录
create_directories() {
    print_message "创建必要目录..."
    mkdir -p logs scripts
    print_message "目录创建完成"
}

# 启动整个集群
start_cluster() {
    print_message "启动数据库集群..."
    $DOCKER_COMPOSE_CMD up -d
    
    print_message "等待服务启动..."
    sleep 15
    
    print_message "检查容器状态..."
    $DOCKER_COMPOSE_CMD ps
}

# 停止整个集群
stop_cluster() {
    print_message "停止数据库集群..."
    $DOCKER_COMPOSE_CMD down
    print_message "集群已停止"
}

# 重启整个集群
restart_cluster() {
    print_message "重启数据库集群..."
    $DOCKER_COMPOSE_CMD restart
    print_message "集群重启完成"
}

# 查看状态
show_status() {
    print_message "集群状态："
    $DOCKER_COMPOSE_CMD ps
    
    echo ""
    print_message "容器资源使用情况："
    docker stats --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}\t{{.BlockIO}}"
}

# 查看日志
show_logs() {
    local service=${1:-mongodb01}
    print_message "查看 $service 的日志："
    $DOCKER_COMPOSE_CMD logs -f $service
}

# 连接到 MongoDB 副本集
connect_mongodb() {
    print_message "连接到 MongoDB 副本集..."
    docker exec -it mongodb_primary mongosh
}

# 连接到 Redis
connect_redis() {
    print_message "连接到 Redis..."
    docker exec -it redis redis-cli
}

# 检查 MongoDB 副本集状态
check_mongodb_status() {
    print_message "检查 MongoDB 副本集状态..."
    docker exec mongodb_primary mongosh --eval "rs.status()" --quiet
}

# 检查 Redis 状态
check_redis_status() {
    print_message "检查 Redis 状态..."
    docker exec redis redis-cli ping
}

# 检查 Bull Board 状态
check_bullboard_status() {
    print_message "检查 Bull Board 状态..."
    if curl -s http://localhost:3010 > /dev/null; then
        print_message "Bull Board 运行正常，访问地址: http://localhost:3010"
        print_message "用户名: admin, 密码: admin123"
    else
        print_warning "Bull Board 可能未完全启动，请稍后重试"
    fi
}

# 等待服务就绪
wait_for_services() {
    print_message "等待服务就绪..."
    
    # 等待 Redis
    print_message "等待 Redis 启动..."
    for i in {1..30}; do
        if docker exec redis redis-cli ping > /dev/null 2>&1; then
            print_message "Redis 已就绪"
            break
        fi
        echo "等待 Redis ($i/30)..."
        sleep 2
    done
    
    # 等待 MongoDB 主节点
    print_message "等待 MongoDB 主节点启动..."
    for i in {1..60}; do
        if docker exec mongodb_primary mongosh --eval "db.adminCommand('ping')" > /dev/null 2>&1; then
            print_message "MongoDB 主节点已就绪"
            break
        fi
        echo "等待 MongoDB 主节点 ($i/60)..."
        sleep 2
    done
    
    # 等待副本集初始化
    print_message "等待副本集初始化..."
    for i in {1..30}; do
        if docker exec mongodb_primary mongosh --eval "rs.status().ok" --quiet 2>/dev/null | grep -q "1"; then
            print_message "MongoDB 副本集已就绪"
            break
        fi
        echo "等待副本集初始化 ($i/30)..."
        sleep 3
    done
}

# 清理集群
cleanup_cluster() {
    print_warning "这将删除所有数据和容器，确定继续吗？(y/N)"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        print_message "清理数据库集群..."
        $DOCKER_COMPOSE_CMD down -v --rmi all
        rm -rf logs scripts
        print_message "清理完成"
    else
        print_message "取消清理操作"
    fi
}

# 显示服务信息
show_service_info() {
    print_message "服务访问信息："
    echo ""
    echo "MongoDB 副本集:"
    echo "  主节点: localhost:27017"
    echo "  从节点1: localhost:27018"
    echo "  从节点2: localhost:27019"
    echo "  连接命令: docker exec -it mongodb_primary mongosh"
    echo ""
    echo "Redis:"
    echo "  地址: localhost:6379"
    echo "  连接命令: docker exec -it redis redis-cli"
    echo ""
    echo "Bull Board (Redis 管理界面):"
    echo "  地址: http://localhost:3010"
    echo "  用户名: admin"
    echo "  密码: admin123"
    echo ""
}

# 显示帮助信息
show_help() {
    echo "用法: $0 [命令]"
    echo ""
    echo "命令:"
    echo "  start      启动整个集群"
    echo "  stop       停止整个集群"
    echo "  restart    重启整个集群"
    echo "  status     查看集群状态"
    echo "  logs       查看日志 (可选参数: 服务名)"
    echo "  mongodb    连接到 MongoDB"
    echo "  redis      连接到 Redis"
    echo "  check      检查服务状态"
    echo "  wait       等待服务就绪"
    echo "  info       显示服务访问信息"
    echo "  cleanup    清理集群和数据"
    echo "  help       显示此帮助信息"
    echo ""
    echo "服务名:"
    echo "  redis, redis-bullboard, mongodb01, mongodb02, mongodb03, init-replica"
    echo ""
    echo "示例:"
    echo "  $0 start"
    echo "  $0 logs redis"
    echo "  $0 status"
    echo "  $0 check"
    echo "  $0 mongodb"
}

# 主函数
main() {
    print_header
    
    case "${1:-help}" in
        start)
            check_prerequisites
            create_directories
            start_cluster
            wait_for_services
            show_service_info
            ;;
        stop)
            check_prerequisites
            stop_cluster
            ;;
        restart)
            check_prerequisites
            restart_cluster
            wait_for_services
            ;;
        status)
            check_prerequisites
            show_status
            ;;
        logs)
            check_prerequisites
            show_logs "$2"
            ;;
        mongodb)
            check_prerequisites
            connect_mongodb
            ;;
        redis)
            check_prerequisites
            connect_redis
            ;;
        check)
            check_prerequisites
            check_redis_status
            echo ""
            check_mongodb_status
            echo ""
            check_bullboard_status
            ;;
        wait)
            check_prerequisites
            wait_for_services
            ;;
        info)
            show_service_info
            ;;
        cleanup)
            check_prerequisites
            cleanup_cluster
            ;;
        help|*)
            show_help
            ;;
    esac
}

# 执行主函数
main "$@" 