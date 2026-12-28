#!/bin/bash

# 数据库集群监控脚本 (MongoDB + Redis)

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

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
    echo -e "${BLUE}  数据库集群监控${NC}"
    echo -e "${BLUE}  MongoDB + Redis${NC}"
    echo -e "${BLUE}================================${NC}"
}

# 检测 Docker Compose 命令
detect_docker_compose() {
    if command -v docker-compose &> /dev/null; then
        DOCKER_COMPOSE_CMD="docker-compose"
    elif docker compose version &> /dev/null; then
        DOCKER_COMPOSE_CMD="docker compose"
    else
        print_error "Docker Compose 未安装"
        exit 1
    fi
    export DOCKER_COMPOSE_CMD
}

# 检查 Docker 是否正在运行
check_docker_running() {
    if ! docker info &> /dev/null; then
        print_error "Docker 未启动，请先启动 Docker"
        print_message "Mac 用户请启动 Docker Desktop"
        print_message "Linux 用户请运行: sudo systemctl start docker"
        print_message "Windows 用户请启动 Docker Desktop"
        exit 1
    fi
}

# 检查容器状态
check_container_status() {
    print_message "检查容器状态..."
    
    local containers=(
        "redis"
        "redis-bullboard"
        "mongodb_primary"
        "mongodb_secondary1"
        "mongodb_secondary2"
    )
    
    for container in "${containers[@]}"; do
        if docker ps --format "table {{.Names}}\t{{.Status}}" | grep -q "$container"; then
            local status=$(docker ps --format "{{.Status}}" --filter "name=$container")
            echo -e "${GREEN}✓${NC} $container: $status"
        else
            echo -e "${RED}✗${NC} $container: 未运行"
        fi
    done
}

# 检查 Redis 健康状态
check_redis_health() {
    print_message "检查 Redis 健康状态..."
    
    if docker exec redis redis-cli ping > /dev/null 2>&1; then
        print_message "Redis 连接正常"
        
        # 检查 Redis 信息
        echo ""
        print_message "Redis 信息："
        docker exec redis redis-cli info server | grep -E "(redis_version|uptime_in_seconds|connected_clients|used_memory_human)"
        
        # 检查 Redis 内存使用
        echo ""
        print_message "Redis 内存使用："
        docker exec redis redis-cli info memory | grep -E "(used_memory_human|used_memory_peak_human|used_memory_rss_human)"
        
    else
        print_error "无法连接到 Redis"
    fi
}

# 检查 Bull Board 状态
check_bullboard_health() {
    print_message "检查 Bull Board 状态..."
    
    if curl -s http://localhost:3010 > /dev/null; then
        print_message "Bull Board 运行正常"
        print_message "访问地址: http://localhost:3010"
        print_message "用户名: admin, 密码: admin123"
    else
        print_warning "Bull Board 无法访问，可能未完全启动"
    fi
}

# 检查 MongoDB 副本集健康状态
check_mongodb_health() {
    print_message "检查 MongoDB 副本集健康状态..."
    
    # 等待服务启动
    sleep 5
    
    # 检查主节点连接
    if docker exec mongodb_primary mongosh --eval "db.adminCommand('ping')" > /dev/null 2>&1; then
        print_message "MongoDB 主节点连接正常"
        
        # 检查副本集状态
        echo ""
        print_message "副本集状态："
        docker exec mongodb_primary mongosh --eval "rs.status()" --quiet
        
        # 检查副本集配置
        echo ""
        print_message "副本集配置："
        docker exec mongodb_primary mongosh --eval "rs.conf()" --quiet
        
    else
        print_error "无法连接到 MongoDB 主节点，副本集可能未完全启动"
    fi
}

# 检查资源使用情况
check_resource_usage() {
    print_message "检查资源使用情况..."
    
    echo ""
    docker stats --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}\t{{.BlockIO}}"
}

# 检查日志错误
check_logs() {
    print_message "检查最近的错误日志..."
    
    local containers=(
        "redis"
        "redis-bullboard"
        "mongodb_primary"
        "mongodb_secondary1"
        "mongodb_secondary2"
    )
    
    for container in "${containers[@]}"; do
        echo ""
        echo "=== $container 错误日志 ==="
        docker logs --tail 10 "$container" 2>&1 | grep -i "error\|warn\|fail" || echo "无错误日志"
    done
}

# MongoDB 性能指标
check_mongodb_performance() {
    print_message "检查 MongoDB 性能指标..."
    
    if docker exec mongodb_primary mongosh --eval "db.adminCommand('ping')" > /dev/null 2>&1; then
        echo ""
        print_message "数据库统计信息："
        docker exec mongodb_primary mongosh --eval "
            db.adminCommand('serverStatus').metrics
        " --quiet
        
        echo ""
        print_message "连接数："
        docker exec mongodb_primary mongosh --eval "
            db.serverStatus().connections
        " --quiet
        
        echo ""
        print_message "操作统计："
        docker exec mongodb_primary mongosh --eval "
            db.serverStatus().opcounters
        " --quiet
    fi
}

# Redis 性能指标
check_redis_performance() {
    print_message "检查 Redis 性能指标..."
    
    if docker exec redis redis-cli ping > /dev/null 2>&1; then
        echo ""
        print_message "Redis 统计信息："
        docker exec redis redis-cli info stats | grep -E "(total_commands_processed|total_connections_received|keyspace_hits|keyspace_misses)"
        
        echo ""
        print_message "Redis 命令统计："
        docker exec redis redis-cli info commandstats
    fi
}

# 检查数据同步状态
check_sync_status() {
    print_message "检查数据同步状态..."
    
    if docker exec mongodb_primary mongosh --eval "db.adminCommand('ping')" > /dev/null 2>&1; then
        echo ""
        print_message "副本集成员状态："
        docker exec mongodb_primary mongosh --eval "
            rs.status().members.forEach(function(member) {
                print('节点: ' + member.name + ', 状态: ' + member.stateStr + ', 延迟: ' + (member.optimeDate || 'N/A'));
            });
        " --quiet
    fi
}

# 检查网络连接
check_network_connectivity() {
    print_message "检查网络连接..."
    
    echo ""
    print_message "容器间网络连接测试："
    
    # 测试 Redis 到 MongoDB 的连接
    if docker exec redis ping -c 1 mongodb_primary > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} Redis -> MongoDB 主节点: 正常"
    else
        echo -e "${RED}✗${NC} Redis -> MongoDB 主节点: 失败"
    fi
    
    # 测试 MongoDB 节点间连接
    if docker exec mongodb_primary ping -c 1 mongodb_secondary1 > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} MongoDB 主节点 -> 从节点1: 正常"
    else
        echo -e "${RED}✗${NC} MongoDB 主节点 -> 从节点1: 失败"
    fi
    
    if docker exec mongodb_primary ping -c 1 mongodb_secondary2 > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} MongoDB 主节点 -> 从节点2: 正常"
    else
        echo -e "${RED}✗${NC} MongoDB 主节点 -> 从节点2: 失败"
    fi
}

# 生成报告
generate_report() {
    local report_file="cluster_report_$(date +%Y%m%d_%H%M%S).txt"
    
    print_message "生成集群报告: $report_file"
    
    {
        echo "数据库集群监控报告"
        echo "生成时间: $(date)"
        echo "=================================="
        echo ""
        
        echo "容器状态:"
        $DOCKER_COMPOSE_CMD ps
        
        echo ""
        echo "资源使用情况:"
        docker stats --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}\t{{.BlockIO}}"
        
        echo ""
        echo "Redis 信息:"
        docker exec redis redis-cli info server 2>/dev/null || echo "无法获取 Redis 信息"
        
        echo ""
        echo "MongoDB 副本集状态:"
        docker exec mongodb_primary mongosh --eval "rs.status()" --quiet 2>/dev/null || echo "无法获取副本集状态"
        
    } > "$report_file"
    
    print_message "报告已保存到: $report_file"
}

# 实时监控
real_time_monitor() {
    print_message "启动实时监控 (按 Ctrl+C 退出)..."
    
    while true; do
        clear
        print_header
        echo "更新时间: $(date)"
        echo ""
        
        check_container_status
        echo ""
        check_resource_usage
        echo ""
        
        # 检查 Redis 状态
        if docker exec redis redis-cli ping > /dev/null 2>&1; then
            echo -e "${GREEN}✓${NC} Redis: 运行正常"
        else
            echo -e "${RED}✗${NC} Redis: 连接失败"
        fi
        
        # 检查 MongoDB 状态
        if docker exec mongodb_primary mongosh --eval "db.adminCommand('ping')" > /dev/null 2>&1; then
            echo -e "${GREEN}✓${NC} MongoDB: 运行正常"
        else
            echo -e "${RED}✗${NC} MongoDB: 连接失败"
        fi
        
        sleep 5
    done
}

# 主函数
main() {
    print_header
    
    # 检测 Docker Compose 命令
    detect_docker_compose
    
    # 检查 Docker 是否正在运行
    check_docker_running
    
    case "${1:-all}" in
        containers)
            check_container_status
            ;;
        redis)
            check_redis_health
            ;;
        bullboard)
            check_bullboard_health
            ;;
        mongodb)
            check_mongodb_health
            ;;
        health)
            check_redis_health
            echo ""
            check_bullboard_health
            echo ""
            check_mongodb_health
            ;;
        resources)
            check_resource_usage
            ;;
        logs)
            check_logs
            ;;
        performance)
            check_redis_performance
            echo ""
            check_mongodb_performance
            ;;
        sync)
            check_sync_status
            ;;
        network)
            check_network_connectivity
            ;;
        report)
            generate_report
            ;;
        realtime)
            real_time_monitor
            ;;
        all)
            check_container_status
            echo ""
            check_redis_health
            echo ""
            check_bullboard_health
            echo ""
            check_mongodb_health
            echo ""
            check_resource_usage
            echo ""
            check_logs
            echo ""
            check_network_connectivity
            ;;
        *)
            echo "用法: $0 [选项]"
            echo ""
            echo "选项:"
            echo "  containers   检查容器状态"
            echo "  redis        检查 Redis 健康状态"
            echo "  bullboard    检查 Bull Board 状态"
            echo "  mongodb      检查 MongoDB 健康状态"
            echo "  health       检查所有服务健康状态"
            echo "  resources    检查资源使用情况"
            echo "  logs         检查错误日志"
            echo "  performance  检查性能指标"
            echo "  sync         检查数据同步状态"
            echo "  network      检查网络连接"
            echo "  report       生成完整报告"
            echo "  realtime     实时监控"
            echo "  all          执行所有检查 (默认)"
            ;;
    esac
}

# 执行主函数
main "$@" 