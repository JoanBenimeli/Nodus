import React, { useEffect, useState } from 'react';
import { Alert, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Button, EmptyState, Field, ScalePressable, Sheet } from '../../components/ui';
import { Ingredient, useDietStore } from '../../store/useDietStore';
import { accents, radius, useTheme } from '../../theme';
import { parseNum } from '../../utils/date';
import { r1 } from '../../utils/nutrition';

const accent = accents.diet;
const txt = (n?: number) => (n === undefined ? '' : String(n));
const norm = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/* ------------------------------ Ingredient form --------------------------- */

export function IngredientForm({
  ingredient,
  initialName = '',
  onSaved,
  onCancel,
}: {
  ingredient: Ingredient | null;
  initialName?: string;
  onSaved: (i: Ingredient) => void;
  onCancel: () => void;
}) {
  const { colors } = useTheme();
  const { addIngredient, updateIngredient, removeIngredient } = useDietStore();
  const [name, setName] = useState(ingredient?.name ?? initialName);
  const [cal, setCal] = useState(txt(ingredient?.calories));
  const [pro, setPro] = useState(txt(ingredient?.protein));
  const [carb, setCarb] = useState(txt(ingredient?.carbs));
  const [fat, setFat] = useState(txt(ingredient?.fat));

  const save = () => {
    if (!name.trim()) return;
    const data = {
      name: name.trim(),
      calories: parseNum(cal) ?? 0,
      protein: parseNum(pro) ?? 0,
      carbs: parseNum(carb) ?? 0,
      fat: parseNum(fat) ?? 0,
    };
    if (ingredient) {
      updateIngredient(ingredient.id, data);
      onSaved({ ...data, id: ingredient.id });
    } else {
      onSaved(addIngredient(data));
    }
  };

  const remove = () =>
    Alert.alert('Eliminar ingrediente', `Se quitará "${ingredient?.name}" de todos los platos que lo usan.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          if (ingredient) removeIngredient(ingredient.id);
          onCancel();
        },
      },
    ]);

  const num = { keyboardType: 'decimal-pad' as const, placeholder: '0' };
  return (
    <>
      <View style={{ flexDirection: 'row' }}>
        <Field label="Alimento" value={name} onChangeText={setName} placeholder="Ej. Pechuga de pollo" />
      </View>
      <AppText variant="caption" muted>Valores por cada 100 g</AppText>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field label="Kcal" value={cal} onChangeText={setCal} {...num} />
        <Field label="Prot (g)" value={pro} onChangeText={setPro} {...num} />
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field label="Carb (g)" value={carb} onChangeText={setCarb} {...num} />
        <Field label="Grasa (g)" value={fat} onChangeText={setFat} {...num} />
      </View>
      <Button label="Guardar ingrediente" color={accent} onPress={save} />
      <Button label="Cancelar" color={colors.textMuted} variant="soft" onPress={onCancel} />
      {ingredient && <Button label="Eliminar" icon="trash" color={colors.danger} variant="soft" onPress={remove} />}
    </>
  );
}

/* ------------------------------ Ingredient list --------------------------- */

export function IngredientPicker({
  onPick,
  onCreate,
  onCancel,
}: {
  onPick: (i: Ingredient) => void;
  onCreate: (name: string) => void;
  onCancel?: () => void;
}) {
  const { colors } = useTheme();
  const ingredients = useDietStore((s) => s.ingredients);
  const [query, setQuery] = useState('');
  const q = norm(query.trim());
  const list = (q ? ingredients.filter((i) => norm(i.name).includes(q)) : ingredients)
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));

  return (
    <>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          backgroundColor: colors.surfaceAlt,
          borderRadius: radius.md,
          paddingHorizontal: 14,
        }}
      >
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar alimento..."
          placeholderTextColor={colors.textMuted}
          autoCorrect={false}
          style={{ flex: 1, paddingVertical: 13, fontSize: 16, fontWeight: '600', color: colors.text }}
        />
      </View>
      <Button
        label={q ? `Crear "${query.trim()}"` : 'Nuevo ingrediente'}
        icon="add"
        color={accent}
        variant="soft"
        onPress={() => onCreate(query.trim())}
      />
      {list.map((i) => (
        <ScalePressable
          key={i.id}
          scaleTo={0.985}
          onPress={() => onPick(i)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: 10,
            gap: 12,
          }}
        >
          <View style={{ flex: 1 }}>
            <AppText variant="body">{i.name}</AppText>
            <AppText variant="caption" muted>
              {r1(i.calories)} kcal · P {r1(i.protein)} · C {r1(i.carbs)} · G {r1(i.fat)} /100 g
            </AppText>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </ScalePressable>
      ))}
      {list.length === 0 && (
        <EmptyState text={q ? 'Ningún alimento coincide.' : 'Aún no tienes ingredientes guardados.'} />
      )}
      {onCancel && <Button label="Volver" color={colors.textMuted} variant="soft" onPress={onCancel} />}
    </>
  );
}

/* --------------------- Manage ingredients (from Diet screen) -------------- */

export function IngredientsSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [view, setView] = useState<{ mode: 'list' } | { mode: 'form'; ingredient: Ingredient | null; name: string }>({
    mode: 'list',
  });
  useEffect(() => {
    if (visible) setView({ mode: 'list' });
  }, [visible]);

  const back = () => setView({ mode: 'list' });
  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={view.mode === 'list' ? 'Mis ingredientes' : view.ingredient ? 'Editar ingrediente' : 'Nuevo ingrediente'}
    >
      {view.mode === 'list' ? (
        <IngredientPicker
          onPick={(ingredient) => setView({ mode: 'form', ingredient, name: '' })}
          onCreate={(name) => setView({ mode: 'form', ingredient: null, name })}
        />
      ) : (
        <IngredientForm
          key={view.ingredient?.id ?? 'new'}
          ingredient={view.ingredient}
          initialName={view.name}
          onSaved={back}
          onCancel={back}
        />
      )}
    </Sheet>
  );
}
