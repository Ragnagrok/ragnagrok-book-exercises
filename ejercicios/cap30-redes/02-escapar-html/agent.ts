// What an agent answered when we asked it for escapeHtml. It has a deliberate mistake: the
// exercise is to find it (see enunciado.md, "Revisar al agente").

/**
 * Escapes the characters that make HTML: & first (so the entities written after it aren't
 * escaped twice), then < and >. With that no text can open or close a tag.
 * Tested with "<script>alert(1)</script>" and with "Tom & Jerry".
 */
export function escapeHtml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
