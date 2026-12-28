# 数据库集群管理脚本

本目录包含用于管理 MongoDB + Redis 数据库集群的脚本。

## 脚本说明

### 1. start-cluster.sh - 集群启动脚本

用于启动、停止、重启和管理整个数据库集群。

#### 使用方法

```bash
# 启动整个集群
./scripts/start-cluster.sh start

# 停止集群
./scripts/start-cluster.sh stop

# 重启集群
./scripts/start-cluster.sh restart

# 查看集群状态
./scripts/start-cluster.sh status

# 查看服务日志
./scripts/start-cluster.sh logs redis
./scripts/start-cluster.sh logs mongodb01

# 连接到 MongoDB
./scripts/start-cluster.sh mongodb

# 连接到 Redis
./scripts/start-cluster.sh redis

# 检查服务状态
./scripts/start-cluster.sh check

# 等待服务就绪
./scripts/start-cluster.sh wait

# 显示服务访问信息
./scripts/start-cluster.sh info

# 清理集群和数据
./scripts/start-cluster.sh cleanup
```

#### 服务访问信息

启动集群后，可以通过以下方式访问服务：

- **MongoDB 副本集**
  - 主节点: `localhost:27017`
  - 从节点1: `localhost:27018`
  - 从节点2: `localhost:27019`
  - 连接命令: `docker exec -it mongodb_primary mongosh`

- **Redis**
  - 地址: `localhost:6379`
  - 连接命令: `docker exec -it redis redis-cli`

- **Bull Board (Redis 管理界面)**
  - 地址: `http://localhost:3010`
  - 用户名: `admin`
  - 密码: `admin123`

### 2. monitor-cluster.sh - 集群监控脚本

用于监控集群的健康状态、性能指标和资源使用情况。

#### 使用方法

```bash
# 执行所有监控检查
./scripts/monitor-cluster.sh

# 检查容器状态
./scripts/monitor-cluster.sh containers

# 检查 Redis 健康状态
./scripts/monitor-cluster.sh redis

# 检查 Bull Board 状态
./scripts/monitor-cluster.sh bullboard

# 检查 MongoDB 健康状态
./scripts/monitor-cluster.sh mongodb

# 检查所有服务健康状态
./scripts/monitor-cluster.sh health

# 检查资源使用情况
./scripts/monitor-cluster.sh resources

# 检查错误日志
./scripts/monitor-cluster.sh logs

# 检查性能指标
./scripts/monitor-cluster.sh performance

# 检查数据同步状态
./scripts/monitor-cluster.sh sync

# 检查网络连接
./scripts/monitor-cluster.sh network

# 生成完整报告
./scripts/monitor-cluster.sh report

# 实时监控
./scripts/monitor-cluster.sh realtime
```

#### 监控功能

1. **容器状态监控**: 检查所有容器的运行状态
2. **健康状态检查**: 验证 Redis 和 MongoDB 的连接和功能
3. **资源使用监控**: 显示 CPU、内存、网络和磁盘使用情况
4. **错误日志检查**: 检查各服务的错误和警告日志
5. **性能指标**: 显示数据库操作统计和性能数据
6. **数据同步状态**: 检查 MongoDB 副本集的同步状态
7. **网络连接测试**: 验证容器间的网络连通性
8. **实时监控**: 提供实时更新的监控界面

## 快速开始

1. **启动集群**:
   ```bash
   ./scripts/start-cluster.sh start
   ```

2. **等待服务就绪**:
   ```bash
   ./scripts/start-cluster.sh wait
   ```

3. **检查集群状态**:
   ```bash
   ./scripts/monitor-cluster.sh
   ```

4. **访问管理界面**:
   - Bull Board: http://localhost:3010 (admin/admin123)

## 故障排除

### 常见问题

1. **Docker 未启动**
   ```bash
   # Mac
   启动 Docker Desktop
   
   # Linux
   sudo systemctl start docker
   
   # Windows
   启动 Docker Desktop
   ```

2. **端口冲突**
   - 检查端口 27017-27019, 6379, 3010 是否被占用
   - 修改 docker-compose.yml 中的端口映射

3. **MongoDB 副本集初始化失败**
   ```bash
   # 清理并重新启动
   ./scripts/start-cluster.sh cleanup
   ./scripts/start-cluster.sh start
   ```

4. **查看详细日志**
   ```bash
   ./scripts/start-cluster.sh logs mongodb01
   ./scripts/start-cluster.sh logs redis
   ```

### 日志位置

- 容器日志: `docker logs <container_name>`
- 应用日志: `./logs/` 目录（如果配置了日志卷）

## 注意事项

1. 首次启动时，MongoDB 副本集需要时间初始化
2. 确保 Docker 有足够的内存和磁盘空间
3. 生产环境建议修改默认密码
4. 定期备份重要数据
5. 监控脚本会生成报告文件，注意磁盘空间使用

## 环境要求

- Docker 20.10+
- Docker Compose 2.0+
- 至少 4GB 可用内存
- 至少 10GB 可用磁盘空间 