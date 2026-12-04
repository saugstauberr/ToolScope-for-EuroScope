interface ViteTypeOptions {
  // By adding this line, you can make the type of ImportMetaEnv strict
  // to disallow unknown keys.
  // strictImportMetaEnv: unknown
}

interface ImportMetaEnv {
  readonly MAIN_VITE_AERONAV_SECRET: string
  readonly MAIN_VITE_AERONAV_KEY_NUMBER: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
