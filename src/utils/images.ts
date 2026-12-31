export type ImageSize = 'thumb' | 'card' | 'large'

interface ImageHost {
  pattern: RegExp
  isSharp: boolean
  resize: (url: string, size: ImageSize) => string
}

const DIMENSIONS: Record<ImageSize, string> = { thumb: '640x360', card: '800x450', large: '1600x900' }
const WIDTHS: Record<ImageSize, number> = { thumb: 480, card: 800, large: 1600 }

const HOSTS: ImageHost[] = [
  {
    pattern: /programme-tv\.net|programme\.tv|telerama\.fr|canalplus\.pro/,
    isSharp: true,
    resize: (url, size) => url.replace(/\/\d{3,4}x\d{3,4}\//, `/${DIMENSIONS[size]}/`),
  },
  {
    pattern: /oqee\.net/,
    isSharp: true,
    resize: (url, size) => url.replace(/\/h\d+$/, size === 'large' ? '/h1080' : size === 'card' ? '/h540' : '/h480'),
  },
  {
    pattern: /voomotion\.be/,
    isSharp: true,
    resize: (url, size) => (size === 'thumb' ? url : url.replace(/_A\.(\w+)$/, '_D.$1')),
  },
  {
    pattern: /tv\.sfr\.net/,
    isSharp: true,
    resize: (url, size) => `${url}?w=${WIDTHS[size]}`,
  },
  {
    pattern: /sudinfo\.be/,
    isSharp: true,
    resize: (url, size) => (size === 'large' ? url : url.replace('w_1280,h_720', 'w_800,h_450')),
  },
  { pattern: /rts\.ch|media-press\.cloud/, isSharp: true, resize: (url) => url },
  {
    pattern: /kaltura\.com/,
    isSharp: false,
    resize: (url, size) => url.replace(/\/width\/\d+\/height\/\d+/, size === 'large' ? '/width/1280/height/720' : '/width/640/height/360'),
  },
]

const hostOf = (url: string) => HOSTS.find(({ pattern }) => pattern.test(url))

export const isSharpImage = (url: string | undefined) => url !== undefined && (hostOf(url)?.isSharp ?? false)

export const sizedImage = (url: string, size: ImageSize) => hostOf(url)?.resize(url, size) ?? url
