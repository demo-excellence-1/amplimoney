import { CheckCircle2, Clock, Circle } from 'lucide-react'

interface TimelineEvent {
  label: string
  timestamp?: Date | null
  state: 'complete' | 'current' | 'pending'
}

interface TransferTimelineProps {
  events: TimelineEvent[]
}

export default function TransferTimeline({ events }: TransferTimelineProps) {
  return (
    <div className="timeline">
      {events.map((e, i) => (
        <div key={i} className="timeline-item">
          <div className={`timeline-marker timeline-marker-${e.state}`}>
            {e.state === 'complete' ? (
              <CheckCircle2 size={14} />
            ) : e.state === 'current' ? (
              <Clock size={14} />
            ) : (
              <Circle size={14} />
            )}
          </div>
          <div className="timeline-line" />
          <div className="timeline-content">
            <div className="timeline-title">{e.label}</div>
            {e.timestamp && (
              <div className="timeline-time">
                {e.timestamp.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
