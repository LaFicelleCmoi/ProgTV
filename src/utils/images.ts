const LARGE_HOSTS = /kaltura\.com|programme-tv\.net|programme\.tv|oqee\.net|telerama\.fr|canalplus\.pro|sudinfo\.be/

export type ImageSize = 'small' | 'large'

const KALTURA_SIZES: Record<ImageSize, string> = {
  small: '/width/480/height/270',
  large: '/width/1280/height/720',
}

export const hasLargeImage = (url: string | undefined) => url !== undefined && LARGE_HOSTS.test(url)

export const sizedImage = (url: string, size: ImageSize) => {
  if (url.includes('kaltura.com')) return url.replace(/\/width\/\d+\/height\/\d+/, KALTURA_SIZES[size])
  return size === 'large' ? url.replace(/\/640x360\//, '/1280x720/') : url
}
