import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { AppText, Button, ColorPicker, Field, ScalePressable, Sheet } from '../../components/ui';
import { Exercise, Group, useGymStore } from '../../store/useGymStore';
import { accents, radius, swatches, useTheme } from '../../theme';
import { parseNum, WEEKDAY_SHORT } from '../../utils/date';

const accent = accents.gym;

/* --------------------------------- Group ---------------------------------- */

export function GroupSheet({
  visible,
  group,
  onClose,
}: {
  visible: boolean;
  group: Group | null;
  onClose: (saved?: Group) => void;
}) {
  const { colors } = useTheme();
  const { addGroup, updateGroup, removeGroup } = useGymStore();
  const [name, setName] = useState('');
  const [color, setColor] = useState<string>(accent);
  const [days, setDays] = useState<number[]>([]);

  useEffect(() => {
    if (!visible) return;
    setName(group?.name ?? '');
    setColor(group?.color ?? accent);
    setDays(group?.days ?? []);
  }, [visible, group]);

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
    <Sheet visible={visible} onClose={() => onClose()} title={group ? 'Editar grupo' : 'Nuevo grupo'}>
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

export function ExerciseSheet({
  visible,
  exercise,
  defaultGroupId,
  onClose,
}: {
  visible: boolean;
  exercise: Exercise | null;
  defaultGroupId: string;
  onClose: () => void;
}) {
  const { colors } = useTheme();
  const groups = useGymStore((s) => s.groups);
  const { addExercise, updateExercise, removeExercise } = useGymStore();
  const [name, setName] = useState('');
  const [groupId, setGroupId] = useState('');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!visible) return;
    setName(exercise?.name ?? '');
    setGroupId(exercise?.groupId ?? defaultGroupId);
    setSets(String(exercise?.sets ?? 3));
    setReps(String(exercise?.reps ?? 10));
    setWeight(exercise ? String(exercise.weight) : '');
    setNote(exercise?.note ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, exercise]);

  const save = () => {
    if (!name.trim() || !groupId) return;
    const data = {
      groupId,
      name: name.trim(),
      sets: Math.max(1, Math.round(parseNum(sets) ?? 1)),
      reps: Math.max(1, Math.round(parseNum(reps) ?? 1)),
      weight: Math.max(0, parseNum(weight) ?? 0),
      note: note.trim() || undefined,
    };
    if (exercise) updateExercise(exercise.id, data);
    else addExercise(data);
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
  return (
    <Sheet visible={visible} onClose={onClose} title={exercise ? 'Editar ejercicio' : 'Nuevo ejercicio'}>
      <View style={{ flexDirection: 'row' }}>
        <Field label="Ejercicio" value={name} onChangeText={setName} placeholder="Ej. Press inclinado" />
      </View>
      <AppText variant="label" muted>Grupo</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {groups.map((g) => {
          const on = g.id === groupId;
          return (
            <ScalePressable
              key={g.id}
              haptic
              onPress={() => setGroupId(g.id)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 9,
                borderRadius: radius.md,
                backgroundColor: on ? g.color : colors.surfaceAlt,
              }}
            >
              <AppText variant="caption" color={on ? '#fff' : colors.text}>{g.name}</AppText>
            </ScalePressable>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field label="Series" value={sets} onChangeText={setSets} {...num} />
        <Field label="Reps" value={reps} onChangeText={setReps} {...num} />
        <Field label="Peso (kg)" value={weight} onChangeText={setWeight} placeholder="0" {...num} />
      </View>
      <View style={{ flexDirection: 'row' }}>
        <Field label="Nota" value={note} onChangeText={setNote} placeholder="Opcional (agarre, tempo...)" />
      </View>
      <Button label="Guardar" color={accent} onPress={save} />
      {exercise && <Button label="Eliminar" icon="trash" variant="soft" color={colors.danger} onPress={remove} />}
    </Sheet>
  );
}
