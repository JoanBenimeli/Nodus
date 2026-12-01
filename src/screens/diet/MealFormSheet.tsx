import React, { useEffect, useState } from 'react';
import { Alert, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Button, Field, ScalePressable, Sheet } from '../../components/ui';
import { Ingredient, Meal, useDietStore } from '../../store/useDietStore';
import { accents, macroColors, radius, useTheme } from '../../theme';
import { longDayLabel, parseNum } from '../../utils/date';
import { ingredientMacros, mealMacros, r1, sumMacros } from '../../utils/nutrition';
import { IngredientForm, IngredientPicker } from './IngredientParts';

const accent = accents.diet;
const txt = (n?: number) => (n === undefined ? '' : String(n));

type Mode = 'ingredients' | 'manual';
type Row = { ingredientId: string; grams: string };
type View_ = 'form' | 'pick' | 'new';

export function MealFormSheet({
  visible,
  meal,
  dateKey,
  onClose,
}: {
  visible: boolean;
  meal: Meal | null;
  dateKey: string;
  onClose: () => void;
}) {
  const { colors } = useTheme();
  const { addMeal, updateMeal, removeMeal } = useDietStore();
  const ingredients = useDietStore((s) => s.ingredients);

  const [view, setView] = useState<View_>('form');
  const [newName, setNewName] = useState('');
  const [mode, setMode] = useState<Mode>('ingredients');
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('');
  const [rows, setRows] = useState<Row[]>([]);
  const [cal, setCal] = useState('');
  const [pro, setPro] = useState('');
  const [carb, setCarb] = useState('');
  const [fat, setFat] = useState('');
  const [temporary, setTemporary] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setView('form');
    // Existing dishes keep the way they were created; new ones default to ingredients.
    setMode(meal && !meal.items ? 'manual' : 'ingredients');
    setName(meal?.name ?? '');
    setEmoji(meal?.emoji ?? '');
    setRows((meal?.items ?? []).map((i) => ({ ingredientId: i.ingredientId, grams: String(i.grams) })));
    setCal(txt(meal?.calories));
    setPro(txt(meal?.protein));
    setCarb(txt(meal?.carbs));
    setFat(txt(meal?.fat));
    setTemporary(Boolean(meal?.temporaryDate));
  }, [visible, meal]);

  const addRow = (ing: Ingredient) => {
    setRows((r) => (r.some((x) => x.ingredientId === ing.id) ? r : [...r, { ingredientId: ing.id, grams: '100' }]));
    setView('form');
  };

  const computed = sumMacros(
    rows.flatMap((r) => {
      const ing = ingredients.find((i) => i.id === r.ingredientId);
      return ing ? [ingredientMacros(ing, parseNum(r.grams) ?? 0)] : [];
    }),
  );

  const save = () => {
    if (!name.trim()) return;
    const base = { name: name.trim(), emoji: emoji.trim() || undefined };
    const data: Omit<Meal, 'id'> =
      mode === 'ingredients'
        ? {
            ...base,
            items: rows
              .map((r) => ({ ingredientId: r.ingredientId, grams: parseNum(r.grams) ?? 0 }))
              .filter((i) => i.grams > 0),
          }
        : {
            // Manual totals are optional: empty / invalid input is stored as undefined.
            ...base,
            calories: parseNum(cal),
            protein: parseNum(pro),
            carbs: parseNum(carb),
            fat: parseNum(fat),
          };
    if (temporary) {
      const temporaryDate = meal?.temporaryDate ?? dateKey;
      const temporaryMeal = { ...data, temporaryDate } as Meal;
      const snapshot = mealMacros(temporaryMeal, ingredients);
      data.temporaryDate = temporaryDate;
      data.snapshotMacros = snapshot;
    } else {
      data.temporaryDate = undefined;
      data.snapshotMacros = undefined;
    }
    if (meal) updateMeal(meal.id, data);
    else addMeal(data);
    onClose();
  };

  const remove = () =>
    Alert.alert('Eliminar plato', `¿Eliminar "${meal?.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          if (meal) removeMeal(meal.id);
          onClose();
        },
      },
    ]);

  const num = { keyboardType: 'decimal-pad' as const };
  const title =
    view === 'pick' ? 'Añadir ingrediente' : view === 'new' ? 'Nuevo ingrediente' : meal ? 'Editar plato' : 'Nuevo plato';

  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      {view === 'pick' && (
        <IngredientPicker
          onPick={addRow}
          onCreate={(n) => {
            setNewName(n);
            setView('new');
          }}
          onCancel={() => setView('form')}
        />
      )}

      {view === 'new' && (
        <IngredientForm
          ingredient={null}
          initialName={newName}
          onSaved={addRow}
          onCancel={() => setView('pick')}
        />
      )}

      {view === 'form' && (
        <>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ width: 80 }}>
              <Field label="Emoji" value={emoji} onChangeText={setEmoji} placeholder="🍽️" maxLength={4} />
            </View>
            <Field label="Nombre" value={name} onChangeText={setName} placeholder="Ej. Tortilla de claras" />
          </View>

          <ScalePressable
            onPress={() => setTemporary((v) => !v)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: temporary }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 }}
          >
            <Ionicons
              name={temporary ? 'checkbox' : 'square-outline'}
              size={22}
              color={temporary ? accent : colors.textMuted}
            />
            <View style={{ flex: 1 }}>
              <AppText variant="body">Plato temporal</AppText>
              <AppText variant="caption" muted>Solo aparecerá el {longDayLabel(meal?.temporaryDate ?? dateKey)}; se conservará en el historial.</AppText>
            </View>
          </ScalePressable>

          {/* Mode switch: ingredients is the primary way, manual totals the secondary one */}
          <View style={{ flexDirection: 'row', backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: 4 }}>
            {(
              [
                ['ingredients', 'Ingredientes'],
                ['manual', 'Macros totales'],
              ] as const
            ).map(([m, label]) => (
              <ScalePressable
                key={m}
                scaleTo={0.98}
                onPress={() => setMode(m)}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  paddingVertical: 10,
                  borderRadius: radius.sm + 2,
                  backgroundColor: mode === m ? colors.surface : 'transparent',
                }}
              >
                <AppText variant="caption" color={mode === m ? colors.text : colors.textMuted}>
                  {label}
                </AppText>
              </ScalePressable>
            ))}
          </View>

          {mode === 'ingredients' ? (
            <>
              {rows.map((r) => {
                const ing = ingredients.find((i) => i.id === r.ingredientId);
                if (!ing) return null;
                const m = ingredientMacros(ing, parseNum(r.grams) ?? 0);
                return (
                  <View key={r.ingredientId} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <AppText variant="body" numberOfLines={1}>{ing.name}</AppText>
                      <AppText variant="caption" muted>
                        {Math.round(m.calories)} kcal · P {r1(m.protein)} · C {r1(m.carbs)} · G {r1(m.fat)}
                      </AppText>
                    </View>
                    <TextInput
                      value={r.grams}
                      onChangeText={(t) =>
                        setRows((all) => all.map((x) => (x.ingredientId === r.ingredientId ? { ...x, grams: t } : x)))
                      }
                      keyboardType="decimal-pad"
                      selectTextOnFocus
                      style={{
                        width: 70,
                        textAlign: 'right',
                        backgroundColor: colors.surfaceAlt,
                        color: colors.text,
                        borderRadius: radius.sm,
                        paddingVertical: 9,
                        paddingHorizontal: 10,
                        fontSize: 16,
                        fontWeight: '700',
                      }}
                    />
                    <AppText variant="caption" muted>g</AppText>
                    <ScalePressable
                      hitSlop={8}
                      onPress={() => setRows((all) => all.filter((x) => x.ingredientId !== r.ingredientId))}
                    >
                      <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                    </ScalePressable>
                  </View>
                );
              })}
              {rows.length === 0 && (
                <AppText variant="caption" muted>
                  Añade los ingredientes y la cantidad en gramos: los macros se calculan solos.
                </AppText>
              )}
              <Button label="Añadir ingrediente" icon="add" color={accent} variant="soft" onPress={() => setView('pick')} />

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  backgroundColor: colors.surfaceAlt,
                  borderRadius: radius.md,
                  padding: 14,
                }}
              >
                {(
                  [
                    ['Kcal', Math.round(computed.calories), macroColors.calories],
                    ['Prot', r1(computed.protein), macroColors.protein],
                    ['Carb', r1(computed.carbs), macroColors.carbs],
                    ['Grasa', r1(computed.fat), macroColors.fat],
                  ] as const
                ).map(([label, value, color]) => (
                  <View key={label} style={{ alignItems: 'center', flex: 1 }}>
                    <AppText variant="heading" color={color}>{value}</AppText>
                    <AppText variant="caption" muted>{label}</AppText>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <>
              <AppText variant="caption" muted>Macronutrientes totales del plato (opcional)</AppText>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Field label="Kcal" value={cal} onChangeText={setCal} placeholder="—" {...num} />
                <Field label="Prot (g)" value={pro} onChangeText={setPro} placeholder="—" {...num} />
              </View>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Field label="Carb (g)" value={carb} onChangeText={setCarb} placeholder="—" {...num} />
                <Field label="Grasa (g)" value={fat} onChangeText={setFat} placeholder="—" {...num} />
              </View>
            </>
          )}

          <Button label="Guardar" color={accent} onPress={save} />
          {meal && <Button label="Eliminar" icon="trash" variant="soft" color={colors.danger} onPress={remove} />}
        </>
      )}
    </Sheet>
  );
}

export function GoalsSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { goals, setGoals } = useDietStore();
  const [cal, setCal] = useState('');
  const [pro, setPro] = useState('');
  const [carb, setCarb] = useState('');
  const [fat, setFat] = useState('');

  useEffect(() => {
    if (!visible) return;
    setCal(String(goals.calories));
    setPro(String(goals.protein));
    setCarb(String(goals.carbs));
    setFat(String(goals.fat));
  }, [visible, goals]);

  const save = () => {
    setGoals({
      calories: parseNum(cal) ?? goals.calories,
      protein: parseNum(pro) ?? goals.protein,
      carbs: parseNum(carb) ?? goals.carbs,
      fat: parseNum(fat) ?? goals.fat,
    });
    onClose();
  };

  const num = { keyboardType: 'decimal-pad' as const };
  return (
    <Sheet visible={visible} onClose={onClose} title="Objetivos diarios">
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field label="Kcal" value={cal} onChangeText={setCal} {...num} />
        <Field label="Proteína (g)" value={pro} onChangeText={setPro} {...num} />
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field label="Carbos (g)" value={carb} onChangeText={setCarb} {...num} />
        <Field label="Grasas (g)" value={fat} onChangeText={setFat} {...num} />
      </View>
      <Button label="Guardar objetivos" color={macroColors.protein} onPress={save} />
    </Sheet>
  );
}
