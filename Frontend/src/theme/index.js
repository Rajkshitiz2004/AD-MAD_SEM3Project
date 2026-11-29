// Material Design 3 theme configuration
import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

export const COLORS = {
  primary:    '#6750A4',
  secondary:  '#625B71',
  tertiary:   '#7D5260',
  lightBg:    '#FFFBFE',
  darkBg:     '#141218',
  success:    '#2E7D32',
  warning:    '#F57C00',
  error:      '#BA1A1A',
  priorityLow:    '#2E7D32',
  priorityMedium: '#F57C00',
  priorityHigh:   '#BA1A1A',
};

export const LightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary:          COLORS.primary,
    secondary:        COLORS.secondary,
    tertiary:         COLORS.tertiary,
    background:       COLORS.lightBg,
    surface:          '#FFFBFE',
    surfaceVariant:   '#E7E0EC',
    error:            COLORS.error,
    onPrimary:        '#FFFFFF',
    onBackground:     '#1C1B1F',
    onSurface:        '#1C1B1F',
  },
};

export const DarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary:          '#D0BCFF',
    secondary:        '#CCC2DC',
    tertiary:         '#EFB8C8',
    background:       COLORS.darkBg,
    surface:          '#211F26',
    surfaceVariant:   '#49454F',
    error:            '#FFB4AB',
    onPrimary:        '#381E72',
    onBackground:     '#E6E1E5',
    onSurface:        '#E6E1E5',
  },
};

export const PRIORITY_COLORS = {
  LOW:    COLORS.priorityLow,
  MEDIUM: COLORS.priorityMedium,
  HIGH:   COLORS.priorityHigh,
};

export const PRIORITY_LABELS = {
  LOW:    'Low',
  MEDIUM: 'Medium',
  HIGH:   'High',
};

export const STATUS_LABELS = {
  PENDING:   'Pending',
  COMPLETED: 'Completed',
};
