import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Button, ColorPicker, Field, ScalePressable, Sheet } from '../../components/ui';
import { Exercise, Group, useGymStore } from '../../store/useGymStore';
import { CatalogExercise, GYM_EXERCISE_CATALOG, GYM_MUSCLE_GROUPS, MuscleGroup, getCatalogExercise } from '../../data/gymExerciseCatalog';
import { accents, radius, swatches, useTheme } from '../../theme';
import { parseNum, WEEKDAY_SHORT } from '../../utils/date';

const accent = accents.gym;

/* --------------------------------- Group ---------------------------------- */

export function GroupSheet({
  group,
  onClose,
}: {
  group: Group | null;
  onClose: (saved?: Group) => void;
}) {
  const { colors } = useTheme();
  const { addGroup, updateGroup, removeGroup } = useGymStore();
  const [name, setName] = useState(group?.name ?? '');
  const [color, setColor] = useState<string>(group?.color ?? accent);
  const [days, setDays] = useState<number[]>(group?.days ?? []);

  const save = () => {
    if (!name.trim()) return;
    const data = { name: name.trim(), color, days };
    if (group) {
      updateGroup(group.id, data);
      onClose({ ...data, id: group.id });
    } else {
      onClose(addGroup(data));
    }
  };

  const remove = () =>
    Alert.alert('Eliminar grupo', `Se eliminarán "${group?.name}" y todos sus ejercicios.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          if (group) removeGroup(group.id);
          onClose();
        },
      },
    ]);

  return (
    <Sheet visible onClose={() => onClose()} title={group ? 'Editar grupo' : 'Nuevo grupo'}>
      <View style={{ flexDirection: 'row' }}>
        <Field label="Nombre" value={name} onChangeText={setName} placeholder="Ej. Push, Torso, Pierna..." />
      </View>
      <AppText variant="label" muted>Color</AppText>
      <ColorPicker colors={swatches} value={color} onChange={setColor} />
      <AppText variant="label" muted>Días de entrenamiento (opcional)</AppText>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {WEEKDAY_SHORT.map((d, i) => {
          const on = days.includes(i);
          return (
            <ScalePressable
              key={i}
              haptic
              onPress={() => setDays((all) => (on ? all.filter((x) => x !== i) : [...all, i]))}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 11,
                borderRadius: radius.sm + 2,
                backgroundColor: on ? color : colors.surfaceAlt,
              }}
            >
              <AppText variant="caption" color={on ? '#fff' : colors.textMuted}>{d}</AppText>
            </ScalePressable>
          );
        })}
      </View>
      <Button label="Guardar" color={color} onPress={save} />
      {group && <Button label="Eliminar" icon="trash" variant="soft" color={colors.danger} onPress={remove} />}
    </Sheet>
  );
}

/* -------------------------------- Exercise -------------------------------- */

export function ExerciseCatalogSheet({ onSelect, onClose }: { onSelect: (exercise: CatalogExercise) => void; onClose: () => void }) {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup | 'Todos'>('Todos');
  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase('es');
    return GYM_EXERCISE_CATALOG.filter((exercise) =>
      (muscle === 'Todos' || exercise.muscleGroup === muscle)
      && (!search || exercise.name.toLocaleLowerCase('es').includes(search)),
    );
  }, [muscle, query]);

  return (
    <Sheet visible onClose={onClose} title="Añadir ejercicio">
      <TextInput value={query} onChangeText={setQuery} placeholder="Buscar ejercicio..." placeholderTextColor={colors.textMuted} autoCorrect={false} style={{ backgroundColor: colors.surfaceAlt, color: colors.text, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 }} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {(['Todos', ...GYM_MUSCLE_GROUPS] as const).map((part) => {
          const selected = muscle === part;
          return <ScalePressable key={part} haptic onPress={() => setMuscle(part as MuscleGroup | 'Todos')} style={{ paddingHorizontal: 12, paddingVertical: 9, borderRadius: radius.md, backgroundColor: selected ? accent : colors.surfaceAlt }}>
            <AppText variant="caption" color={selected ? '#fff' : colors.text}>{part}</AppText>
          </ScalePressable>;
        })}
      </ScrollView>
      <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 420 }}>
        {filtered.map((exercise) => <ScalePressable key={exercise.id} haptic onPress={() => onSelect(exercise)} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1 }}><AppText variant="body" style={{ fontWeight: '700' }}>{exercise.name}</AppText><AppText variant="caption" muted>{exercise.muscleGroup}</AppText></View>
            <Ionicons name="add-circle-outline" size={21} color={accent} />
          </View>
        </ScalePressable>)}
        {filtered.length === 0 && <AppText variant="caption" muted style={{ textAlign: 'center', padding: 18 }}>No hay ejercicios con esos filtros.</AppText>}
      </ScrollView>
      <Button label="Cerrar" color={colors.textMuted} variant="soft" onPress={onClose} />
    </Sheet>
  );
}

export function ExerciseEditSheet({
  exercise,
  onClose,
}: {
  exercise: Exercise;
  onClose: () => void;
}) {
  const { colors } = useTheme();
  const { updateExercise, removeExercise } = useGymStore();
  const [sets, setSets] = useState(String(exercise.sets));
  const [reps, setReps] = useState(String(exercise.reps));
  const [weight, setWeight] = useState(String(exercise.weight));
  const [note, setNote] = useState(exercise.note ?? '');

  const save = () => {
    const data = {
      groupId: exercise.groupId,
      name: exercise.name,
      sets: Math.max(1, Math.round(parseNum(sets) ?? 1)),
      reps: Math.max(1, Math.round(parseNum(reps) ?? 1)),
      weight: Math.max(0, parseNum(weight) ?? 0),
      note: note.trim() || undefined,
      bodyPart: exercise.bodyPart,
      catalogId: exercise.catalogId,
      muscleGroup: exercise.muscleGroup,
      referenceMultiplier: exercise.referenceMultiplier,
      trackingType: exercise.trackingType,
    };
    updateExercise(exercise.id, data);
    onClose();
  };

  const remove = () =>
    Alert.alert('Eliminar ejercicio', `¿Eliminar "${exercise?.name}" y su historial?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          if (exercise) removeExercise(exercise.id);
          onClose();
        },
      },
    ]);

  const num = { keyboardType: 'decimal-pad' as const };
  const catalogEntry = getCatalogExercise(exercise.catalogId);
  const trackingType = catalogEntry?.trackingType ?? exercise.trackingType ?? 'standard';
  const weightHelp = trackingType === 'dumbbell_each'
    ? 'Introduce el peso de una sola mancuerna.'
    : trackingType === 'bodyweight'
      ? 'Introduce solo el lastre extra; pon 0 si no añades peso.'
      : 'Introduce el peso total de la barra o de la máquina.';
  return (
    <Sheet visible onClose={onClose} title={exercise.name}>
      {catalogEntry && <AppText variant="caption" muted>{catalogEntry.muscleGroup} · {catalogEntry.trackingType === 'dumbbell_each' ? 'mancuerna individual' : catalogEntry.trackingType === 'bodyweight' ? 'peso corporal y lastre' : 'barra o máquina'}</AppText>}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field label="Series" value={sets} onChangeText={setSets} {...num} />
        <Field label="Reps" value={reps} onChangeText={setReps} {...num} />
        <Field label="Peso (kg)" value={weight} onChangeText={setWeight} placeholder="0" {...num} />
      </View>
      <AppText variant="caption" muted>{catalogEntry ? weightHelp : 'Ejercicio anterior al catálogo. Se conserva su rutina e historial local, pero no se incluirá en la fuerza relativa.'}</AppText>
      <View style={{ flexDirection: 'row' }}>
        <Field label="Nota" value={note} onChangeText={setNote} placeholder="Opcional (agarre, tempo...)" />
      </View>
      <Button label="Guardar cambios" color={accent} onPress={save} />
      <Button label="Quitar de la rutina" icon="trash" variant="soft" color={colors.danger} onPress={remove} />
    </Sheet>
  );
}
