import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Node, Edge } from '../../types';

interface CanvasProps {
  nodes: Node[];
  edges: Edge[];
  selectedId: string | null;
  readOnly: boolean;
  onSelect: (id: string | null) => void;
  onNodesChange: (nodes: Node[]) => void;
  onConnect: (sourceId: string, targetId: string) => void;
  onDelete: (id: string) => void;
  onUpdateNode: (node: Node) => void;
}

export const Canvas: React.FC<CanvasProps> = ({
  nodes,
  edges,
  selectedId,
  readOnly,
  onSelect,
  onNodesChange,
  onConnect,
  onDelete,
  onUpdateNode
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragState, setDragState] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const [connectStart, setConnectStart] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Handle Dragging
  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    if (readOnly) return;
    e.stopPropagation();
    
    // Shift click to start connection
    if (e.shiftKey) {
        setConnectStart(id);
    } else {
        const node = nodes.find(n => n.id === id);
        if (node) {
            const svgRect = svgRef.current!.getBoundingClientRect();
            const mouseX = e.clientX - svgRect.left;
            const mouseY = e.clientY - svgRect.top;
            setDragState({
                id,
                offsetX: mouseX - node.x,
                offsetY: mouseY - node.y
            });
            onSelect(id);
        }
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (readOnly) return;
    const svgRect = svgRef.current!.getBoundingClientRect();
    const mouseX = e.clientX - svgRect.left;
    const mouseY = e.clientY - svgRect.top;
    setMousePos({ x: mouseX, y: mouseY });

    if (dragState) {
        const updatedNodes = nodes.map(n => {
            if (n.id === dragState.id) {
                return { ...n, x: mouseX - dragState.offsetX, y: mouseY - dragState.offsetY };
            }
            return n;
        });
        onNodesChange(updatedNodes);
    }
  };

  const handleMouseUp = (e: React.MouseEvent, targetId?: string) => {
    if (readOnly) return;
    
    if (connectStart && targetId && connectStart !== targetId) {
        onConnect(connectStart, targetId);
    }
    
    setDragState(null);
    setConnectStart(null);
  };

  const handleBgClick = () => {
    onSelect(null);
  };
  
  // Render helpers
  const getNodeCenter = (id: string) => {
      const n = nodes.find(x => x.id === id);
      if (!n) return { x: 0, y: 0 };
      return { x: n.x + n.width / 2, y: n.y + n.height / 2 };
  };

  return (
    <svg
      ref={svgRef}
      className="w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed"
      onMouseMove={handleMouseMove}
      onMouseUp={(e) => handleMouseUp(e)}
      onMouseDown={handleBgClick}
    >
      <defs>
        <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon points="0 0, 10 3.5, 0 7" fill="#666" />
        </marker>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
           <feGaussianBlur stdDeviation="2" result="blur" />
           <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Edges */}
      {edges.map(edge => {
        const source = getNodeCenter(edge.source);
        const target = getNodeCenter(edge.target);
        return (
            <line
                key={edge.id}
                x1={source.x}
                y1={source.y}
                x2={target.x}
                y2={target.y}
                stroke={edge.color}
                strokeWidth="2"
                markerEnd="url(#arrowhead)"
                opacity="0.6"
            />
        );
      })}

      {/* Connection Line (Preview) */}
      {connectStart && (
          <line
            x1={getNodeCenter(connectStart).x}
            y1={getNodeCenter(connectStart).y}
            x2={mousePos.x}
            y2={mousePos.y}
            stroke="#ef4444"
            strokeWidth="2"
            strokeDasharray="5,5"
          />
      )}

      {/* Nodes */}
      {nodes.map(node => (
        <g
          key={node.id}
          transform={`translate(${node.x}, ${node.y})`}
          onMouseDown={(e) => handleMouseDown(e, node.id)}
          onMouseUp={(e) => {
              e.stopPropagation();
              handleMouseUp(e, node.id);
          }}
          className={`cursor-pointer ${readOnly ? 'cursor-default' : 'hover:opacity-90'}`}
        >
          {node.type === 'rect' || node.type === 'winner' ? (
              <>
                <rect
                    width={node.width}
                    height={node.height}
                    fill={node.fill}
                    stroke={selectedId === node.id ? '#ffffff' : node.stroke}
                    strokeWidth={selectedId === node.id ? 2 : 1}
                    rx="4"
                    className="transition-all duration-200"
                    filter={selectedId === node.id ? 'url(#glow)' : ''}
                />
                <text
                    x={node.width / 2}
                    y={node.height / 2}
                    dy=".3em"
                    textAnchor="middle"
                    fill={node.color}
                    fontSize="12"
                    fontWeight="500"
                    pointerEvents="none"
                    style={{ userSelect: 'none' }}
                >
                    {node.label}
                </text>
              </>
          ) : (
              // Text only node
             <text
                dy=".9em"
                fill={node.color}
                fontSize="16"
                fontWeight="bold"
                className="select-none"
                style={{ 
                    textShadow: selectedId === node.id ? '0 0 5px rgba(255,255,255,0.5)' : 'none',
                    fontFamily: 'monospace'
                }}
            >
                {node.label}
            </text>
          )}
        </g>
      ))}
      
      {!readOnly && (
          <text x="20" y="30" fill="#333" fontSize="12" fontFamily="monospace">
              Shift+Drag between nodes to connect
          </text>
      )}
    </svg>
  );
};
