# vite-plugin-arenapro-script

Vite 插件：在构建结束后，把 ArenaPro 捆绑脚本文件上传到神岛 Arena 编辑器中。

## 安装

```bash
npm install vite-plugin-arenapro-script
```

## 基本使用

在你的 `vite.config.ts` 中使用：

```ts
import type { LibraryFormats } from "vite";
import { defineConfig, loadEnv } from "vite";
import path, { dirname } from "path";
import dao3cfg from "./dao3.config.json";
import { arenaProScript, getBundleConfig } from "vite-plugin-arenapro-script";
import checker from "vite-plugin-checker";

const __dirname = dirname(__filename);

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const {
    buildTarget,
    name,
    shouldUpload,
    mapId,
    ua,
    auth,
    entry,
    outDir,
    format,
    jsTarget,
  } = getBundleConfig(dao3cfg, env);

  return {
    plugins: [
      env.VITE_MODE !== "debug" &&
        checker({
          typescript: {
            tsconfigPath:
              buildTarget === "client"
                ? "client/tsconfig.json"
                : "server/tsconfig.json",
          },
          eslint: {
            lintCommand:
              buildTarget === "client"
                ? 'eslint "client/src/**/*.{ts,tsx,cjs,mjs,jsx}"'
                : 'eslint "server/src/**/*.{ts,tsx,cjs,mjs,jsx}"',
          },
        }),
      env.VITE_MODE !== "debug" &&
        shouldUpload &&
        arenaProScript({
          outDir: path.resolve(__dirname, outDir),
          target: buildTarget,
          ua,
          auth,
          mapId,
          name,
        }),
    ],
    resolve: {
      alias: {
        "@src": path.resolve(
          __dirname,
          buildTarget === "client" ? "client" : "server",
          "src"
        ),
        "@shares": path.resolve(__dirname, "shares"),
        "@server": path.resolve(__dirname, "server"),
        "@client": path.resolve(__dirname, "client"),
        "@root": path.resolve(__dirname, "."),
      },
    },
    build: {
      lib: {
        entry: path.resolve(__dirname, entry),
        formats: [format as LibraryFormats],
        fileName: () => `${name}.${buildTarget}.js`,
      },
      outDir,
      emptyOutDir: true,
      minify: mode === "development" ? false : "esbuild",
      sourcemap: mode === "development",
      target: jsTarget,
      rollupOptions: { external: [] },
    },
  };
});
```

## 环境变量

插件依赖以下环境变量：

- `VITE_BUILD_TARGET`: `client` 或 `server`
- `VITE_CURRENT_FILE`: 当前指向的 bundles 数据 Key
- `VITE_UPDATE_FILE`: 是否构建时上传脚本至 Arena 编辑器，`"true"` 时上传
- `VITE_DAO3_UA`: 神岛账户浏览器用户代理
- `VITE_DAO3_AUTH`: 神岛账户浏览器授权 Token
