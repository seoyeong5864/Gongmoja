import type { IpoItem } from '@/types/ipo'

interface Props {
  brokers: IpoItem['brokers']
}

export function BrokerBadges({ brokers }: Props) {
  return (
    <div className="flex gap-1">
      {brokers.map((broker) => (
        <span
          key={broker.brokerName}
          className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-500"
        >
          {broker.brokerName.slice(0, 2)}
        </span>
      ))}
    </div>
  )
}
