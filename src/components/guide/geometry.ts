import { HOUR } from '../../utils/time'

export const HOUR_WIDTH = 320
export const ROW_HEIGHT = 76
export const HEADER_HEIGHT = 44
export const MIN_LABEL_WIDTH = 58
export const CHANNEL_WIDTH = 152

export const toPixels = (length: number) => (length / HOUR) * HOUR_WIDTH
