# `@boilerplate/nest-kit`

统一 NestJS 业务开发工作流套件（L2 基座包），封装控制器文档、分页、文件上传、日志、多语言、请求校验、响应包装与通用助手工具。

## 依赖层级

```text
L0  @boilerplate/contracts   （纯契约 / 常量 / 枚举 / 事件，零依赖）
          ▲
L1  @boilerplate/common      （轻量底座：bootstrap / http / i18n / messaging / observability / resilience / utils）
L1  @boilerplate/database    （Mongoose 数据库基座：Repository / Entity / 事务 / 慢查询）
          ▲
L2  @boilerplate/nest-kit    （统一 NestJS 开发套件）
          ▲
    apps/*                   （纯业务微服务，零反向依赖）
```

## 目录结构

```text
src/
├── index.ts        # 唯一导出入口
├── doc/            # Swagger 装饰器与 DOC_STATUS_CODE_ERROR 通用状态码
├── file/           # 文件校验管道、装饰器、Excel/CSV 处理
├── helper/         # 日期、字符串、数组、加密、哈希、文件助手服务
├── logger/         # nestjs-pino 结构化日志与脱敏配置
├── message/        # 业务校验与响应文案翻译封装（nestjs-i18n）
├── pagination/     # 分页查询装饰器、管道、排序与过滤服务
├── request/        # 泛型 IRequestApp<T, TUser, TApiKey>、校验管道与中间件
└── response/       # 统一响应拦截器（普通 / 分页 / 文件导出）与 DTO
```

## 规范约束

- 包内相互引用一律使用相对路径，严禁反向依赖任何 `apps/*`。
- 外部统一从 `@boilerplate/nest-kit` 根入口导入。
