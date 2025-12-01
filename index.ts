import type { Plugin } from "vite";
import axios from "axios";
import fs from "fs";
import path from "path";
import FormData from "form-data";
import chalk from "chalk";
import {
  DAO3_API_BASE,
  IAuthOptions,
  type ISyncResourcesOptions,
  type IUploadBundleOptions,
} from "./config";
import {
  getDtsResources,
  getGroupProject,
  getModelResources,
  getProductResources,
  getResourceTree,
  transformDao3Resources,
} from "./getResources";
import { createServer } from "./auth";

export type { IDao3Config } from "./config";

/**
 * 将构建产物脚本上传到神岛 Arena 编辑器
 */
export function ArenaUpdateScript(options: IUploadBundleOptions): Plugin {
  const { outDir, target, ua, auth, mapId } = options;

  return {
    name: "arenapro-update-script",
    apply: "build",
    async closeBundle() {
      if (!fs.existsSync(outDir)) {
        return;
      }

      const files = fs
        .readdirSync(outDir)
        .filter((f) => /\.(?:js|cjs|mjs)$/.test(f));
      for (const file of files) {
        const filePath = path.join(outDir, file);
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
          `${DAO3_API_BASE}/open/script/save-or-update`,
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
          console.log(
            chalk.red(
              `[${target}] 同步Arena脚本「${file}」错误：${data.code}，原因：${data.msg}`
            )
          );
        } else {
          console.log(
            chalk.green(
              `[${target}] 同步Arena脚本「${file}」成功：${data.code}，信息：${data.msg}`
            )
          );
        }
      }
    },
  };
}

/**
 * 从 Arena 资源到本地工程
 */
export function ArenaSyncResourcesAll(options: ISyncResourcesOptions): Plugin {
  const {
    typesDir = "types",
    serverDir = "server",
    clientDir = "client",
    dir,
    mapId,
    ua,
    auth,
    uiIndexPrefix = "",
  } = options;

  return {
    name: "arenapro-sync-resources-all",
    apply: "build",
    async buildStart() {
      const label = chalk.bgGreen(`同步神岛地图资源「${mapId}」资源总耗时`);
      console.time(label);
      await getDtsResources(serverDir, clientDir, typesDir, dir);
      if (mapId && auth && ua) {
        const modelAssets = await getModelResources(mapId, ua, auth);
        const productMapList = await getProductResources(mapId, ua, auth);
        const response = await getGroupProject(mapId, ua, auth);
        if (response) {
          const audioAsset = await getResourceTree(response, "audioAssets");
          const pictureAssets = await getResourceTree(
            response,
            "pictureAssets"
          );
          const uiTree = await getResourceTree(response, "uiTree");
          transformDao3Resources(
            {
              audioAsset,
              pictureAssets,
              modelAssets,
              uiTree,
              productMapList,
            },
            mapId,
            uiIndexPrefix,
            dir
          );
        }
      } else {
        console.log(
          chalk.red(
            `同步地图资源前（图片/UI/模型/音频/商品），需要填写神岛Token及UA以及地图ID`
          )
        );
      }
      console.timeEnd(label);
      process.exit();
    },
  };
}

/**
 * 授权神岛账户信息到本地工程
 */
export function ArenaAuth(options: IAuthOptions): Plugin {
  const { fileName = ".env" } = options;
  return {
    name: "arenapro-auth",
    apply: "build",
    async buildStart() {
      await createServer(fileName);
    },
  };
}
