export async function exportAsPNG(element) {
  try {
    const { toPng } = await import('html-to-image');
    const dataUrl = await toPng(element, {
      backgroundColor: '#f8fafc',
      pixelRatio: 2,
      filter: (node) => {
        // exclude controls and minimap from export
        if (node.classList?.contains('react-flow__controls')) return false;
        if (node.classList?.contains('react-flow__minimap')) return false;
        return true;
      },
    });
    download(dataUrl, 'mindmap.png');
  } catch (err) {
    console.error('PNG export error:', err);
    alert('PNG export failed. Make sure html-to-image is installed.');
  }
}

export function exportAsJSON(data, filename = 'mindmap') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  download(url, `${filename}.json`);
  URL.revokeObjectURL(url);
}

function download(href, filename) {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
