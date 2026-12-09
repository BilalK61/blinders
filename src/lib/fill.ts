/** fill("Meer over {title}", { title: "glas" }) → "Meer over glas". Unknown names become "". */
export const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? "");
