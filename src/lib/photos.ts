import photos from '@/data/photos.json'

const map = photos as Record<string, { category: string; src: string; w: number }>
/** HR-7/8: 서울시 실시간 도시데이터 장소 사진. 없으면 null -> 분류별 기본 배경 */
export const placePhoto = (name: string) => map[name]?.src ?? null
export const PHOTO_CREDIT = '사진: 서울시 실시간 도시데이터'
