export const DAO3_API_BASE = "https://code-api-pc.dao3.fun/";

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
 * 配置结构
 */
export interface IDao3Config {
  /**
   * 所有可打包的脚本 bundle 信息，key 和 VITE_CURRENT_FILE 对应
   */
  bundles: Record<string, IBundleConfig>;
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
   * 环境变量
   * - 需包含神岛相关信息
   */
  env: Record<string, string>;
}
