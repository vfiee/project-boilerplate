# `@boilerplate/database`

独立的 MongoDB / Mongoose 数据库封装包，供需要独立数据库的业务微服务按需引入。

## 目录结构

```text
src/
├── index.ts                              # 唯一导出入口
├── database.module.ts                    # DatabaseModule / DatabaseOptionModule
├── bases/
│   ├── database.entity.ts                # DatabaseEntityBase（_id / deleted / createdAt / updatedAt / __v）
│   └── database.repository.ts            # DatabaseRepositoryBase（CRUD / 软删 / 游标分页 / 聚合 / bulkWrite / maxTimeMS）
├── constants/
│   └── database.constant.ts              # DATABASE_CONNECTION_NAME
├── decorators/
│   └── database.decorator.ts             # DatabaseEntity / DatabaseProp / DatabaseSchema / InjectDatabase* / DatabaseHelperQueryContain
├── dtos/                                 # DatabaseDto / DatabaseIdResponseDto
├── entities/                             # DatabaseLocationEntity
├── enums/                                # ENUM_DATABASE_LOCATION_TYPE
├── interfaces/                           # 查询、分页、游标、批量写入、事务选项接口
├── plugins/
│   └── slow-query.plugin.ts              # createSlowQueryPlugin（默认阈值 200ms）
├── services/
│   ├── database.options.service.ts       # Mongoose 连接配置组装（缺失 database.url 时 fail-fast）
│   └── database.service.ts               # 事务（finally / withTransaction）与查询过滤器辅助
└── utils/
    └── database.utils.ts                 # escapeRegex / sanitizeMongoFilter / isDuplicateKeyError / getDuplicateKeyFields
```

## 核心能力

- **安全防护**：`escapeRegex` 防 ReDoS 与正则崩溃；`sanitizeMongoFilter` 过滤 `$where` / `$function` / `$accumulator` / `$expr` 及原型污染键。
- **可靠事务**：`commitTransaction` / `abortTransaction` 在 `finally` 中释放会话；推荐直接使用 `withTransaction(async session => ...)`。
- **高性能查询**：
  - `findAllCursor` 游标分页（避免大表深分页 `skip` 扫描）
  - 所有查询/聚合默认应用 `maxTimeMS`（`DEFAULT_QUERY_TIMEOUT_MS = 10_000`）
  - `bulkWrite` 批量写入（默认 `ordered: false`）
  - `countByField` 分组统计
- **慢查询监控**：`schema.plugin(createSlowQueryPlugin({ thresholdMs: 200 }))`，生产可安全开启。

## 使用示例

```ts
import {
	DatabaseEntity,
	DatabaseEntityBase,
	DatabaseProp,
	DatabaseRepositoryBase,
	DatabaseService,
	createSlowQueryPlugin,
	isDuplicateKeyError
} from "@boilerplate/database"

@DatabaseEntity()
export class OrderEntity extends DatabaseEntityBase {
	@DatabaseProp({ required: true, index: true })
	orderNo: string
}

// 原子事务
await databaseService.withTransaction(async session => {
	await orderRepo.create({ orderNo: "ORD-001" }, { session })
})

// 游标分页
const page = await orderRepo.findAllCursor(undefined, { limit: 20 })
```

## 规范约束

- 包内相互引用一律使用相对路径，禁止反向依赖任何 `apps/*`。
- 外部统一从 `@boilerplate/database` 根入口导入。
