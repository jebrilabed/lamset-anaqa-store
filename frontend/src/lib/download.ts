export async function downloadAttachmentFile(url: string, filename: string): Promise<void> {
  try {
    if (url.startsWith("data:")) {
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    const res = await fetch(url);
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(objectUrl);
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

export async function downloadAllAttachments(
  items: { url: string; name?: string }[],
  prefix = "lamset-anaqa"
): Promise<void> {
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const extMatch = item.url.match(/\.(jpg|jpeg|png|webp|mp4|mov|webm)(\?|$)/i);
    const ext = extMatch ? extMatch[1] : "file";
    const filename = item.name || `${prefix}-attachment-${i + 1}.${ext}`;
    await downloadAttachmentFile(item.url, filename);
  }
}
