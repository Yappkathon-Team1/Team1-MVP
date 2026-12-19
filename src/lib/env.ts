export const env = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL as string,
  supabaseKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string,
  /** DATA-MVP 데이터 서버 주소. 비우면 기본 주소, 'off'면 연동 끔 (lib/data/dataApi.ts) */
  dataApiUrl: (import.meta.env.VITE_DATA_API_URL as string | undefined) ?? '',
  useMock: import.meta.env.VITE_USE_MOCK === 'true',
}
