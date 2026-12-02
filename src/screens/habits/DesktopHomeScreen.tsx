import React, { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-gifted-charts';
import { AppText, Button, Card, EmptyState, MonthNav, ProgressBar, ScalePressable, Screen } from '../../components/ui';
import { Habit, useHabitStore } from '../../store/useHabitStore';
import { accents, radius, useTheme } from '../../theme';
import { addDays, fromKey, monthDays, monthLabel, monthOf, shiftMonth, todayKey, WEEKDAY_SHORT, weekKeys } from '../../utils/date';
import { activeOn, dayProgress } from '../../utils/habits';
import { HabitButton } from './HabitsScreen';
import { HabitFormSheet } from './HabitFormSheet';

const accent = accents.habits;

function OverviewStat({ label, value, icon }: { label: string; value: string; icon: keyof typeof Ionicons.glyphMap }) {
  return (
    <Card style={{ flex: 1, minWidth: 0, padding: 13, gap: 7 }}>
      <Ionicons name={icon} size={17} color={accent} />
      <AppText variant="title" style={{ fontSize: 23 }}>{value}</AppText>
      <AppText variant="caption" muted numberOfLines={1}>{label}</AppText>
    </Card>
  );
}

export function DesktopHomeScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const sideBySide = width >= 1000;
  const { habits, logs, toggle } = useHabitStore();
  const today = todayKey();
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(monthOf(today));
  const [chartWidth, setChartWidth] = useState(0);
  const [sheet, setSheet] = useState<{ open: boolean; habit: Habit | null }>({ open: false, habit: null });

  const week = weekKeys(selected);
  const weekStats = week.filter((day) => day <= today).map((day) => dayProgress(habits, logs, day));
  const weekDone = weekStats.reduce((sum, day) => sum + day.done, 0);
  const weekTotal = weekStats.reduce((sum, day) => sum + day.total, 0);
  const weekRatio = weekTotal ? weekDone / weekTotal : 0;
  const daily = dayProgress(habits, logs, selected);
  const dailyHabits = activeOn(habits, selected);
  const isFuture = selected > today;

  const days = monthDays(month).filter((day) => day <= today);
  const monthStats = days.map((day) => ({ day, ...dayProgress(habits, logs, day) })).filter((day) => day.total > 0);
  const average = monthStats.length
    ? monthStats.reduce((sum, day) => sum + day.ratio, 0) / monthStats.length
    : 0;
  const perfectDays = monthStats.filter((day) => day.ratio === 1).length;
  let currentRun = 0;
  let bestRun = 0;
  for (const day of monthStats) {
    currentRun = day.ratio === 1 ? currentRun + 1 : 0;
    bestRun = Math.max(bestRun, currentRun);
  }
  const completions = monthStats.reduce((sum, day) => sum + day.done, 0);
  const chartData = monthStats.map((day, i) => ({
    value: Math.round(day.ratio * 100),
    label: i % 5 === 0 ? String(Number(day.day.slice(8))) : '',
  }));
  const rates = habits.map((habit) => {
    const applicable = monthStats.filter((day) => habit.createdAt <= day.day);
    const hits = applicable.filter((day) => logs[day.day]?.includes(habit.id)).length;
    return { habit, rate: applicable.length ? hits / applicable.length : 0 };
  });

  return (
    <Screen title="Hábitos" subtitle="Panel diario y progreso mensual">
      <View style={{ flexDirection: sideBySide ? 'row' : 'column', alignItems: 'flex-start', gap: 16 }}>
        <View style={{ flex: sideBySide ? 1 : undefined, width: sideBySide ? undefined : '100%', minWidth: 0, gap: 13 }}>
          <Card style={{ padding: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <ScalePressable onPress={() => setSelected(addDays(selected, -7))} hitSlop={8}>
                <Ionicons name="chevron-back" size={19} color={colors.textMuted} />
              </ScalePressable>
              <AppText variant="label" muted>SEMANA · {Math.round(weekRatio * 100)}%</AppText>
              <ScalePressable onPress={() => setSelected(addDays(selected, 7))} hitSlop={8}>
                <Ionicons name="chevron-forward" size={19} color={colors.textMuted} />
              </ScalePressable>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-start', gap: 7, marginTop: 14 }}>
              {week.map((day, i) => {
                const stats = dayProgress(habits, logs, day);
                const isSelected = selected === day;
                return (
                  <ScalePressable
                    key={day}
                    haptic
                    onPress={() => setSelected(day)}
                    style={{
                      width: 42,
                      alignItems: 'center',
                      paddingVertical: 8,
                      borderRadius: radius.md,
                      backgroundColor: isSelected ? accent : 'transparent',
                      gap: 5,
                    }}
                  >
                    <AppText variant="caption" color={isSelected ? '#fff' : colors.textMuted}>{WEEKDAY_SHORT[i]}</AppText>
                    <AppText variant="heading" color={isSelected ? '#fff' : day === today ? accent : colors.text}>
                      {fromKey(day).getDate()}
                    </AppText>
                    <View style={{ width: 22, height: 3, borderRadius: 2, overflow: 'hidden', backgroundColor: isSelected ? 'rgba(255,255,255,0.3)' : colors.surfaceAlt }}>
                      <View style={{ width: `${stats.ratio * 100}%`, height: 3, backgroundColor: isSelected ? '#fff' : accent }} />
                    </View>
                  </ScalePressable>
                );
              })}
            </View>
            <View style={{ marginTop: 13 }}><ProgressBar value={weekRatio} color={accent} height={6} /></View>
          </Card>

          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <AppText variant="heading">{selected === today ? 'Hoy' : 'Panel del día'}</AppText>
            <AppText variant="caption" muted>{daily.done}/{daily.total}</AppText>
          </View>
          {dailyHabits.map((habit) => (
            <HabitButton
              key={habit.id}
              habit={habit}
              done={!!logs[selected]?.includes(habit.id)}
              disabled={isFuture}
              onToggle={() => toggle(habit.id, selected)}
              onEdit={() => setSheet({ open: true, habit })}
            />
          ))}
          {dailyHabits.length === 0 && <EmptyState text="No hay hábitos para este día." />}
          <Button label="Nuevo hábito" icon="add" color={accent} variant="soft" onPress={() => setSheet({ open: true, habit: null })} />
        </View>

        <View style={{ flex: sideBySide ? 1 : undefined, width: sideBySide ? undefined : '100%', minWidth: 0, gap: 13 }}>
          <MonthNav
            label={monthLabel(month)}
            onPrev={() => setMonth(shiftMonth(month, -1))}
            onNext={() => setMonth(shiftMonth(month, 1))}
            nextDisabled={month >= monthOf(today)}
          />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <OverviewStat label="Media" value={`${Math.round(average * 100)}%`} icon="analytics-outline" />
            <OverviewStat label="Días completos" value={String(perfectDays)} icon="checkmark-circle-outline" />
            <OverviewStat label="Mejor racha" value={`${bestRun}d`} icon="flame-outline" />
          </View>
          <Card style={{ overflow: 'hidden', gap: 8 }}>
            <AppText variant="heading">Cumplimiento diario</AppText>
            <AppText variant="caption" muted>{completions} hábitos completados este mes</AppText>
            <View
              style={{ width: '100%', overflow: 'hidden', marginTop: 4 }}
              onLayout={(event) => setChartWidth(event.nativeEvent.layout.width)}
            >
              {chartData.length > 1 && chartWidth > 120 ? (
                <LineChart
                  data={chartData}
                  width={Math.max(120, chartWidth - 68)}
                  height={190}
                  adjustToWidth
                  initialSpacing={5}
                  endSpacing={5}
                  areaChart
                  curved
                  hideDataPoints
                  color={accent}
                  thickness={2.5}
                  startFillColor={accent}
                  endFillColor={accent}
                  startOpacity={0.3}
                  endOpacity={0.02}
                  maxValue={100}
                  noOfSections={4}
                  yAxisLabelSuffix="%"
                  yAxisLabelWidth={34}
                  yAxisThickness={0}
                  xAxisThickness={0}
                  rulesColor={colors.border}
                  rulesType="dashed"
                  yAxisTextStyle={{ color: colors.textMuted, fontSize: 10 }}
                  xAxisLabelTextStyle={{ color: colors.textMuted, fontSize: 10 }}
                  isAnimated
                  animationDuration={700}
                  backgroundColor="transparent"
                />
              ) : chartData.length <= 1 ? (
                <View style={{ height: 190, justifyContent: 'center' }}><EmptyState text="Aún no hay suficientes datos este mes." /></View>
              ) : <View style={{ height: 190 }} />}
            </View>
          </Card>
          <Card style={{ gap: 13 }}>
            <AppText variant="heading">Por hábito</AppText>
            {rates.map(({ habit, rate }) => (
              <View key={habit.id} style={{ gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <AppText variant="body" numberOfLines={1} style={{ flex: 1 }}>{habit.name}</AppText>
                  <AppText variant="body" color={habit.color}>{Math.round(rate * 100)}%</AppText>
                </View>
                <ProgressBar value={rate} color={habit.color} height={6} />
              </View>
            ))}
            {rates.length === 0 && <EmptyState text="Crea tu primer hábito para ver su progreso." />}
          </Card>
        </View>
      </View>

      <HabitFormSheet visible={sheet.open} habit={sheet.habit} onClose={() => setSheet((value) => ({ ...value, open: false }))} />
    </Screen>
  );
}
