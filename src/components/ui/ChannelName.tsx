import type { Channel } from '../../types/tv'

interface ChannelNameProps {
  channel: Channel
  className?: string
}

export const ChannelName = ({ channel, className = '' }: ChannelNameProps) => (
  <span className={`font-semibold ${className}`} style={{ color: channel.color }}>
    {channel.name}
  </span>
)
