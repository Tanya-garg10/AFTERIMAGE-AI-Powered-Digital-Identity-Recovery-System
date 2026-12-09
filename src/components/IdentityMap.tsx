import { useCallback, useMemo, useState, type FormEvent } from 'react';
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  addEdge,
  type Connection,
  type Edge,
  type Node,
  type NodeProps,
  type OnEdgesChange,
  type OnNodesChange,
} from '@xyflow/react';
import {
  AlertCircle,
  Briefcase,
  Cloud,
  Info,
  Landmark,
  Layers,
  Link2,
  Mail,
  MessageSquare,
  Plus,
  RotateCcw,
  Share2,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { ACCOUNT_CATEGORIES } from '../data/recoveryRules.ts';
import type {
  AccountCategory,
  IdentityAccountNode,
  IdentityDependencyEdge,
} from '../types/recovery.ts';

interface IdentityMapProps {
  nodes: IdentityAccountNode[];
  edges: IdentityDependencyEdge[];
  isDemoMode: boolean;
  onChangeNodes: (nodes: IdentityAccountNode[]) => void;
  onChangeEdges: (edges: IdentityDependencyEdge[]) => void;
  onResetSampleGraph: () => void;
}

interface FlowNodeData extends Record<string, unknown> {
  label: string;
  category: AccountCategory;
  compromised: boolean;
  isComputedRoot: boolean;
  isHighlighted: boolean;
  isDimmed: boolean;
}

const CATEGORY_ICONS: Record<AccountCategory, typeof Mail> = {
  'Primary Email': Mail,
  Banking: Landmark,
  'Social Media': Share2,
  Messaging: MessageSquare,
  'Cloud Storage': Cloud,
  Shopping: ShoppingBag,
  'Work / Education': Briefcase,
  Other: Layers,
};

function getRecommendedManualActions(node: IdentityAccountNode, isRoot: boolean): string[] {
  const actions: string[] = [];
  if (node.compromised) {
    actions.push('Rotate password from a clean device and sign out all active sessions.');
  }
  if (isRoot || node.category === 'Primary Email') {
    actions.push(
      'Inspect mail forwarding rules, recovery email/phone, and third-party OAuth apps first.'
    );
  }
  if (node.category === 'Banking') {
    actions.push(
      'Check recent UPI/card alerts in your official banking app; freeze cards or dial 1930 if needed.'
    );
  }
  if (node.category === 'Messaging') {
    actions.push('Inspect Linked Devices and confirm two-step verification.');
  }
  if (node.category === 'Cloud Storage') {
    actions.push('Review shared links and authorized device logins.');
  }
  if (actions.length === 0) {
    actions.push('Verify unique passphrase and app-based MFA are enabled.');
  }
  return actions;
}

function IdentityNodeCard({ data, selected }: NodeProps<Node<FlowNodeData>>) {
  const Icon = CATEGORY_ICONS[data.category] ?? Layers;
  return (
    <div
      className={`min-w-[210px] max-w-[248px] rounded-xl border px-3.5 py-3 transition-all shadow-[0_2px_10px_rgba(23,25,29,0.04)] ${
        data.compromised
          ? 'border-[#E45D5D] bg-[#FFF5F5]'
          : selected
            ? 'border-[#315EF7] bg-[#EAF0FF]'
            : data.isHighlighted
              ? 'border-[#315EF7]/60 bg-[#FFFFFF]'
              : data.isComputedRoot
                ? 'border-[#315EF7]/50 bg-[#FFFFFF]'
                : 'border-[#E8EAE6] bg-[#FFFFFF]'
      } ${data.isDimmed ? 'opacity-45' : 'opacity-100'}`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-[#FFFFFF] !bg-[#777C84]"
      />
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="flex items-center gap-1.5 text-[#777C84] truncate">
          <Icon
            className={`h-3 w-3 shrink-0 ${
              data.compromised
                ? 'text-[#E45D5D]'
                : selected || data.isComputedRoot
                  ? 'text-[#315EF7]'
                  : 'text-[#777C84]'
            }`}
            aria-hidden="true"
          />
          <span className="truncate">{data.category}</span>
        </span>
        {data.isComputedRoot && (
          <span className="font-semibold text-[#315EF7] shrink-0">Root</span>
        )}
      </div>

      <div className="mt-1 text-sm font-semibold text-[#17191D] truncate">{data.label}</div>

      <div className="mt-1.5 text-[11px]">
        {data.compromised ? (
          <span className="font-semibold text-[#E45D5D]">Suspected compromise</span>
        ) : (
          <span className="text-[#777C84]">Manual entry</span>
        )}
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-[#FFFFFF] !bg-[#315EF7]"
      />
    </div>
  );
}

const nodeTypes = {
  identityNode: IdentityNodeCard,
};

export function IdentityMap({
  nodes,
  edges,
  isDemoMode,
  onChangeNodes,
  onChangeEdges,
  onResetSampleGraph,
}: IdentityMapProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(nodes[0]?.id ?? null);
  const [newLabel, setNewLabel] = useState('');
  const [newCategory, setNewCategory] = useState<AccountCategory>('Primary Email');
  const [newCompromised, setNewCompromised] = useState(false);
  const [newIsRoot, setNewIsRoot] = useState(false);

  const [edgeSource, setEdgeSource] = useState<string>(nodes[0]?.id ?? '');
  const [edgeTarget, setEdgeTarget] = useState<string>(nodes[1]?.id ?? '');
  const [edgeLabel, setEdgeLabel] = useState('Password reset');

  const computedRootIds = useMemo(() => {
    const incoming = new Map<string, number>();
    const outgoing = new Map<string, number>();
    edges.forEach((e) => {
      outgoing.set(e.source, (outgoing.get(e.source) ?? 0) + 1);
      incoming.set(e.target, (incoming.get(e.target) ?? 0) + 1);
    });
    const set = new Set<string>();
    nodes.forEach((n) => {
      if (n.isRoot || ((outgoing.get(n.id) ?? 0) > 0 && (incoming.get(n.id) ?? 0) === 0)) {
        set.add(n.id);
      }
    });
    return set;
  }, [nodes, edges]);

  const highlightedNeighborIds = useMemo(() => {
    if (!selectedNodeId) return new Set<string>();
    const set = new Set<string>([selectedNodeId]);
    edges.forEach((e) => {
      if (e.source === selectedNodeId) set.add(e.target);
      if (e.target === selectedNodeId) set.add(e.source);
    });
    return set;
  }, [selectedNodeId, edges]);

  const rfNodes: Node<FlowNodeData>[] = useMemo(
    () =>
      nodes.map((n) => {
        const isHighlighted = Boolean(selectedNodeId && highlightedNeighborIds.has(n.id));
        const isDimmed = Boolean(selectedNodeId && !highlightedNeighborIds.has(n.id));
        return {
          id: n.id,
          type: 'identityNode',
          position: n.position,
          selected: n.id === selectedNodeId,
          data: {
            label: n.label,
            category: n.category,
            compromised: n.compromised,
            isComputedRoot: computedRootIds.has(n.id),
            isHighlighted,
            isDimmed,
          },
        };
      }),
    [nodes, selectedNodeId, computedRootIds, highlightedNeighborIds]
  );

  const rfEdges: Edge[] = useMemo(
    () =>
      edges.map((e) => {
        const sourceNode = nodes.find((n) => n.id === e.source);
        const isRisk = Boolean(sourceNode?.compromised);
        const isConnectedToSelected =
          Boolean(selectedNodeId) &&
          (e.source === selectedNodeId || e.target === selectedNodeId);
        const strokeColor = isRisk
          ? '#E45D5D'
          : isConnectedToSelected
            ? '#315EF7'
            : '#C5C9C2';
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.label,
          animated: isConnectedToSelected || isRisk,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: strokeColor,
          },
          style: {
            stroke: strokeColor,
            strokeWidth: isConnectedToSelected ? 2 : 1.4,
            opacity: selectedNodeId && !isConnectedToSelected ? 0.35 : 1,
          },
          labelStyle: { fill: '#777C84', fontSize: 11, fontWeight: 500 },
          labelBgStyle: { fill: '#FFFFFF', fillOpacity: 0.95 },
          labelBgPadding: [6, 3] as [number, number],
          labelBgBorderRadius: 4,
        };
      }),
    [edges, nodes, selectedNodeId]
  );

  const handleNodesChange: OnNodesChange<Node<FlowNodeData>> = useCallback(
    (changes) => {
      const updatedRf = changes.applyTo(rfNodes);
      const next: IdentityAccountNode[] = updatedRf.map((rf) => {
        const orig = nodes.find((n) => n.id === rf.id);
        return {
          id: rf.id,
          label: orig?.label ?? rf.data.label,
          category: orig?.category ?? rf.data.category,
          compromised: orig?.compromised ?? rf.data.compromised,
          isRoot: orig?.isRoot,
          notes: orig?.notes,
          position: rf.position,
        };
      });
      onChangeNodes(next);
    },
    [rfNodes, nodes, onChangeNodes]
  );

  const handleEdgesChange: OnEdgesChange<Edge> = useCallback(
    (changes) => {
      const updatedRf = changes.applyTo(rfEdges);
      onChangeEdges(
        updatedRf.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          label: typeof e.label === 'string' ? e.label : undefined,
        }))
      );
    },
    [rfEdges, onChangeEdges]
  );

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target || connection.source === connection.target) {
        return;
      }
      if (
        edges.some((e) => e.source === connection.source && e.target === connection.target)
      ) {
        return;
      }
      const added = addEdge(
        {
          ...connection,
          id: `edge-${Date.now()}`,
          label: 'Depends on',
        },
        rfEdges
      );
      onChangeEdges(
        added.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          label: typeof e.label === 'string' ? e.label : undefined,
        }))
      );
    },
    [edges, rfEdges, onChangeEdges]
  );

  const handleAddAccount = (e: FormEvent) => {
    e.preventDefault();
    const label = newLabel.trim();
    if (!label) return;
    const id = `node-${Date.now()}`;
    const col = nodes.length % 3;
    const row = Math.floor(nodes.length / 3);
    const created: IdentityAccountNode = {
      id,
      label,
      category: newCategory,
      compromised: newCompromised,
      isRoot: newIsRoot,
      position: { x: 80 + col * 300, y: 55 + row * 140 },
    };
    const nextNodes = [...nodes, created];
    onChangeNodes(nextNodes);
    setSelectedNodeId(id);
    if (!edgeSource) setEdgeSource(id);
    if (!edgeTarget && nextNodes.length > 1) setEdgeTarget(id);
    setNewLabel('');
    setNewCompromised(false);
    setNewIsRoot(false);
  };

  const handleAddManualEdge = (e: FormEvent) => {
    e.preventDefault();
    if (!edgeSource || !edgeTarget || edgeSource === edgeTarget) return;
    if (edges.some((ed) => ed.source === edgeSource && ed.target === edgeTarget)) return;
    onChangeEdges([
      ...edges,
      {
        id: `edge-${Date.now()}`,
        source: edgeSource,
        target: edgeTarget,
        label: edgeLabel.trim() || 'Recovery link',
      },
    ]);
  };

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;

  const updateSelectedNode = (patch: Partial<IdentityAccountNode>) => {
    if (!selectedNode) return;
    onChangeNodes(nodes.map((n) => (n.id === selectedNode.id ? { ...n, ...patch } : n)));
  };

  const removeNode = (id: string) => {
    onChangeNodes(nodes.filter((n) => n.id !== id));
    onChangeEdges(edges.filter((e) => e.source !== id && e.target !== id));
    if (selectedNodeId === id) setSelectedNodeId(null);
  };

  const removeEdge = (id: string) => {
    onChangeEdges(edges.filter((e) => e.id !== id));
  };

  const incomingFor = (id: string) =>
    edges
      .filter((e) => e.target === id)
      .map((e) => nodes.find((n) => n.id === e.source))
      .filter(Boolean) as IdentityAccountNode[];

  const outgoingFor = (id: string) =>
    edges
      .filter((e) => e.source === id)
      .map((e) => nodes.find((n) => n.id === e.target))
      .filter(Boolean) as IdentityAccountNode[];

  const rootAccounts = nodes.filter((n) => computedRootIds.has(n.id));
  const atRiskRoots = rootAccounts.filter((n) => n.compromised);
  const impactedByRoots = useMemo(() => {
    const visited = new Set<string>();
    const queue = (atRiskRoots.length > 0 ? atRiskRoots : rootAccounts).map((r) => r.id);
    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const e of edges) {
        if (e.source === curr && !visited.has(e.target)) {
          visited.add(e.target);
          queue.push(e.target);
        }
      }
    }
    return Array.from(visited)
      .map((id) => nodes.find((n) => n.id === id))
      .filter(Boolean) as IdentityAccountNode[];
  }, [atRiskRoots, rootAccounts, edges, nodes]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[#E8EAE6] pb-5">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#777C84]">
            Identity Map
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#17191D]">
            Account dependency map
          </h1>
          <p className="text-sm text-[#777C84] max-w-2xl">
            Click any node to highlight incoming and outgoing connections and inspect recovery
            priorities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isDemoMode && (
            <span className="text-xs font-medium text-[#315EF7]">Synthetic sample graph</span>
          )}
          <button
            type="button"
            onClick={onResetSampleGraph}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] text-[#17191D] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#777C84]" aria-hidden="true" />
            <span>Reset sample graph</span>
          </button>
        </div>
      </section>

      {/* Mandatory Manual-Entry Notice */}
      <div
        role="note"
        className="rounded-xl border border-[#E8EAE6] bg-[#FFFFFF] px-4 py-3 flex items-start gap-2.5 text-xs text-[#777C84]"
      >
        <Info className="h-4 w-4 text-[#315EF7] shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          Connections are manually entered by the user. AFTERIMAGE does not access or
          automatically discover external accounts.
        </span>
      </div>

      {/* Main White Graph Canvas + Side Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-8 rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] overflow-hidden flex flex-col">
          <div className="px-5 py-3 border-b border-[#E8EAE6] flex flex-wrap items-center justify-between gap-2 text-xs text-[#777C84]">
            <span>Drag nodes to arrange · Drag handles to connect · Click canvas to clear focus</span>
            <span className="font-mono tabular-nums">
              {nodes.length} nodes · {edges.length} links
            </span>
          </div>

          <div className="h-[500px] lg:h-[580px] w-full afterimage-flow bg-[#FFFFFF] relative">
            {nodes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                <AlertCircle className="h-7 w-7 text-[#777C84]" aria-hidden="true" />
                <div className="max-w-sm space-y-1">
                  <h2 className="text-sm font-semibold text-[#17191D]">No accounts mapped yet</h2>
                  <p className="text-xs text-[#777C84]">
                    Add an account category on the right or load the sample graph to map your
                    dependencies.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onResetSampleGraph}
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white"
                >
                  Load sample graph
                </button>
              </div>
            ) : (
              <ReactFlow
                nodes={rfNodes}
                edges={rfEdges}
                nodeTypes={nodeTypes}
                onNodesChange={handleNodesChange}
                onEdgesChange={handleEdgesChange}
                onConnect={handleConnect}
                onNodeClick={(_event, node) => setSelectedNodeId(node.id)}
                onPaneClick={() => setSelectedNodeId(null)}
                fitView
                fitViewOptions={{ padding: 0.22 }}
              >
                <Background color="#E8EAE6" gap={24} size={1.2} />
                <Controls />
                <MiniMap
                  nodeColor={(node) => {
                    const data = node.data as FlowNodeData | undefined;
                    if (data?.compromised) return '#E45D5D';
                    if (data?.isComputedRoot) return '#315EF7';
                    return '#D4D7D0';
                  }}
                  maskColor="rgba(247, 248, 245, 0.72)"
                />
              </ReactFlow>
            )}
          </div>
        </section>

        {/* Right Side Inspector */}
        <aside className="xl:col-span-4 space-y-5">
          {/* Selected Node Details */}
          <section className="rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8EAE6] pb-3">
              <h2 className="font-display text-sm font-semibold text-[#17191D]">
                Selected node details
              </h2>
              {selectedNode && (
                <button
                  type="button"
                  onClick={() => removeNode(selectedNode.id)}
                  className="inline-flex items-center gap-1 text-xs text-[#E45D5D] hover:opacity-80"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              )}
            </div>

            {selectedNode ? (
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 gap-2.5">
                  <div>
                    <label
                      htmlFor="node-label-input"
                      className="block text-[11px] text-[#777C84] mb-1"
                    >
                      Account label
                    </label>
                    <input
                      id="node-label-input"
                      type="text"
                      value={selectedNode.label}
                      onChange={(e) => updateSelectedNode({ label: e.target.value })}
                      className="w-full rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-3 py-2 text-xs text-[#17191D] focus:border-[#315EF7] focus:bg-[#FFFFFF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="node-cat-select"
                      className="block text-[11px] text-[#777C84] mb-1"
                    >
                      Category
                    </label>
                    <select
                      id="node-cat-select"
                      value={selectedNode.category}
                      onChange={(e) =>
                        updateSelectedNode({ category: e.target.value as AccountCategory })
                      }
                      className="w-full rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-3 py-2 text-xs text-[#17191D] focus:border-[#315EF7] focus:bg-[#FFFFFF] focus:outline-none"
                    >
                      {ACCOUNT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2 text-xs text-[#17191D] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedNode.compromised}
                      onChange={(e) => updateSelectedNode({ compromised: e.target.checked })}
                      className="h-4 w-4 rounded border-[#E8EAE6] text-[#E45D5D]"
                    />
                    <span>Mark suspected compromise</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-[#17191D] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedNode.isRoot)}
                      onChange={(e) => updateSelectedNode({ isRoot: e.target.checked })}
                      className="h-4 w-4 rounded border-[#E8EAE6] text-[#315EF7]"
                    />
                    <span>Identify as root account</span>
                  </label>
                </div>

                <div className="rounded-xl bg-[#F7F8F5] border border-[#E8EAE6] p-3 space-y-1.5 text-xs">
                  <div>
                    <span className="text-[#777C84]">Status: </span>
                    <span
                      className={
                        selectedNode.compromised
                          ? 'font-semibold text-[#E45D5D]'
                          : 'font-semibold text-[#25866B]'
                      }
                    >
                      {selectedNode.compromised ? 'Suspected compromise' : 'Nominal'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#777C84]">Incoming: </span>
                    <span className="text-[#17191D]">
                      {incomingFor(selectedNode.id).map((n) => n.label).join(', ') || 'None'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#777C84]">Outgoing: </span>
                    <span className="text-[#17191D]">
                      {outgoingFor(selectedNode.id).map((n) => n.label).join(', ') || 'None'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#777C84]">
                    Why this node matters
                  </div>
                  <p className="text-xs text-[#777C84] leading-relaxed">
                    {computedRootIds.has(selectedNode.id)
                      ? 'Root trust anchor: password resets and alerts routed here affect downstream accounts.'
                      : 'Downstream node: inherits reset exposure if upstream accounts are compromised.'}
                  </p>
                  <ul className="space-y-1 text-xs text-[#17191D]">
                    {getRecommendedManualActions(
                      selectedNode,
                      computedRootIds.has(selectedNode.id)
                    ).map((act) => (
                      <li key={act} className="flex items-start gap-1.5">
                        <span className="text-[#315EF7]" aria-hidden="true">
                          ·
                        </span>
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#777C84]">
                Select any node on the map to inspect dependencies and manual recovery actions.
              </p>
            )}
          </section>

          {/* Identity Exposure Insights */}
          <section className="rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-5 space-y-2.5">
            <h2 className="font-display text-sm font-semibold text-[#17191D]">
              Identity Exposure Insights
            </h2>
            {rootAccounts.length === 0 ? (
              <p className="text-xs text-[#777C84]">
                Connect accounts or mark a root account to analyze potential downstream exposure.
              </p>
            ) : (
              <div className="space-y-2 text-xs text-[#777C84] leading-relaxed">
                <p>
                  {atRiskRoots.length > 0 ? (
                    <>
                      <span className="font-semibold text-[#E45D5D]">
                        Suspected root exposure ({atRiskRoots.map((r) => r.label).join(', ')})
                      </span>{' '}
                      places{' '}
                      <span className="font-semibold text-[#17191D]">
                        {impactedByRoots.length} downstream account(s)
                      </span>{' '}
                      at potential reset risk.
                    </>
                  ) : (
                    <>
                      If root account(s) ({rootAccounts.map((r) => r.label).join(', ')}) were
                      compromised,{' '}
                      <span className="font-semibold text-[#17191D]">
                        {impactedByRoots.length} connected account(s)
                      </span>{' '}
                      could be impacted.
                    </>
                  )}
                </p>
                {impactedByRoots.length > 0 && (
                  <p>
                    <span className="font-medium text-[#17191D]">Categories affected: </span>
                    {Array.from(new Set(impactedByRoots.map((n) => n.category))).join(' · ')}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Add Node & Edit Connections */}
          <section className="rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-5 space-y-4">
            <h2 className="font-display text-sm font-semibold text-[#17191D] border-b border-[#E8EAE6] pb-2.5">
              Add account or connection
            </h2>

            <form onSubmit={handleAddAccount} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <select
                  aria-label="New account category"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as AccountCategory)}
                  className="rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-2.5 py-2 text-xs text-[#17191D]"
                >
                  {ACCOUNT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Account label"
                  className="rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-2.5 py-2 text-xs text-[#17191D] placeholder:text-[#777C84]"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-[11px] text-[#777C84] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newCompromised}
                      onChange={(e) => setNewCompromised(e.target.checked)}
                    />
                    <span>At risk</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-[11px] text-[#777C84] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newIsRoot}
                      onChange={(e) => setNewIsRoot(e.target.checked)}
                    />
                    <span>Root</span>
                  </label>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#315EF7] hover:bg-[#264ee0] text-white whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add node</span>
                </button>
              </div>
            </form>

            {nodes.length >= 2 && (
              <form
                onSubmit={handleAddManualEdge}
                className="pt-3 border-t border-[#E8EAE6] space-y-2.5"
              >
                <div className="text-[11px] font-medium text-[#777C84]">
                  Edit connections (Source → Dependent)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Source account"
                    value={edgeSource}
                    onChange={(e) => setEdgeSource(e.target.value)}
                    className="rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-2.5 py-2 text-xs text-[#17191D]"
                  >
                    {nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Target account"
                    value={edgeTarget}
                    onChange={(e) => setEdgeTarget(e.target.value)}
                    className="rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-2.5 py-2 text-xs text-[#17191D]"
                  >
                    {nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={edgeLabel}
                    onChange={(e) => setEdgeLabel(e.target.value)}
                    placeholder="Relationship"
                    className="flex-1 rounded-lg border border-[#E8EAE6] bg-[#F7F8F5] px-2.5 py-1.5 text-xs text-[#17191D]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E8EAE6] bg-[#FFFFFF] hover:bg-[#F0F0EA] text-[#17191D] whitespace-nowrap"
                  >
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Connect</span>
                  </button>
                </div>
              </form>
            )}
          </section>
        </aside>
      </div>

      {/* Disconnect Connections List */}
      {edges.length > 0 && (
        <section className="rounded-2xl border border-[#E8EAE6] bg-[#FFFFFF] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#17191D]">
              Dependency connections ({edges.length})
            </h2>
            <span className="text-xs text-[#777C84]">Remove any link manually</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {edges.map((edge) => {
              const src = nodes.find((n) => n.id === edge.source);
              const tgt = nodes.find((n) => n.id === edge.target);
              if (!src || !tgt) return null;
              return (
                <div
                  key={edge.id}
                  className="rounded-xl border border-[#E8EAE6] bg-[#F7F8F5] px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#17191D] truncate">
                      {src.label} → {tgt.label}
                    </div>
                    <div className="text-[11px] text-[#777C84] truncate">
                      {edge.label || 'Dependency'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeEdge(edge.id)}
                    aria-label={`Disconnect ${src.label} from ${tgt.label}`}
                    className="p-1.5 text-[#777C84] hover:text-[#E45D5D] rounded-md shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
