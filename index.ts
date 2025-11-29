import type { Plugin } from "vite";
import axios from "axios";
import fs from "fs";
import path from "path";
import FormData from "form-data";
import chalk from "chalk";
import type { Dao3Config, UploadBundleOptions } from "./config";

function logSuccess(
  target: string,
  fileName: string,
  code: number,
  msg: string
) {
  console.log(
    chalk.green(
      `[${target}] 同步Arena脚本「${fileName}」成功：${code}，信息：${msg}`
    )
  );
}

function logError(target: string, fileName: string, code: number, msg: string) {
  console.log(
    chalk.red(
      `[${target}] 同步Arena脚本「${fileName}」错误：${code}，原因：${msg}`
    )
  );
}

/**
 * 上传脚本到神岛Arena编辑器配置信息
 */
export function arenaProScript(options: UploadBundleOptions): Plugin {
  const { outDir, target, ua, auth, mapId, name } = options;

  return {
    name: "arenapro-script-vite",
    apply: "build",
    async closeBundle() {
      const resolvedOutDir = outDir;
      if (!fs.existsSync(resolvedOutDir)) {
        return;
      }

      const files = fs
        .readdirSync(resolvedOutDir)
        .filter((f) => /\.(?:js|cjs|mjs)$/.test(f));
      for (const file of files) {
        const filePath = path.join(resolvedOutDir, file);
        const content = fs.readFileSync(filePath);
        const uploadFileName = file.replace(/\.(?:js|cjs|mjs)$/, ".js");

        const scriptType = target === "server" ? "0" : "1";
        const formData = new FormData();
        if (mapId) {
          formData.append("mapId", mapId.toString());
        }
        formData.append("name", uploadFileName);
        formData.append("type", scriptType);
        formData.append("file", content, {
          filename: uploadFileName,
          contentType: "application/javascript",
        });
        const res = await axios.post(
          "https://code-api-pc.dao3.fun/open/script/save-or-update",
          formData,
          {
            headers: {
              ...formData.getHeaders(),
              Authorization: auth,
              "X-Dao-Ua": ua,
              "user-agent": ua,
            },
            params: {
              file: uploadFileName,
              target,
            },
          }
        );
        const data = res.data ?? {};
        if (!res || res.status !== 200 || data.code !== 200) {
          logError(target ?? "", file, data.code, data.msg);
        } else {
          logSuccess(target ?? "", file, data.code, data.msg);
        }
      }
    },
  };
}

/**
 * 获取ArenaPro配置信息
 */
export function getBundleConfig(
  dao3cfg: Dao3Config,
  env: Record<string, string>
) {
  const buildTarget = env.VITE_BUILD_TARGET as "client" | "server";
  const name = env.VITE_CURRENT_FILE || "bundle";
  const shouldUpload = env.VITE_UPDATE_FILE === "true";

  const proj = dao3cfg.ArenaPro;
  const { bundles } = proj;

  const bundle = bundles[name];
  if (!bundle) {
    throw new Error(`未在 bundles 中找到配置: ${name}`);
  }

  const side = bundle[buildTarget];
  const isClient = buildTarget === "client";
  const outDir = isClient ? "dist/client" : "dist/server";
  const format = isClient ? "es" : "cjs";
  const jsTarget = isClient ? "esnext" : "node16";
  const base = isClient ? "client/src/" : "server/src/";
  const map = bundle.map?.enable ? bundle.map : proj.map;

  return {
    buildTarget,
    name,
    shouldUpload,
    mapId: Number(map.id),
    ua: env.VITE_DAO3_UA,
    auth: env.VITE_DAO3_AUTH,
    entry: path.resolve(base, side.entry),
    outDir,
    format,
    jsTarget,
  };
}
