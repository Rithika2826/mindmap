const NODE_WIDTH = 160;
const NODE_HEIGHT = 48;
const H_GAP = 90;
const V_GAP = 18;

function subtreeHeight(node) {
  if (!node.children || node.children.length === 0) return NODE_HEIGHT;
  const total = node.children.reduce((sum, c) => sum + subtreeHeight(c) + V_GAP, -V_GAP);
  return Math.max(NODE_HEIGHT, total);
}

function assignPositions(node, depth, x, centerY, nodes, edges, parentId, counter) {
  const id = `node-${counter.v++}`;

  nodes.push({
    id,
    type: 'editableNode',
    position: { x, y: centerY - NODE_HEIGHT / 2 },
    data: {
      label: node.title || 'Untitled',
      depth,
      isRoot: depth === 0,
      onLabelChange: null,
      onDelete: null,
    },
  });

  if (parentId) {
    const edgeColors = ['#6366f1','#8b5cf6','#0ea5e9','#10b981','#f59e0b','#f43f5e'];
    const color = edgeColors[Math.min(depth - 1, edgeColors.length - 1)];
    edges.push({
      id: `e-${parentId}-${id}`,
      source: parentId,
      target: id,
      type: 'smoothstep',
      style: { stroke: color, strokeWidth: 2, opacity: 0.5 },
    });
  }

  if (node.children?.length > 0) {
    const childX = x + NODE_WIDTH + H_GAP;
    const totalH = node.children.reduce((s, c) => s + subtreeHeight(c) + V_GAP, -V_GAP);
    let curY = centerY - totalH / 2;
    for (const child of node.children) {
      const ch = subtreeHeight(child);
      assignPositions(child, depth + 1, childX, curY + ch / 2, nodes, edges, id, counter);
      curY += ch + V_GAP;
    }
  }
}

export function buildFlowElements(mindMapData) {
  const nodes = [], edges = [], counter = { v: 0 };
  if (!mindMapData?.title) return { nodes, edges };
  assignPositions(mindMapData, 0, 0, 0, nodes, edges, null, counter);
  return { nodes, edges };
}
