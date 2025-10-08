// Eine einfache Hilfsfunktion, inspiriert von `clsx` und `tailwind-merge`,
// um das bedingte Zusammenfügen von Klassen-Strings zu erleichtern.
export function cn(...inputs: (string | undefined | null | false)[]): string {
  return inputs.filter(Boolean).join(' ');
}
