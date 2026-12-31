import { describe, expect, it } from 'vitest';
import {
  borderRadius,
  darkTheme,
  fontFamily,
  fontSize,
  fontWeight,
  lightTheme,
  lineHeight,
  shadow,
  spacing,
  transition,
  typographyRole,
  zIndex,
} from './tokens';

describe('design-system tokens', () => {
  it('exports complete borderRadius scale and binds it to themes', () => {
    expect(borderRadius).toMatchObject({
      none: '0px',
      xs: '4px',
      sm: '6px',
      md: '10px',
      lg: '14px',
      xl: '18px',
      '2xl': '24px',
      full: '9999px',
    });
    expect(lightTheme.borderRadius).toBe(borderRadius);
    expect(darkTheme.borderRadius).toBe(borderRadius);
  });

  it('exports light and dark shadow scales including modal elevation', () => {
    expect(shadow.light.none).toBe('none');
    expect(shadow.light.modal).toContain('rgba(');
    expect(shadow.dark.modal).toContain('rgba(');
    expect(lightTheme.shadow).toBe(shadow.light);
    expect(darkTheme.shadow).toBe(shadow.dark);
  });

  it('exports typography tokens (fontFamily, fontWeight, lineHeight, fontSize)', () => {
    expect(fontFamily.sans).toContain('Spoqa Han Sans Neo');
    expect(fontFamily.mono).toContain('monospace');
    expect(fontFamily.dohyun).toContain('Dohyun');

    expect(fontWeight).toMatchObject({
      thin: 100,
      light: 300,
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extrabold: 800,
    });
    expect(typographyRole.cardTitle.fontWeight).toBe(fontWeight.semibold);
    expect(typographyRole.display.fontWeight).toBe(fontWeight.bold);

    expect(lineHeight.tight).toBe(1.25);
    expect(lineHeight.snug).toBe(1.4);
    expect(lineHeight.normal).toBe(1.6);
    expect(lineHeight.relaxed).toBe(1.7);
    expect(lineHeight.loose).toBe(1.8);

    expect(fontSize.micro).toBe('0.625rem');
    expect(fontSize.base).toBe('1rem');
    expect(lightTheme.typography.fontWeight).toBe(fontWeight);
    expect(lightTheme.typography.lineHeight).toBe(lineHeight);
  });

  it('exports spacing, transition, and zIndex tokens and binds them to themes', () => {
    expect(spacing[0]).toBe('0');
    expect(spacing[1.5]).toBe('0.375rem');
    expect(spacing[4]).toBe('1rem');
    expect(lightTheme.spacing).toBe(spacing);
    expect(lightTheme.transition).toBe(transition);
    expect(lightTheme.zIndex).toBe(zIndex);
  });

  it('keeps white text readable on orange fills (WCAG AA)', () => {
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    for (const { colors } of [lightTheme, darkTheme])
      for (const fill of [colors.action.primaryFill, colors.action.primaryFillHover])
        expect(1.05 / (luminance(fill) + 0.05)).toBeGreaterThanOrEqual(4.5);
  });
});
