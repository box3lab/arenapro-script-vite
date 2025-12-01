export const DAO3_API_BASE = "https://code-api-pc.dao3.fun/";
export const DAO3_BASE = "https://dao3.fun/";
export const STATIC_URL = "https://static.dao3.fun/block/";

export interface IDao3Response<T = unknown> {
  code: number;
  msg?: string;
  data: T;
}

/**
 * 单侧（client/server）bundle 配置
 */
export interface IBundleSide {
  /**
   * 入口文件路径（相对 client/src 或 server/src）
   */
  entry: string;
}

/**
 * 单个 bundle 的完整配置
 */
export interface IBundleConfig {
  /**
   * 客户端脚本配置（打包为 ESM）
   */
  client: IBundleSide;
  /**
   * 服务端脚本配置（打包为 CJS）
   */
  server: IBundleSide;
  /**
   * 是否启用当前 bundle 配置
   * - true：在需要时可参与构建
   * - false：不参与构建（即使在单入口场景下也不会被使用）
   */
  enable: boolean;
}

/**
 * 顶层 dao3 配置结构
 */
export interface IDao3Config {
  /**
   * 所有可打包的脚本 bundle 信息，key 和 VITE_CURRENT_FILE 对应
   */
  bundles: Record<string, IBundleConfig>;
  /**
   * 按前缀过滤 UI 节点，留空表示不过滤
   */
  uiIndexPrefix: string;
  /**
   * 默认地图信息，如果 bundle 自己没有 map 就用这里
   */
  map: {
    /**
     * 地图ID，必须为扩展地图
     */
    id: string;
    /**
     * 可选，游玩哈希
     */
    playHash?: string;
  };
}

/**
 * 上传插件运行时需要的参数
 */
export interface IUploadBundleOptions {
  /**
   *  本次构建的输出目录（绝对路径）
   */
  outDir: string;
  /**
   * 构建目标，client / server
   */
  target?: string;
  /**
   * 请求头里的 X-Dao-Ua / user-agent
   */
  ua: string;
  /**
   * 请求头里的 Authorization（鉴权 Token）
   */
  auth: string;
  /**
   * 上传到哪张地图，对应 mapId
   */
  mapId: number;
  /**
   * bundle 名称，用于定位输出文件名，例如 [name].target.js
   */
  name: string;
}

/**
 * 同步 Arena 资源到本地工程时需要的参数
 */
export interface ISyncResourcesOptions {
  /**
   * 工程根目录（绝对路径）
   */
  dir: string;
  /**
   * 地图ID，告诉资源从那张地图下拿
   */
  mapId?: number;
  /**
   * 类型定义目录名称，默认值为 "types"
   */
  typesDir?: string;
  /**
   * 服务端目录名称，默认值为 "server"
   */
  serverDir?: string;
  /**
   * 客户端目录名称，默认值为 "client"
   */
  clientDir?: string;
  /**
   * 请求头里的 X-Dao-Ua / user-agent
   */
  ua: string;
  /**
   * 请求头里的 Authorization（鉴权 Token）
   */
  auth: string;
  /**
   * 按前缀过滤 UI 节点，留空表示不过滤
   */
  uiIndexPrefix?: string;
}

/**
 * 授权神岛账户信息与工程链接时需要的参数
 */
export interface IAuthOptions {
  /**
   * 账户信息自动写入的环境变量文件（相对路径），默认值为 ".env"
   */
  fileName?: string;
}
