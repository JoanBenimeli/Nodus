import React, { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Card, Field, ScalePressable, Screen } from '../../components/ui';
import { useGymStore } from '../../store/useGymStore';
import { accents, radius, useTheme } from '../../theme';
import { parseNum } from '../../utils/date';

const activityLevels = [
  { value: 1.2, label: 'Sedentario', example: 'Trabajo de oficina, poco o nada de ejercicio' },
  { value: 1.375, label: 'Ligero', example: 'Ejercicio ligero 1–3 días por semana' },
  { value: 1.55, label: 'Moderado', example: 'Fuerza o deporte 3–5 días por semana' },
  { value: 1.725, label: 'Activo', example: 'Entrenamiento intenso 6–7 días por semana' },
  { value: 1.9, label: 'Muy activo', example: 'Trabajo físico exigente o doble sesión diaria' },
] as const;

const nutritionGoals = [
  { value: 'cut', label: 'Perder grasa', factor: 0.85, proteinPerKg: 2.0, fatPerKg: 0.8 },
  { value: 'maintain', label: 'Mantenerse', factor: 1.0, proteinPerKg: 1.8, fatPerKg: 0.9 },
  { value: 'bulk', label: 'Ganar músculo', factor: 1.1, proteinPerKg: 1.8, fatPerKg: 0.9 },
] as const;

type GoalValue = (typeof nutritionGoals)[number]['value'];

const asText = (value: number | null | undefined) => (value == null ? '' : String(value));

export function ProfileScreen() {
  const { colors } = useTheme();
  const {
    bodyWeightKg,
    profileSex,
    profileAge,
    profileHeightCm,
    profileBodyFatPercent,
    profileActivityFactor,
    setBodyWeight,
    setProfile,
  } = useGymStore();

  const [weight, setWeight] = useState(String(bodyWeightKg));
  const [age, setAge] = useState(asText(profileAge));
  const [height, setHeight] = useState(asText(profileHeightCm));
  const [bodyFat, setBodyFat] = useState(asText(profileBodyFatPercent));
  const [sex, setSex] = useState(profileSex);
  const [activity, setActivity] = useState<typeof profileActivityFactor>(profileActivityFactor);

  const [goal, setGoal] = useState<GoalValue>('maintain');
  const [goalOpen, setGoalOpen] = useState(false);

  const parsedWeight = parseNum(weight);
  const parsedAge = parseNum(age);
  const parsedHeight = parseNum(height);
  const parsedBodyFat = parseNum(bodyFat);

  const leanMass =
    parsedWeight !== undefined &&
    parsedBodyFat !== undefined &&
    parsedBodyFat >= 0 &&
    parsedBodyFat <= 100
      ? parsedWeight * (1 - parsedBodyFat / 100)
      : null;

  const selectedGoal = nutritionGoals.find((g) => g.value === goal) ?? nutritionGoals[1];

  const calculateMacros = () => {
    if (!parsedWeight || parsedWeight <= 0) return null;

    let bmr: number | null = null;
    if (leanMass !== null) {
      // Katch-McArdle
      bmr = 370 + 21.6 * leanMass;
    } else if (parsedAge && parsedAge > 0 && parsedHeight && parsedHeight > 0) {
      // Mifflin-St Jeor
      bmr = 10 * parsedWeight + 6.25 * parsedHeight - 5 * parsedAge + (sex === 'male' ? 5 : -161);
    }

    if (bmr === null) return null;

    const calories = Math.round(bmr * activity * selectedGoal.factor);
    const protein = Math.round(parsedWeight * selectedGoal.proteinPerKg);
    const fat = Math.round(parsedWeight * selectedGoal.fatPerKg);
    const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));

    return { calories, protein, carbs, fat };
  };

  const macros = calculateMacros();

  const save = () => {
    const safeWeight =
      parsedWeight !== undefined && parsedWeight > 0
        ? Math.max(1, Math.min(400, parsedWeight))
        : bodyWeightKg;
    const safeAge = parsedAge !== undefined && parsedAge > 0 ? Math.round(Math.min(120, parsedAge)) : null;
    const safeHeight = parsedHeight !== undefined && parsedHeight > 0 ? Math.min(250, parsedHeight) : null;
    const safeBodyFat =
      parsedBodyFat !== undefined && parsedBodyFat >= 0 && parsedBodyFat <= 100 ? parsedBodyFat : null;

    setBodyWeight(safeWeight);
    setProfile({
      profileSex: sex,
      profileAge: safeAge,
      profileHeightCm: safeHeight,
      profileBodyFatPercent: safeBodyFat,
      profileActivityFactor: activity,
    });
    setWeight(String(safeWeight));
    setAge(asText(safeAge));
    setHeight(asText(safeHeight));
    setBodyFat(asText(safeBodyFat));
  };

  return (
    <Screen title="Perfil" subtitle="Tus datos físicos, guardados en este dispositivo">
      <Card style={{ gap: 16 }}>
        <View style={{ gap: 4 }}>
          <AppText variant="heading">Datos físicos</AppText>
          <AppText variant="caption" muted>
            El peso se comparte con Gym y se usa en el radar de fuerza.
          </AppText>
        </View>
        <View style={{ gap: 8 }}>
          <AppText variant="label" muted>
            Sexo
          </AppText>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(
              [
                { value: 'male', label: 'Hombre' },
                { value: 'female', label: 'Mujer' },
              ] as const
            ).map((option) => (
              <ScalePressable
                key={option.value}
                haptic
                onPress={() => setSex(option.value)}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  padding: 12,
                  borderRadius: radius.md,
                  backgroundColor: sex === option.value ? accents.gym : colors.surfaceAlt,
                }}
              >
                <AppText variant="body" color={sex === option.value ? '#fff' : colors.text}>
                  {option.label}
                </AppText>
              </ScalePressable>
            ))}
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Field
            label="Edad (años)"
            value={age}
            onChangeText={setAge}
            placeholder="Opcional"
            keyboardType="number-pad"
          />
          <Field
            label="Altura (cm)"
            value={height}
            onChangeText={setHeight}
            placeholder="Opcional"
            keyboardType="decimal-pad"
          />
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Field
            label="Peso actual (kg)"
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
          />
          <Field
            label="Grasa corporal (%)"
            value={bodyFat}
            onChangeText={setBodyFat}
            placeholder="Opcional"
            keyboardType="decimal-pad"
          />
        </View>
        {leanMass !== null && (
          <View
            style={{
              padding: 14,
              borderRadius: radius.md,
              backgroundColor: colors.surfaceAlt,
              gap: 3,
            }}
          >
            <AppText variant="label" muted>
              Masa magra estimada
            </AppText>
            <AppText variant="heading" color={accents.gym}>
              {leanMass.toFixed(1)} kg
            </AppText>
            <AppText variant="caption" muted>
              Estimación matemática basada en los datos introducidos.
            </AppText>
          </View>
        )}
        <View style={{ gap: 8 }}>
          <AppText variant="label" muted>
            Nivel de actividad
          </AppText>
          <View style={{ gap: 8 }}>
            {activityLevels.map((option) => (
              <ScalePressable
                key={option.value}
                haptic
                onPress={() => setActivity(option.value)}
                style={{
                  padding: 12,
                  borderRadius: radius.md,
                  backgroundColor: activity === option.value ? accents.gym : colors.surfaceAlt,
                  gap: 4,
                }}
              >
                <AppText
                  variant="body"
                  color={activity === option.value ? '#fff' : colors.text}
                  style={{ fontWeight: '700' }}
                >
                  {option.label}
                </AppText>
                <AppText
                  variant="caption"
                  color={activity === option.value ? 'rgba(255,255,255,0.86)' : colors.textMuted}
                >
                  {option.example}
                </AppText>
              </ScalePressable>
            ))}
          </View>
        </View>
        <Button label="Guardar perfil" color={accents.gym} icon="checkmark" onPress={save} />
      </Card>

      <Card style={{ gap: 12 }}>
        <AppText variant="heading">Nutrición</AppText>

        <View style={{ gap: 6 }}>
          <AppText variant="label" muted>
            Objetivo
          </AppText>
          <ScalePressable
            haptic
            onPress={() => setGoalOpen((prev) => !prev)}
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: 12,
              borderRadius: radius.md,
              backgroundColor: colors.surfaceAlt,
            }}
          >
            <AppText variant="body" style={{ fontWeight: '600' }}>
              {selectedGoal.label}
            </AppText>
            <AppText variant="caption" muted>
              {goalOpen ? '▲' : '▼'}
            </AppText>
          </ScalePressable>

          {goalOpen && (
            <View
              style={{
                borderRadius: radius.md,
                backgroundColor: colors.surfaceAlt,
                overflow: 'hidden',
                gap: 2,
                padding: 4,
              }}
            >
              {nutritionGoals.map((option) => {
                const isSelected = option.value === goal;
                return (
                  <ScalePressable
                    key={option.value}
                    haptic
                    onPress={() => {
                      setGoal(option.value);
                      setGoalOpen(false);
                    }}
                    style={{
                      padding: 10,
                      borderRadius: radius.sm ?? radius.md,
                      backgroundColor: isSelected ? accents.gym : 'transparent',
                    }}
                  >
                    <AppText variant="body" color={isSelected ? '#fff' : colors.text}>
                      {option.label}
                    </AppText>
                  </ScalePressable>
                );
              })}
            </View>
          )}
        </View>

        <AppText variant="body" muted>
          {macros
            ? `Macros necesarios (${selectedGoal.label.toLowerCase()}):\n- Energía: ${macros.calories}kcal\n- Proteína: ${macros.protein}g\n- Carbohidratos: ${macros.carbs}g\n- Grasas: ${macros.fat}g\n\nLos objetivos de comidas que ya configuraste en Dieta siguen activos y se pueden editar desde allí.`
            : 'Introduce tu edad y altura (o tu % de grasa corporal) para calcular tus macros aproximados.\n\nLos objetivos de comidas que ya configuraste en Dieta siguen activos y se pueden editar desde allí.'}
        </AppText>
      </Card>
    </Screen>
  );
}