# MongoDB 副本集 Docker Compose 部署文档

## 1. 项目简介

本项目通过 Docker Compose 快速部署一个包含 3 个节点的 MongoDB 副本集，实现高可用、数据冗余和自动故障切换，适用于开发、测试及生产环境原型。

---

## 2. 架构说明

- **mongodb_primary**：主节点，负责写操作和主同步。
- **mongodb_secondary1**：从节点1，负责读操作和数据备份。
- **mongodb_secondary2**：从节点2，负责读操作和数据备份。
- **init-replica**：初始化副本集配置的临时容器。


端口分配：
- 27017：主节点
- 27018：从节点1
- 27019：从节点2

数据持久化：每个节点数据独立持久化到本地 volume。

---

## 3. 快速启动

### 3.1 环境准备
- 安装 [Docker](https://docs.docker.com/get-docker/)
- 安装 [Docker Compose](https://docs.docker.com/compose/install/)

**Mac 环境说明：**
- 脚本自动兼容 `docker-compose` 和 `docker compose` 两种命令格式
- 新版本 Docker Desktop for Mac 默认使用 `docker compose` 命令
- 旧版本或独立安装的 Docker Compose 使用 `docker-compose` 命令

### 3.2 启动副本集
```bash
# 创建日志和脚本目录
mkdir -p logs scripts

# 启动副本集
./start-cluster.sh start
```

> **说明：**
> 副本集初始化容器（init-replica）已优化为智能检测MongoDB主节点端口和副本集状态，无需固定sleep，启动更快更高效。
> 副本集成员host已分别对应 `host.docker.internal:27017`、`host.docker.internal:27018`、`host.docker.internal:27019`，避免成员重复。

### 3.3 查看副本集状态
```bash
./start-cluster.sh status
```

### 3.4 连接到主节点
```bash
./start-cluster.sh connect
# 或
mongosh mongodb://localhost:27017
```

---

## 4. 数据库连接配置

### 4.1 Navicat 连接配置

#### 4.1.1 连接主节点（推荐）
1. 打开 Navicat，选择 "连接" → "MongoDB"
2. 配置连接参数：
   - **连接名**：MongoDB-ReplicaSet-Primary
   - **主机**：localhost
   - **端口**：27017
   - **数据库**：admin（或留空）
   - **用户名**：（留空，当前配置无认证）
   - **密码**：（留空，当前配置无认证）
   - **认证数据库**：admin

#### 4.1.2 连接从节点
- **从节点1**：localhost:27018
- **从节点2**：localhost:27019

**注意**：从节点默认只读，适合查询操作。

#### 4.1.3 连接副本集（推荐）
1. 选择 "连接" → "MongoDB"
2. 配置连接参数：
   - **连接名**：MongoDB-ReplicaSet
   - **主机**：localhost:27017,localhost:27018,localhost:27019
   - **端口**：27017
   - **副本集名称**：rs0
   - **数据库**：admin
   - **用户名**：（留空）
   - **密码**：（留空）

> **注意：** 副本集成员的 host 和端口已分别为 `host.docker.internal:27017`、`host.docker.internal:27018`、`host.docker.internal:27019`，请确保连接字符串与实际端口一致，避免成员host重复。

#### 4.1.4 Navicat 连接副本集详细步骤
**方法一：使用副本集模式（推荐）**
1. 打开 Navicat，选择 "连接" → "MongoDB"
2. 在连接配置中：
   - **连接名**：MongoDB-ReplicaSet
   - **连接类型**：选择 "副本集"
   - **主机**：localhost
   - **端口**：27017
   - **副本集名称**：rs0
   - **数据库**：admin
   - **用户名**：（留空）
   - **密码**：（留空）
3. 点击 "高级" 标签页：
   - **副本集成员**：添加以下成员
     - localhost:27017
     - localhost:27018  
     - localhost:27019

**方法二：使用标准模式连接主节点**
1. 选择 "连接" → "MongoDB"
2. 配置连接参数：
   - **连接名**：MongoDB-Primary
   - **主机**：localhost
   - **端口**：27017
   - **数据库**：admin
   - **用户名**：（留空）
   - **密码**：（留空）

> **重要提示：** Navicat 不支持直接使用完整的 MongoDB URI 字符串连接副本集。请使用上述方法一或方法二进行连接配置。

### 4.2 MongoDB URI 连接

#### 4.2.1 标准连接 URI
```bash
# 连接主节点
mongodb://localhost:27017

# 连接副本集（推荐）
mongodb://localhost:27017,localhost:27018,localhost:27019/?replicaSet=rs0

# 连接指定数据库
mongodb://localhost:27017/mydatabase?replicaSet=rs0
```

#### 4.2.2 带认证的连接 URI（生产环境）
```bash
# 用户名密码认证
mongodb://username:password@localhost:27017,localhost:27018,localhost:27019/?replicaSet=rs0&authSource=admin

# 带连接选项
mongodb://localhost:27017,localhost:27018,localhost:27019/?replicaSet=rs0&readPreference=primary&w=majority
```

#### 4.2.3 应用程序连接示例

**Node.js (MongoDB Driver)**
```javascript
const { MongoClient } = require('mongodb');

const uri = "mongodb://localhost:27017,localhost:27018,localhost:27019/?replicaSet=rs0";
const client = new MongoClient(uri);

async function connect() {
  try {
    await client.connect();
    console.log("Connected to MongoDB replica set");
  } catch (error) {
    console.error("Connection error:", error);
  }
}
```

**Python (PyMongo)**
```python
from pymongo import MongoClient

uri = "mongodb://localhost:27017,localhost:27018,localhost:27019/?replicaSet=rs0"
client = MongoClient(uri)

# 测试连接
try:
    client.admin.command('ping')
    print("Connected to MongoDB replica set")
except Exception as e:
    print(f"Connection error: {e}")
```

**Java (MongoDB Driver)**
```java
import com.mongodb.client.MongoClient;
import com.mongodb.client.MongoClients;

String uri = "mongodb://localhost:27017,localhost:27018,localhost:27019/?replicaSet=rs0";
MongoClient mongoClient = MongoClients.create(uri);
```

### 4.3 连接测试

#### 4.3.1 使用 mongosh 测试
```bash
# 测试主节点连接
mongosh mongodb://localhost:27017

# 测试副本集连接
mongosh "mongodb://localhost:27017,localhost:27018,localhost:27019/?replicaSet=rs0"

# 查看副本集状态
rs.status()
```

#### 4.3.2 使用脚本测试
```bash
# 使用项目提供的测试脚本
./start-cluster.sh check
```

---

## 5. 常用管理命令

| 操作         | 命令                                 |
| ------------ | ------------------------------------ |
| 启动副本集   | ./start-cluster.sh start             |
| 停止副本集   | ./start-cluster.sh stop              |
| 重启副本集   | ./start-cluster.sh restart           |
| 查看状态     | ./start-cluster.sh status            |
| 查看日志     | ./start-cluster.sh logs mongodb01    |
| 连接主节点   | ./start-cluster.sh connect           |
| 检查副本集   | ./start-cluster.sh check             |
| 清理环境     | ./start-cluster.sh cleanup           |
| 监控副本集   | ./monitor-cluster.sh                 |

---

## 6. 常见问题

- **副本集初始化失败**：请确保所有节点容器都已正常启动后再初始化。
- **端口冲突**：如本地已占用 27017/27018/27019，请修改 `mongo.docker-compose.yml` 中端口映射。
- **数据未同步**：可用 `./monitor-cluster.sh sync` 检查副本集成员同步状态。
- **连接超时**：检查防火墙、网络配置及容器健康状态。
- **Navicat连接失败**：确保副本集已正确初始化，检查端口是否开放。
- **URI连接错误**：验证副本集名称是否为 `rs0`，检查节点地址和端口。

---

## 7. 优化建议

1. **生产环境建议开启认证**，并配置 root 用户和密码。
2. **数据卷建议挂载到 SSD**，提升读写性能。
3. **合理分配主从节点优先级**，提升高可用性。
4. **定期备份数据**，防止数据丢失。
5. **监控副本集健康**，及时发现异常。
6. **使用连接池**，优化应用程序连接性能。
7. **配置读写分离**，从节点处理读请求，主节点处理写请求。

---

## 8. 参考链接
- [MongoDB 官方文档](https://docs.mongodb.com/manual/replication/)
- [Docker 官方文档](https://docs.docker.com/)
- [Docker Compose 官方文档](https://docs.docker.com/compose/)
- [mongosh Shell](https://www.mongodb.com/docs/mongodb-shell/)
- [MongoDB 连接字符串](https://docs.mongodb.com/manual/reference/connection-string/)
- [Navicat MongoDB 连接指南](https://www.navicat.com/manual/online_manual/en/navicat/mongodb_manual/Connection.html) 