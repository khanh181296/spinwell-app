import * as Haptics from 'expo-haptics'
import type { LucideIcon } from 'lucide-react-native'
import { Disc3, Settings, Trophy, UserRoundSearch, Users } from 'lucide-react-native'
import { useEffect } from 'react'
import { Platform, Pressable, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Icon, Text } from '@/components/ui'
import { playEffect } from '@/lib/sound'
import { type ColorToken, useThemeColors } from '@/lib/theme'

import type { TabBarProps } from './fun-tab-bar'

const TABS: Record<string, { icon: LucideIcon; crayon: ColorToken }> = {
  index: { icon: UserRoundSearch, crayon: 'crayon-yellow' },
  groups: { icon: Users, crayon: 'crayon-blue' },
  score: { icon: Trophy, crayon: 'crayon-red' },
  spin: { icon: Disc3, crayon: 'crayon-purple' },
  settings: { icon: Settings, crayon: 'chalk' },
}

/** A stick of chalk lying in the tray; the chosen tab's stick rolls up and lights its colour */
function ChalkStick({ focused, crayon }: { focused: boolean; crayon: ColorToken }) {
  const { colors } = useThemeColors()
  const lift = useSharedValue(focused ? 1 : 0)
  useEffect(() => {
    lift.value = withSpring(focused ? 1 : 0, { damping: 10, stiffness: 200 })
  }, [focused, lift])
  const style = useAnimatedStyle(() => ({
    width: 18 + lift.value * 14,
    transform: [{ translateY: -lift.value * 3 }, { rotate: `${-6 + lift.value * 6}deg` }],
  }))
  return (
    <Animated.View
      style={[
        {
          height: 6,
          borderRadius: 3,
          backgroundColor: focused ? colors[crayon] : 'rgba(255,255,255,0.35)',
        },
        style,
      ]}
    />
  )
}

/** The blackboard's wooden chalk tray, with a stick of chalk under each tab */
export function ChalkTabBar({ state, descriptors, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets()
  const { colors } = useThemeColors()
  return (
    <View style={{ backgroundColor: colors.board }}>
      <View style={{ height: 6, backgroundColor: colors.wood }} />
      <View
        className="flex-row"
        style={{ paddingTop: 8, paddingBottom: Math.max(insets.bottom, 8) }}
      >
        {state.routes.map((route, index) => {
          const focused = state.index === index
          const { options } = descriptors[route.key]!
          const label = typeof options.title === 'string' ? options.title : route.name
          const tab = TABS[route.name] ?? TABS.index!
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            })
            if (Platform.OS !== 'web') void Haptics.selectionAsync()
            if (!focused) playEffect('chalk')
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name)
          }
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              testID={options.tabBarButtonTestID ?? `tab-${route.name}`}
              onPress={onPress}
              className="flex-1 items-center gap-1"
            >
              <Icon
                as={tab.icon}
                size={22}
                color={focused ? tab.crayon : 'muted-foreground'}
                strokeWidth={focused ? 2.5 : 2}
              />
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                className={`text-[11px] ${focused ? 'font-nunito-black text-chalk' : 'font-nunito-semibold text-chalk/60'}`}
              >
                {label}
              </Text>
              <ChalkStick focused={focused} crayon={tab.crayon} />
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
