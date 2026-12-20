declare module "zfb/config" {
  export * from "@takazudo/zfb/config";
}

// TypeScript 7 reports TS2882 for side-effect CSS imports unless a module
// declaration exists. zfb still bundles these imports at build time.
declare module "*.css";
