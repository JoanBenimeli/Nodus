import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, {
  FadeIn,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Button, Card, EmptyState, ProgressBar, ScalePressable, Screen } from '../../components/ui';
import { Exercise, Group, lastPerformance, SetLog, useGymStore } from '../../store/useGymStore';
import { accents, radius, useTheme } from '../../theme';
import { addDays, fromKey, longDayLabel, todayKey } from '../../utils/date';
import { r1 } from '../../utils/nutrition';
import { ExerciseCatalogSheet, ExerciseEditSheet, GroupSheet } from './GymSheets';
import { CardioScreen, StrengthProgress } from './GymExtras';
import { CatalogExercise } from '../../data/gymExerciseCatalog';

const accent = accents.gym;
const weekdayIndex = (key: string) => (fromKey(key).getDay() + 6) % 7; // 0 = Monday
const shortDate = (k: string) => `${k.slice(8)}/${k.slice(5, 7)}`;

/* ------------------------------- Exercise card ---------------------------- */

function ExerciseCard({
  exercise,
  color,
  done,
  last,
  disabled,
  onToggle,
  onEdit,
}: {
  exercise: Exercise;
  color: string;
  done: boolean;
  last: (SetLog & { date: string }) | null;
  disabled: boolean;
  onToggle: () => void;
  onEdit: () => void;
}) {
  const { colors } = useTheme();
  const p = useSharedValue(done ? 1 : 0);
  useEffect(() => {
    p.value = withTiming(done ? 1 : 0, { duration: 380 });
  }, [done, p]);

  const fill = useAnimatedStyle(() => ({ opacity: p.value }));
  const title = useAnimatedStyle(() => ({ color: interpolateColor(p.value, [0, 1], [colors.text, '#FFFFFF']) }));
  const sub = useAnimatedStyle(() => ({
    color: interpolateColor(p.value, [0, 1], [colors.textMuted, 'rgba(255,255,255,0.8)']),
  }));
  const check = useAnimatedStyle(() => ({
    transform: [{ scale: 0.85 + 0.15 * p.value }],
    opacity: p.value,
  }));
  const ring = useAnimatedStyle(() => ({
    borderColor: interpolateColor(p.value, [0, 1], [colors.border, '#FFFFFF']),
    backgroundColor: interpolateColor(p.value, [0, 1], ['transparent', 'rgba(255,255,255,0.22)']),
  }));

  return (
    <ScalePressable
      haptic
      disabled={disabled}
      onPress={onToggle}
      onLongPress={onEdit}
      style={{
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
        opacity: disabled ? 0.45 : 1,
      }}
    >
      <Animated.View
        style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: color }, fill]}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 }}>
        <View style={{ flex: 1, gap: 3 }}>
          <Animated.Text style={[{ fontSize: 18, fontWeight: '700', letterSpacing: -0.3 }, title]}>
            {exercise.name}
          </Animated.Text>
          <Animated.Text style={[{ fontSize: 15, fontWeight: '700' }, title]}>
            {exercise.sets} × {exercise.reps} · {r1(exercise.weight)} kg
          </Animated.Text>
          <Animated.Text style={[{ fontSize: 12, fontWeight: '700' }, sub]}>
            {exercise.bodyPart ?? 'Zona sin asignar'}
          </Animated.Text>
          {last && (
            <Animated.Text style={[{ fontSize: 12, fontWeight: '500' }, sub]}>
              Última vez ({shortDate(last.date)}): {last.sets} × {last.reps} · {r1(last.weight)} kg
            </Animated.Text>
          )}
          {exercise.note ? (
            <Animated.Text style={[{ fontSize: 12, fontWeight: '500' }, sub]}>{exercise.note}</Animated.Text>
          ) : null}
        </View>
        <ScalePressable onPress={onEdit} hitSlop={10}>
          <Ionicons name="create-outline" size={20} color={colors.textMuted} />
        </ScalePressable>
        <Animated.View
          style={[
            {
              width: 44,
              height: 44,
              borderRadius: 22,
              borderWidth: 2.5,
              alignItems: 'center',
              justifyContent: 'center',
            },
            ring,
          ]}
        >
          <Animated.View style={check}>
            <Ionicons name="checkmark" size={26} color="#fff" />
          </Animated.View>
        </Animated.View>
      </View>
    </ScalePressable>
  );
}

/* --------------------------------- Screen --------------------------------- */

export function GymScreen() {
  const { colors } = useTheme();
  const { groups, exercises, logs, toggleDone, addExercise } = useGymStore();
  const today = todayKey();
  const [date, setDate] = useState(today);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [groupSheet, setGroupSheet] = useState<{ open: boolean; group: Group | null }>({ open: false, group: null });
  const [exSheet, setExSheet] = useState<{ open: boolean; exercise: Exercise | null }>({ open: false, exercise: null });
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [section, setSection] = useState<'rutina' | 'progreso' | 'cardio'>('rutina');

  // Active group: the one picked by hand, else the one scheduled for that weekday, else the first.
  const active =
    groups.find((g) => g.id === pickedId) ??
    groups.find((g) => g.days.includes(weekdayIndex(date))) ??
    groups[0];

  const list = active ? exercises.filter((e) => e.groupId === active.id) : [];
  const doneToday = logs[date] ?? {};
  const doneCount = list.filter((e) => doneToday[e.id]).length;
  const ratio = list.length ? doneCount / list.length : 0;
  const future = date > today;

  return (
    <Screen title="Gym" subtitle={section === 'rutina' ? longDayLabel(date) : section === 'progreso' ? 'Evolución de cargas y repeticiones' : 'Marchas por intervalos'}>
      <View style={{ flexDirection: 'row', padding: 4, borderRadius: radius.md, backgroundColor: colors.surfaceAlt, gap: 4 }}>
        {([{ id: 'rutina', label: 'Rutina' }, { id: 'progreso', label: 'Progreso' }, { id: 'cardio', label: 'Cardio' }] as const).map((tab) => (
          <ScalePressable key={tab.id} haptic onPress={() => setSection(tab.id)} style={{ flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: radius.sm, backgroundColor: section === tab.id ? colors.surface : 'transparent' }}>
            <AppText variant="caption" color={section === tab.id ? accent : colors.textMuted} style={{ fontWeight: '700' }}>{tab.label}</AppText>
          </ScalePressable>
        ))}
      </View>
      {section === 'progreso' && <StrengthProgress />}
      {section === 'cardio' && <CardioScreen />}
      {section === 'rutina' && <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <ScalePressable onPress={() => setDate(addDays(date, -1))} hitSlop={10}>
          <Ionicons name="chevron-back" size={22} color={colors.textMuted} />
        </ScalePressable>
        <AppText variant="heading">{date === today ? 'Hoy' : date}</AppText>
        <ScalePressable
          onPress={() => setDate(addDays(date, 1))}
          disabled={date >= today}
          style={{ opacity: date >= today ? 0.3 : 1 }}
          hitSlop={10}
        >
          <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
        </ScalePressable>
      </View>

      {/* Group chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10 }}
        style={{ marginHorizontal: -20 }}
      >
        <View style={{ width: 10 }} />
        {groups.map((g) => {
          const on = g.id === active?.id;
          const scheduled = g.days.includes(weekdayIndex(date));
          return (
            <ScalePressable
              key={g.id}
              haptic
              onPress={() => setPickedId(g.id)}
              onLongPress={() => setGroupSheet({ open: true, group: g })}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                paddingHorizontal: 16,
                paddingVertical: 11,
                borderRadius: 22,
                backgroundColor: on ? g.color : colors.surface,
                borderWidth: 1,
                borderColor: on ? g.color : colors.border,
              }}
            >
              {!on && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: g.color }} />}
              <AppText variant="body" color={on ? '#fff' : colors.text} style={{ fontWeight: '700' }}>
                {g.name}
              </AppText>
              {scheduled && !on && <Ionicons name="today" size={13} color={colors.textMuted} />}
            </ScalePressable>
          );
        })}
        <ScalePressable
          haptic
          onPress={() => setGroupSheet({ open: true, group: null })}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingHorizontal: 14,
            paddingVertical: 11,
            borderRadius: 22,
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: accent,
          }}
        >
          <Ionicons name="add" size={16} color={accent} />
          <AppText variant="body" color={accent} style={{ fontWeight: '700' }}>Grupo</AppText>
        </ScalePressable>
        <View style={{ width: 10 }} />
      </ScrollView>

      {active ? (
        <>
          <Card index={0} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <AppText variant="label" muted>Sesión</AppText>
                <AppText variant="title" color={active.color} style={{ marginTop: 2 }}>{active.name}</AppText>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 8 }}>
                <AppText variant="heading">{doneCount}/{list.length}</AppText>
                <ScalePressable haptic hitSlop={6} onPress={() => setGroupSheet({ open: true, group: active })}>
                  <AppText variant="caption" muted>Editar grupo</AppText>
                </ScalePressable>
              </View>
            </View>
            <ProgressBar value={ratio} color={active.color} height={10} />
          </Card>

          {list.map((e) => (
            <Animated.View key={e.id} entering={FadeIn.duration(350)}>
              <ExerciseCard
                exercise={e}
                color={active.color}
                done={!!doneToday[e.id]}
                last={lastPerformance(logs, e.id, date)}
                disabled={future}
                onToggle={() => toggleDone(e.id, date)}
                onEdit={() => setExSheet({ open: true, exercise: e })}
              />
            </Animated.View>
          ))}
          {list.length === 0 && <EmptyState text="Este grupo aún no tiene ejercicios." />}

          <Button
            label="Añadir ejercicio del catálogo"
            icon="add"
            color={active.color}
            variant="soft"
            onPress={() => setCatalogOpen(true)}
          />
          <AppText variant="caption" muted style={{ textAlign: 'center' }}>
            Toca para marcar como hecho (guarda series, reps y peso del día) · pulsa el lápiz para editar los objetivos.
          </AppText>
        </>
      ) : (
        <>
          <EmptyState text="Crea tu primer grupo, por ejemplo Push, Pull o Pierna." />
          <Button label="Nuevo grupo" icon="add" color={accent} onPress={() => setGroupSheet({ open: true, group: null })} />
        </>
      )}
      </>}

      {section === 'rutina' && groupSheet.open && <GroupSheet
        key={groupSheet.group?.id ?? 'new-group'}
        group={groupSheet.group}
        onClose={(saved) => {
          setGroupSheet((s) => ({ ...s, open: false }));
          if (saved) setPickedId(saved.id);
          else if (groupSheet.group && groupSheet.group.id === pickedId) setPickedId(null);
        }}
      />}
      {section === 'rutina' && exSheet.open && exSheet.exercise && <ExerciseEditSheet
        key={exSheet.exercise.id}
        exercise={exSheet.exercise}
        onClose={() => setExSheet((s) => ({ ...s, open: false }))}
      />}
      {section === 'rutina' && catalogOpen && <ExerciseCatalogSheet
        onClose={() => setCatalogOpen(false)}
        onSelect={(entry: CatalogExercise) => {
          if (!active) return;
          const created = addExercise({
            groupId: active.id,
            name: entry.name,
            catalogId: entry.id,
            muscleGroup: entry.muscleGroup,
            bodyPart: entry.muscleGroup,
            referenceMultiplier: entry.referenceMultiplier,
            trackingType: entry.trackingType,
            sets: 3,
            reps: 10,
            weight: 0,
          });
          setCatalogOpen(false);
          setExSheet({ open: true, exercise: created });
        }}
      />}
    </Screen>
  );
}
