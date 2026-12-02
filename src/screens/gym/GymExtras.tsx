import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import Svg, { Line, Polygon, Text as SvgText } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, Card, EmptyState, Field, ProgressBar, ScalePressable, Sheet } from '../../components/ui';
import { CardioInterval, CardioPlan, useGymStore } from '../../store/useGymStore';
import { accents, radius, useTheme } from '../../theme';
import { parseNum } from '../../utils/date';
import { GYM_EXERCISE_CATALOG, GYM_MUSCLE_GROUPS, getCatalogExercise, type MuscleGroup } from '../../data/gymExerciseCatalog';

const accent = accents.gym;

function BodyRadar({ labels, values, color, gridColor, labelColor, size }: {
  labels: string[];
  values: number[];
  color: string;
  gridColor: string;
  labelColor: string;
  size: number;
}) {
  const center = size / 2;
  const radius = size * 0.3;
  const labelRadius = size * 0.43;
  const point = (index: number, distance: number) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * index) / labels.length;
    return { x: center + distance * Math.cos(angle), y: center + distance * Math.sin(angle) };
  };
  const polygonPoints = (radii: number[]) => radii.map((distance, index) => {
    const p = point(index, distance);
    return `${p.x},${p.y}`;
  }).join(' ');

  return <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
    {[1, 2, 3, 4].map((section) => <Polygon
      key={`ring-${section}`}
      points={polygonPoints(labels.map(() => radius * section / 4))}
      fill="none"
      stroke={gridColor}
      strokeOpacity={0.72}
      strokeWidth={1.2}
    />)}
    {labels.map((label, index) => {
      const end = point(index, radius);
      const caption = point(index, labelRadius);
      const anchor = caption.x < center - 4 ? 'start' : caption.x > center + 4 ? 'end' : 'middle';
      return <React.Fragment key={label}>
        <Line x1={center} y1={center} x2={end.x} y2={end.y} stroke={gridColor} strokeOpacity={0.72} strokeWidth={1.2} />
        <SvgText x={caption.x} y={caption.y} fill={labelColor} fontSize={Math.max(9, size * 0.031)} textAnchor={anchor} alignmentBaseline="middle">{label}</SvgText>
      </React.Fragment>;
    })}
    <Polygon points={polygonPoints(values.map((value) => radius * Math.max(0, Math.min(100, value)) / 100))} fill={color} fillOpacity={0.24} stroke={color} strokeWidth={2.2} />
    {[25, 50, 75, 100].map((level) => <SvgText key={`level-${level}`} x={center + 3} y={center - radius * level / 100 - 2} fill={labelColor} fillOpacity={0.8} fontSize={Math.max(8, size * 0.026)} textAnchor="start">{level}</SvgText>)}
  </Svg>;
}

export function StrengthProgress() {
  const { colors } = useTheme();
  const { exercises, strengthHistory, logs, bodyWeightKg } = useGymStore();
  const [exerciseCatalogId, setExerciseCatalogId] = useState('');
  const [chartWidth, setChartWidth] = useState(0);
  const [metric, setMetric] = useState<'weight' | 'volume'>('weight');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [radarWidth, setRadarWidth] = useState(0);
  const parts = GYM_MUSCLE_GROUPS;
  const progress = useMemo(() => {
    const byInstance = new Map(exercises.map((exercise) => [exercise.id, exercise]));
    const pointsByCatalog = new Map<string, { time: number; weight: number; reps: number }[]>();
    const bestByCatalog = new Map<string, { score: number; muscleGroup: MuscleGroup }>();
    const record = (instanceId: string, time: number, weight: number, reps: number) => {
      const instance = byInstance.get(instanceId);
      const catalog = getCatalogExercise(instance?.catalogId);
      if (!catalog || !Number.isFinite(weight) || !Number.isFinite(reps) || reps <= 0 || weight < 0) return;
      const points = pointsByCatalog.get(catalog.id) ?? [];
      points.push({ time, weight, reps });
      pointsByCatalog.set(catalog.id, points);
      const effectiveWeight = catalog.trackingType === 'bodyweight' ? bodyWeightKg + weight : weight;
      const e1rm = effectiveWeight * (1 + reps / 30);
      const score = Math.min(100, (e1rm / (bodyWeightKg * catalog.referenceMultiplier)) * 100);
      const previous = bestByCatalog.get(catalog.id);
      if (!previous || score > previous.score) bestByCatalog.set(catalog.id, { score, muscleGroup: catalog.muscleGroup });
    };
    for (const point of strengthHistory) record(point.exerciseId, point.createdAt, point.weight, point.reps);
    for (const [date, day] of Object.entries(logs)) {
      const time = new Date(`${date}T12:00:00`).getTime();
      for (const [instanceId, log] of Object.entries(day)) record(instanceId, time, log.weight, log.reps);
    }
    for (const points of pointsByCatalog.values()) points.sort((a, b) => a.time - b.time);
    const scoresByPart = new Map<MuscleGroup, number[]>(parts.map((part) => [part, []]));
    for (const { score, muscleGroup } of bestByCatalog.values()) scoresByPart.get(muscleGroup)?.push(score);
    const radarValues = parts.map((part) => {
      const scores = scoresByPart.get(part) ?? [];
      return scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0;
    });
    const overallScore = Math.round(radarValues.reduce((sum, score) => sum + score, 0) / parts.length);
    return { pointsByCatalog, radarValues, overallScore, hasRecords: bestByCatalog.size > 0 };
  }, [bodyWeightKg, exercises, logs, parts, strengthHistory]);
  const availableExercises = GYM_EXERCISE_CATALOG.filter((item) => progress.pointsByCatalog.has(item.id));
  const exercise = availableExercises.find((item) => item.id === exerciseCatalogId) ?? availableExercises[0];
  const data = exercise ? progress.pointsByCatalog.get(exercise.id) ?? [] : [];
  const first = data[0];
  const last = data[data.length - 1];
  const valueFor = (point: { weight: number; reps: number }) => metric === 'weight' ? point.weight : point.weight * point.reps;
  const change = first && last ? valueFor(last) - valueFor(first) : 0;
  const chartData = data.map((point, i) => ({
    value: valueFor(point),
    label: i === 0 || i === data.length - 1 ? new Date(point.time).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' }) : '',
  }));
  const filteredExercises = availableExercises.filter((item) => item.name.toLocaleLowerCase('es').includes(query.trim().toLocaleLowerCase('es')));
  return (
    <>
      <Card style={{ alignItems: 'center', gap: 8, overflow: 'hidden' }}>
        <View style={{ width: '100%' }}>
          <AppText variant="heading">Fuerza relativa por grupo</AppText>
          <AppText variant="caption" muted style={{ marginTop: 4 }}>Estadísticas de fuerza · escala RPG fija de 0–100</AppText>
        </View>
        <View style={{ width: '100%', padding: 14, gap: 8, borderRadius: radius.md, backgroundColor: colors.surfaceAlt }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <AppText variant="label" muted>Puntuación global</AppText>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5 }}>
            <AppText variant="heading" color={accent}>Nivel</AppText>
            <AppText variant="display" color={accent}>{progress.overallScore}</AppText>
            <AppText variant="heading" muted>/100</AppText>
          </View>
          <ProgressBar value={progress.overallScore / 100} color={accent} height={7} />
        </View>
        {progress.hasRecords
          ? <View style={{ width: '100%', alignItems: 'center' }} onLayout={(event) => setRadarWidth(event.nativeEvent.layout.width)}>
              <BodyRadar labels={[...parts]} values={progress.radarValues} size={Math.min(340, Math.max(220, radarWidth || 280))} color={accent} gridColor={colors.textMuted} labelColor={colors.textMuted} />
            </View>
          : <EmptyState text="Registra el peso y las repeticiones de ejercicios del catálogo para completar el radar." />}
      </Card>
      <AppText variant="caption" muted>Los anillos marcan 25, 50, 75 y 100 puntos. Cada zona promedia el mejor 1RM estimado de sus ejercicios registrados con el multiplicador base del catálogo. El peso corporal se edita en Perfil.</AppText>
      {exercise ? <>
        <Card style={{ gap: 12, overflow: 'hidden' }}>
          <AppText variant="heading">Evolución de un ejercicio</AppText>
          <ScalePressable haptic onPress={() => { setQuery(''); setPickerOpen(true); }} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: radius.md, backgroundColor: colors.surfaceAlt }}>
            <View style={{ flex: 1 }}><AppText variant="label" muted>Ejercicio seleccionado</AppText><AppText variant="body" style={{ marginTop: 4, fontWeight: '700' }}>{exercise.name} · {exercise.muscleGroup}</AppText></View>
            <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
          </ScalePressable>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View><AppText variant="label" muted>{metric === 'weight' ? 'Peso registrado' : 'Carga × reps'}</AppText><AppText variant="title" style={{ marginTop: 4 }}>{last ? valueFor(last) : 0} {metric === 'weight' ? 'kg' : 'kg·rep'}</AppText></View>
            <View style={{ alignItems: 'flex-end' }}><AppText variant="label" muted>Desde el primer dato</AppText><AppText variant="heading" color={change >= 0 ? '#19C39B' : colors.danger} style={{ marginTop: 5 }}>{change > 0 ? '+' : ''}{change} {metric === 'weight' ? 'kg' : 'kg·rep'}</AppText></View>
          </View>
          {last && <AppText variant="caption" muted>Último registro: {last.weight} kg · {last.reps} repeticiones</AppText>}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {([{ id: 'weight', label: 'Peso (kg)' }, { id: 'volume', label: 'Carga × reps' }] as const).map((option) => <ScalePressable key={option.id} haptic onPress={() => setMetric(option.id)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.md, backgroundColor: metric === option.id ? accent : colors.surfaceAlt }}><AppText variant="caption" color={metric === option.id ? '#fff' : colors.text}>{option.label}</AppText></ScalePressable>)}
          </View>
          <View style={{ width: '100%', overflow: 'hidden' }} onLayout={(e) => setChartWidth(e.nativeEvent.layout.width)}>
            {chartData.length > 1 && chartWidth > 120 ? <LineChart data={chartData} width={Math.max(120, chartWidth - 60)} height={190} adjustToWidth initialSpacing={8} endSpacing={8} curved areaChart hideDataPoints={false} color={accent} thickness={3} startFillColor={accent} endFillColor={accent} startOpacity={0.28} endOpacity={0.02} noOfSections={4} yAxisLabelSuffix={metric === 'weight' ? ' kg' : ''} yAxisLabelWidth={42} yAxisThickness={0} xAxisThickness={0} rulesColor={colors.border} yAxisTextStyle={{ color: colors.textMuted, fontSize: 10 }} xAxisLabelTextStyle={{ color: colors.textMuted, fontSize: 10 }} isAnimated animationDuration={500} backgroundColor="transparent" /> : <EmptyState text="Guarda otra sesión o actualiza peso/repeticiones para ver la evolución." />}
          </View>
          <AppText variant="caption" muted>«Carga × reps» permite ver cambios al variar las repeticiones manteniendo el mismo peso. Es una referencia de entrenamiento, no una medición completa de fuerza.</AppText>
        </Card>
        <Modal visible={pickerOpen} transparent animationType="fade" onRequestClose={() => setPickerOpen(false)}>
          <View style={{ flex: 1, justifyContent: 'center', padding: 22, backgroundColor: colors.overlay }}>
            <Pressable onPress={() => setPickerOpen(false)} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
            <View style={{ maxHeight: '75%', padding: 18, borderRadius: radius.lg, backgroundColor: colors.surface, gap: 12 }}>
              <AppText variant="heading">Elegir ejercicio</AppText>
              <TextInput value={query} onChangeText={setQuery} placeholder="Buscar ejercicio..." placeholderTextColor={colors.textMuted} style={{ backgroundColor: colors.surfaceAlt, color: colors.text, borderRadius: radius.md, paddingHorizontal: 13, paddingVertical: 11, fontSize: 15 }} />
              <ScrollView keyboardShouldPersistTaps="handled">
                {filteredExercises.map((item) => <ScalePressable key={item.id} onPress={() => { setExerciseCatalogId(item.id); setPickerOpen(false); }} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                  <AppText variant="body">{item.name}</AppText><AppText variant="caption" muted>{item.muscleGroup}</AppText>
                </ScalePressable>)}
                {filteredExercises.length === 0 && <EmptyState text="No hay ejercicios con ese nombre." />}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </> : <EmptyState text="Añade y registra ejercicios del catálogo desde Rutina para ver su evolución." />}
    </>
  );
}

function formatTime(seconds: number) {
  const value = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
}

function CardioPlanSheet({ plan, onClose }: { plan: CardioPlan | null; onClose: () => void }) {
  const { colors } = useTheme();
  const { addCardioPlan, updateCardioPlan } = useGymStore();
  const [name, setName] = useState(plan?.name ?? '');
  const [cycles, setCycles] = useState(String(plan?.cycles ?? 4));
  const [intervals, setIntervals] = useState<CardioInterval[]>(plan?.intervals ?? [{ id: 'default-low', intensity: 'Baja', durationSeconds: 180 }, { id: 'default-medium', intensity: 'Media', durationSeconds: 180 }, { id: 'default-max', intensity: 'Máxima', durationSeconds: 90 }]);
  const save = () => {
    const clean = intervals.filter((x) => x.intensity.trim() && x.durationSeconds > 0);
    if (!name.trim() || !clean.length) return;
    const value = { name: name.trim(), cycles: Math.max(1, Math.min(30, Math.round(parseNum(cycles) ?? 1))), intervals: clean };
    if (plan) updateCardioPlan(plan.id, value);
    else addCardioPlan(value);
    onClose();
  };
  const addInterval = () => setIntervals((xs) => [...xs, { id: `${Date.now()}-${Math.random()}`, intensity: '', durationSeconds: 60 }]);
  return <Sheet visible onClose={onClose} title={plan ? 'Editar marcha' : 'Nueva marcha'}>
    <Field label="Nombre de la marcha" value={name} onChangeText={setName} placeholder="Ej. Intervalos" />
    <Field label="Repeticiones del bloque" value={cycles} onChangeText={setCycles} keyboardType="number-pad" />
    <AppText variant="label" muted>Intervalos · duración en minutos</AppText>
    {intervals.map((item, index) => <View key={item.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ flex: 1 }}><Field label={`Intensidad ${index + 1}`} value={item.intensity} onChangeText={(text) => setIntervals((xs) => xs.map((x) => x.id === item.id ? { ...x, intensity: text } : x))} placeholder="Baja, media..." /></View>
      <View style={{ width: 100 }}><Field label="Minutos" value={String(item.durationSeconds / 60)} onChangeText={(text) => setIntervals((xs) => xs.map((x) => x.id === item.id ? { ...x, durationSeconds: Math.max(0, (parseNum(text) ?? 0) * 60) } : x))} keyboardType="decimal-pad" /></View>
      <ScalePressable onPress={() => setIntervals((xs) => xs.filter((x) => x.id !== item.id))} hitSlop={8}><Ionicons name="close-circle" size={22} color={colors.danger} /></ScalePressable>
    </View>)}
    <Button label="Añadir intervalo" icon="add" color={accent} variant="soft" onPress={addInterval} />
    <Button label="Guardar marcha" color={accent} onPress={save} />
  </Sheet>;
}

type Session = { plan: CardioPlan; startedAt: number; pausedAt: number | null; elapsedBeforePause: number; finished: boolean };

export function CardioScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { cardioPlans, removeCardioPlan } = useGymStore();
  const [editor, setEditor] = useState<{ visible: boolean; plan: CardioPlan | null }>({ visible: false, plan: null });
  const [session, setSession] = useState<Session | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!session || session.finished || session.pausedAt !== null) return;
    const total = session.plan.cycles * session.plan.intervals.reduce((sum, item) => sum + item.durationSeconds, 0) * 1000;
    const timer = setInterval(() => {
      const timestamp = Date.now();
      setNow(timestamp);
      if (session.elapsedBeforePause + timestamp - session.startedAt >= total) {
        setSession((current) => current ? { ...current, finished: true } : current);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [session]);
  const intervals = session ? Array.from({ length: session.plan.cycles }, () => session.plan.intervals).flat() : [];
  const secondsElapsed = session ? Math.floor((session.elapsedBeforePause + (session.pausedAt === null ? now - session.startedAt : 0)) / 1000) : 0;
  const totalSeconds = intervals.reduce((total, item) => total + item.durationSeconds, 0);
  const completed = !!session && secondsElapsed >= totalSeconds;
  let remaining = secondsElapsed;
  let cursorIndex = Math.max(0, intervals.length - 1);
  let intervalLeft = 0;
  for (let i = 0; i < intervals.length; i++) {
    if (remaining < intervals[i].durationSeconds) { cursorIndex = i; intervalLeft = intervals[i].durationSeconds - remaining; break; }
    remaining -= intervals[i].durationSeconds;
  }
  const start = (plan: CardioPlan) => { setNow(Date.now()); setSession({ plan, startedAt: Date.now(), pausedAt: null, elapsedBeforePause: 0, finished: false }); };
  const currentInterval = intervals[cursorIndex];
  const nextInterval = intervals[cursorIndex + 1];
  const ended = !!session && (session.finished || completed);
  const shownElapsed = Math.min(secondsElapsed, totalSeconds);

  return <>
    {!session && <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <AppText variant="heading">Tus marchas</AppText>
        <ScalePressable haptic onPress={() => setEditor({ visible: true, plan: null })} style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}><Ionicons name="add-circle" size={22} color={accent} /><AppText color={accent} variant="body">Crear</AppText></ScalePressable>
      </View>
      {cardioPlans.map((plan) => <Card key={plan.id} style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}><View style={{ flex: 1 }}><AppText variant="heading">{plan.name}</AppText><AppText variant="caption" muted style={{ marginTop: 4 }}>{plan.cycles} vueltas · {Math.round(plan.intervals.reduce((a, x) => a + x.durationSeconds, 0) * plan.cycles / 60 * 10) / 10} min</AppText></View>
          <ScalePressable onPress={() => setEditor({ visible: true, plan })} hitSlop={8}><Ionicons name="create-outline" size={20} color={colors.textMuted} /></ScalePressable>
          <ScalePressable onPress={() => Alert.alert('Eliminar marcha', `¿Eliminar «${plan.name}»?`, [{ text: 'Cancelar', style: 'cancel' }, { text: 'Eliminar', style: 'destructive', onPress: () => removeCardioPlan(plan.id) }])} hitSlop={8}><Ionicons name="trash-outline" size={20} color={colors.danger} /></ScalePressable>
        </View>
        <View style={{ gap: 5 }}>{plan.intervals.map((step, index) => <AppText key={step.id} variant="caption" muted>{index + 1}. {step.intensity} · {formatTime(step.durationSeconds)}</AppText>)}</View>
        <Button label="Iniciar marcha" icon="play" color={accent} onPress={() => start(plan)} />
      </Card>)}
      {!cardioPlans.length && <EmptyState text="Guarda una marcha con los intervalos y las vueltas que quieras." />}
    </>}
    {editor.visible && <CardioPlanSheet key={editor.plan?.id ?? 'new'} plan={editor.plan} onClose={() => setEditor({ visible: false, plan: null })} />}
    <Modal visible={!!session} animationType="fade" statusBarTranslucent onRequestClose={() => {}}>
      {session && <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 18, paddingHorizontal: 26 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: accent + '22' }}><Ionicons name="pulse" size={21} color={accent} /></View>
          <View style={{ flex: 1 }}><AppText variant="label" muted>SESIÓN EN CURSO</AppText><AppText variant="heading" style={{ marginTop: 3 }}>{session.plan.name}</AppText></View>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: ended ? colors.textMuted : accent }} />
        </View>

        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
          <AppText variant="label" muted>{ended ? 'SESIÓN COMPLETADA' : `INTERVALO ${cursorIndex + 1} DE ${intervals.length}`}</AppText>
          <AppText style={{ fontSize: 78, lineHeight: 88, fontWeight: '300', letterSpacing: -4, fontVariant: ['tabular-nums'] }} color={accent}>{formatTime(shownElapsed)}</AppText>
          <AppText variant="caption" muted>TIEMPO TOTAL</AppText>
          {!ended && <View style={{ width: '100%', gap: 16, marginTop: 24, padding: 24, borderRadius: radius.xl, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
            <AppText variant="label" muted>AHORA · {currentInterval?.intensity ?? 'Fin'}</AppText>
            <AppText style={{ fontSize: 64, lineHeight: 72, fontWeight: '300', letterSpacing: -3, fontVariant: ['tabular-nums'] }}>{formatTime(intervalLeft)}</AppText>
            <AppText variant="caption" muted>restante en este intervalo</AppText>
            <View style={{ width: '100%', marginTop: 4 }}><ProgressBar value={totalSeconds ? shownElapsed / totalSeconds : 0} color={accent} height={5} /></View>
            <AppText variant="body" style={{ marginTop: 2 }}>{nextInterval ? `Después · ${nextInterval.intensity}` : 'Último intervalo'}</AppText>
          </View>}
          {ended && <AppText variant="body" muted>Has completado todos los intervalos de esta marcha.</AppText>}
        </View>

        {ended
          ? <Button label="Finalizar sesión" icon="checkmark" color={accent} onPress={() => setSession(null)} />
          : session.pausedAt !== null
            ? <View style={{ flexDirection: 'row', gap: 10 }}>
                <Button style={{ flex: 1 }} label="Continuar" icon="play" color={accent} onPress={() => setSession((s) => {
                  if (!s) return s;
                  const timestamp = Date.now(); setNow(timestamp);
                  return { ...s, startedAt: timestamp, pausedAt: null };
                })} />
                <Button style={{ flex: 1 }} label="Finalizar sesión" icon="stop" color={colors.danger} variant="soft" onPress={() => setSession(null)} />
              </View>
            : <ScalePressable haptic onPress={() => setSession((s) => {
              if (!s) return s;
              const timestamp = Date.now(); setNow(timestamp);
              return { ...s, pausedAt: timestamp, elapsedBeforePause: s.elapsedBeforePause + timestamp - s.startedAt };
            })} style={{ minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: radius.md, backgroundColor: colors.surfaceAlt }}>
              <Ionicons name="pause" size={18} color={colors.text} />
              <AppText variant="heading">Pausar</AppText>
            </ScalePressable>}
      </View>}
    </Modal>
  </>;
}
