# `@boilerplate/storage`

供应商无关的 NestJS 对象存储基座包，默认支持 `local` 与 `s3` 驱动。

## 快速接入

```ts
import { ConfigModule } from "@nestjs/config"
import { Module } from "@nestjs/common"
import { StorageModule, storageConfig } from "@boilerplate/storage"

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true, load: [storageConfig] }),
		StorageModule
	]
})
export class AppModule {}
```

## 环境变量

- `STORAGE_DRIVER`: `local`（默认）或 `s3`
- `STORAGE_LOCAL_ROOT_DIR`: 本地存储根目录（默认 `./uploads`）
- `STORAGE_LOCAL_BASE_URL`: 本地访问基地址
- `STORAGE_S3_REGION` / `STORAGE_S3_BUCKET` / `STORAGE_S3_ENDPOINT` / `STORAGE_S3_ACCESS_KEY` / `STORAGE_S3_SECRET_KEY`
