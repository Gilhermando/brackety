export enum UserRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  VIEWER = 'VIEWER'
}

export interface User {
  id: string;
  username: string;
}

export interface Node {
  id: string;
  type: 'rect' | 'text' | 'winner';
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  fill: string;
  stroke: string;
  color: string;
}

export interface Edge {
  id: string;
  source: string;
  target: string;
  color: string;
}

export interface BracketData {
  id: string;
  title: string;
  hash: string;
  nodes: Node[];
  edges: Edge[];
  ownerId: string;
  permissions: Record<string, UserRole>; // userId -> Role
  createdAt: number;
  updatedAt: number;
}

export interface SessionState {
  user: User | null;
}
