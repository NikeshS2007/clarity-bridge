import { ASL_ALPHABET } from '../data/accessibilityData';

/**
 * Stylized ASL Fingerspelling Hand Vector Renderer
 * Renders recognizable finger extension, curl, spread, cross, thumb placement, and motion cues.
 */
export function AslHandSvg({ letter, size = 64 }) {
  const upper = (letter || 'A').toUpperCase();
  const spec = ASL_ALPHABET[upper];

  if (!spec) {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
        <rect x="10" y="10" width="60" height="60" rx="14" fill="var(--surface-alt)" stroke="var(--border)" strokeWidth="2" />
        <text x="40" y="48" textAnchor="middle" fontSize="22" fontWeight="700" fill="var(--text)">
          {upper}
        </text>
      </svg>
    );
  }

  const [f1, f2, f3, f4] = spec.fingers;
  const fingerPositions = [25, 35, 45, 55];

  const getThumbCoords = (thumb) => {
    switch (thumb) {
      case 'out':
        return { x1: 22, y1: 54, x2: 8, y2: 42 };
      case 'up':
        return { x1: 24, y1: 52, x2: 33, y2: 34 };
      case 'across':
        return { x1: 22, y1: 52, x2: 46, y2: 48 };
      case 'touch':
        return { x1: 22, y1: 52, x2: 34, y2: 36 };
      case 'under':
        return { x1: 22, y1: 52, x2: 42, y2: 50 };
      case 'curve':
        return { x1: 22, y1: 54, x2: 14, y2: 38 };
      case 'tuck':
        return { x1: 22, y1: 54, x2: 38, y2: 52 };
      default: // 'side'
        return { x1: 20, y1: 54, x2: 17, y2: 38 };
    }
  };

  const thumb = getThumbCoords(spec.thumb);
  const rotateTransform = spec.tilt === 'down' ? 'rotate(150 40 44)' : undefined;

  return (
    <svg width={size} height={size} viewBox="0 0 80 80" role="img" aria-label={`ASL sign for ${upper}: ${spec.cue}`}>
      <g transform={rotateTransform}>
        {/* Wrist & Palm */}
        <rect
          x="22"
          y="40"
          width="38"
          height="28"
          rx="10"
          fill="var(--accent-soft)"
          stroke="var(--text)"
          strokeWidth="2.4"
        />

        {/* 4 Fingers (Index -> Pinky) */}
        {[f1, f2, f3, f4].map((ext, idx) => {
          const baseX = fingerPositions[idx];
          const spreadOffset = spec.spread ? (idx - 1) * 3 : 0;
          const crossOffset = spec.cross && idx === 1 ? -7 : 0;
          const topX = baseX + spreadOffset + crossOffset;
          const length = 8 + ext * 22;
          const topY = 42 - length;

          return (
            <g key={idx}>
              <line
                x1={baseX}
                y1="42"
                x2={topX}
                y2={topY}
                stroke="var(--text)"
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              <line
                x1={baseX}
                y1="42"
                x2={topX}
                y2={topY}
                stroke="var(--accent-soft)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              {ext > 0.15 && ext < 0.65 && (
                <circle cx={topX} cy={topY} r="2.2" fill="var(--accent)" />
              )}
            </g>
          );
        })}

        {/* Thumb */}
        <line
          x1={thumb.x1}
          y1={thumb.y1}
          x2={thumb.x2}
          y2={thumb.y2}
          stroke="var(--text)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <line
          x1={thumb.x1}
          y1={thumb.y1}
          x2={thumb.x2}
          y2={thumb.y2}
          stroke="var(--accent)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Motion badge for J / Z */}
        {spec.motion && (
          <path
            d={spec.motion === 'J' ? 'M 64 20 Q 68 38 56 42' : 'M 14 14 L 30 14 L 14 26 L 30 26'}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </g>
    </svg>
  );
}
