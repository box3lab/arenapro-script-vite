/**
 * 单侧（client/server）bundle 配置
 */
export interface BundleSide {
  /**
   * 入口文件路径（相对 client/src 或 server/src）
   */
  entry: string;
}

/**
 * 单个 bundle 的完整配置
 */
export interface BundleConfig {
  /**
   * 客户端脚本配置（打包为 ESM）
   */
  client: BundleSide;
  /**
   * 服务端脚本配置（打包为 CJS）
   */
  server: BundleSide;
  /**
   * 可选，覆盖全局 ArenaPro.map 的地图信息
   */
  map?: {
    /**
     * 地图ID，必须为扩展地图
     */
    id: string;
    /**
     * 可选，游玩哈希
     */
    playHash?: string;
    /**
     * 是否启用当前地图配置？
     * true：构建时将读取本捆绑包中的地图配置
     * false：构建时将读取全局地图配置
     */
    enable: boolean;
  };
}

/**
 * 顶层 dao3 配置结构
 */
export interface Dao3Config {
  ArenaPro: {
    /**
     * 配置版本，Webpack版本为1，Vite版本为2
     */
    version: number;
    /**
     * 所有可打包的脚本 bundle 信息，key 和 VITE_CURRENT_FILE 对应
     */
    bundles: Record<string, BundleConfig>;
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
  };
}

/**
 * 上传插件运行时需要的参数
 */
export interface UploadBundleOptions {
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
