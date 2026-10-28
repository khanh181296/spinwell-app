import * as Haptics from 'expo-haptics'
import { useImperativeHandle } from 'react'
import { Text, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Circle, G, Path, Polygon } from 'react-native-svg'
import { scheduleOnRN } from 'react-native-worklets'

import { useThemeColors } from '@/lib/theme'

import { SLICE_COLORS } from '../pick'

export type TextWheelRef = { spinTo: (index: number) => void }

type TextWheelProps = {
  options: string[]
  size: number
  /** Indexes already drawn in elimination mode, shown faded */
  drawn?: number[]
  onSpinEnd: (index: number) => void
  ref?: React.Ref<TextWheelRef>
}

const TURNS = 6
const DURATION = 4200

/** Angle math: slice i spans [i*seg, (i+1)*seg) clockwise from 12 o'clock */
function slicePath(index: number, count: number, radius: number) {
  const seg = (2 * Math.PI) / count
  const start = index * seg - Math.PI / 2
  const end = start + seg
  const x1 = radius + radius * Math.cos(start)
  const y1 = radius + radius * Math.sin(start)
  const x2 = radius + radius * Math.cos(end)
  const y2 = radius + radius * Math.sin(end)
  const large = seg > Math.PI ? 1 : 0
  return `M ${radius} ${radius} L ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2} Z`
}

/** Rotation (deg) that brings the center of `index` under the top pointer */
export function targetRotation(current: number, index: number, count: number, turns = TURNS) {
  const seg = 360 / count
  const center = index * seg + seg / 2
  const base = current - (current % 360)
  return base + turns * 360 + ((360 - center) % 360)
}

export function TextWheel({ options, size, drawn = [], onSpinEnd, ref }: TextWheelProps) {
  const { colors } = useThemeColors()
  const rotation = useSharedValue(0)
  const radius = size / 2
  const count = options.length

  useImperativeHandle(ref, () => ({
    spinTo: (index: number) => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      rotation.value = withTiming(
        targetRotation(rotation.value, index, count),
        { duration: DURATION, easing: Easing.out(Easing.cubic) },
        (finished) => {
          if (finished) scheduleOnRN(onSpinEnd, index)
        },
      )
    },
  }))

  const wheelStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }))

  // Labels run from the hub towards the rim along each slice's center line
  const hub = radius * 0.24
  const fontSize = count > 8 ? 12 : count > 5 ? 14 : 16

  return (
    <View style={{ width: size, height: size + 14 }} className="items-center">
      <Animated.View style={[{ width: size, height: size, marginTop: 14 }, wheelStyle]}>
        <Svg width={size} height={size}>
          <G>
            {options.map((option, index) => (
              <Path
                key={`${index}-${option}`}
                d={slicePath(index, count, radius)}
                fill={SLICE_COLORS[index % SLICE_COLORS.length]}
                opacity={drawn.includes(index) ? 0.3 : 1}
                stroke={colors.card}
                strokeWidth={3}
              />
            ))}
          </G>
          <Circle
            cx={radius}
            cy={radius}
            r={radius - 2}
            fill="none"
            stroke={colors.primary}
            strokeWidth={4}
          />
        </Svg>
        {options.map((option, index) => {
          const angle = ((index + 0.5) * 360) / count - 90
          return (
            <View
              key={`${index}-${option}`}
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: radius,
                top: radius - fontSize,
                width: radius - 10,
                height: fontSize * 2,
                justifyContent: 'center',
                paddingLeft: hub,
                transformOrigin: 'left center',
                transform: [{ rotate: `${angle}deg` }],
                opacity: drawn.includes(index) ? 0.35 : 1,
              }}
            >
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={1}
                style={{
                  fontFamily: 'Nunito_800ExtraBold',
                  fontSize,
                  lineHeight: fontSize * 1.4,
                  color: '#3B2A20',
                }}
              >
                {option}
              </Text>
            </View>
          )
        })}
      </Animated.View>
      <View
        pointerEvents="none"
        className="absolute items-center justify-center rounded-full border-4 border-primary bg-card"
        style={{ width: hub * 1.7, height: hub * 1.7, top: 14 + radius - hub * 0.85 }}
      >
        <Text style={{ fontSize: hub * 0.7 }} maxFontSizeMultiplier={1}>
          🎡
        </Text>
      </View>
      <Svg width={34} height={30} style={{ position: 'absolute', top: 0 }}>
        <Polygon
          points="17,30 2,4 32,4"
          fill={colors.primary}
          stroke={colors.card}
          strokeWidth={3}
        />
      </Svg>
    </View>
  )
}
