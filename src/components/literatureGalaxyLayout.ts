import { allPapers, categories, teamsList } from '../dataLoader';
import type { PaperRecord } from '../types';

export type GalaxyMode = 'teams' | 'fields';
export type Position = [number, number, number];
type Color = [number, number, number];

export interface GalaxyGroup {
  id: string;
  label: string;
  name: string;
  color: string;
  papers: PaperRecord[];
  independent: boolean;
}

const otherTeams = 'other_teams';
const teamLabels: Record<string, string> = {
  meta_cambridge: 'Meta / Cambridge',
  bari_poliba: 'Bari / PoliBa',
  manitoba_ubc_irani: 'Manitoba / UBC',
  vt_gabbard_swan: 'VA Tech / MSU',
  nus_cityu_zhao: 'NUS / CityU',
  incheon_park_hussain: 'INU / KWU',
  naist_kiyokawa: 'NAIST',
  other_teams: '其他独立团队',
};
const fieldColors = ['#649dff', '#69c6f5', '#ff925f', '#f6b16d', '#a2b5ff'];
const teamColors = ['#76a5ff', '#ff955f', '#72c2ff', '#f4b17a', '#96adfa', '#6bacff'];

function makeGroups(mode: GalaxyMode): GalaxyGroup[] {
  const groups = new Map<string, GalaxyGroup>();
  const catalogue = mode === 'fields'
    ? categories.map(({ id, name, shortName }) => ({ id, name, label: shortName || name }))
    : teamsList.map(({ id, name, shortName }) => ({
      id, name: id === otherTeams ? '其他独立团队' : name, label: teamLabels[id] || shortName,
    }));
  const palette = mode === 'fields' ? fieldColors : teamColors;

  for (const [index, group] of catalogue.entries()) {
    const independent = group.id === otherTeams;
    groups.set(group.id, {
      ...group, independent, color: independent ? '#9eafc9' : palette[index % palette.length], papers: [],
    });
  }
  for (const paper of allPapers) {
    const id = (mode === 'fields' ? paper.categoryId : paper.teamId) || 'unclassified';
    if (!groups.has(id)) {
      groups.set(id, { id, label: '未分类', name: '未分类', color: '#9eafc9', papers: [], independent: true });
    }
    groups.get(id)!.papers.push(paper);
  }
  return [...groups.values()].filter((group) => group.papers.length);
}

export const galaxyGroups = { fields: makeGroups('fields'), teams: makeGroups('teams') };

interface GalaxyPaperPoint {
  paper: PaperRecord;
  group: GalaxyGroup;
  position: Position;
  visible: boolean;
}

interface GalaxyClusterPoint {
  group: GalaxyGroup;
  position: Position;
}

export interface GalaxyParticles {
  positions: Float32Array;
  colors: Float32Array;
  strength: Float32Array;
  sizes: Float32Array;
}

export interface GalaxyLayout {
  papers: GalaxyPaperPoint[];
  clusters: GalaxyClusterPoint[];
  edges: [number, number][];
  dust: GalaxyParticles;
  stars: GalaxyParticles;
}

// Positions leave room for the names below each cloud and work down to a three-column phone layout.
const fieldCenters: Position[] = [
  [-0.50, 0.48, -0.08], [0.49, 0.51, -0.04], [0.04, 0.04, 0.20],
  [-0.51, -0.46, -0.02], [0.52, -0.47, -0.10],
];
const teamCenters: Position[] = [
  [-0.60, 0.70, 0.06], [0.04, 0.60, 0.02], [0.66, 0.70, -0.12],
  [-0.34, 0.31, -0.07], [0.49, 0.22, 0.06], [-0.66, -0.14, 0.06],
  [0.02, 0.02, -0.17], [0.67, -0.30, -0.10], [-0.55, -0.60, -0.04],
  [0.53, -0.69, 0], [-0.05, -0.47, -0.13],
];
const dustPerPaper = 168;
const skyCount = 4600;
const backgroundStars = 1500;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));

function randomGenerator(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function particles(count: number): GalaxyParticles {
  return {
    positions: new Float32Array(count * 3), colors: new Float32Array(count * 3),
    strength: new Float32Array(count), sizes: new Float32Array(count),
  };
}

function writePoint(layer: GalaxyParticles, index: number, position: Position, color: Color, strength: number, size: number) {
  layer.positions.set(position, index * 3);
  layer.colors.set(color, index * 3);
  layer.strength[index] = strength;
  layer.sizes[index] = size;
}

function rgb(hex: string): Color {
  const value = Number.parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

function buildDust(papers: GalaxyPaperPoint[], centered: boolean) {
  const layer = particles(skyCount + papers.length * dustPerPaper);
  const random = randomGenerator(52131);

  for (let i = 0; i < backgroundStars; i++) {
    const x = (random() - 0.5) * 2.5;
    const y = (random() - 0.5) * 2.5;
    const z = (random() - 0.5) * 1.5;
    const bright = Math.pow(random(), 9);
    writePoint(layer, i, [x, y, z], [0.39, 0.57, 0.83], 0.016 + bright * 0.18, 0.65 + bright * 1.75);
  }

  // A diffuse band behind the constellations gives the sky depth. It carries no catalog data.
  for (let i = backgroundStars; i < skyCount; i++) {
    const angle = random() * Math.PI * 2;
    const spread = (random() - 0.5) * (0.33 + random() * 0.45);
    const radius = 0.34 + random() * 0.68 + spread;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius * 0.57;
    const curl = Math.sin(angle * 2.3 + radius * 9) * 0.09;
    const z = (random() - 0.5) * 0.68 - 0.30;
    const lane: Position = [x * 0.87 - y * 0.48, y * 0.87 + x * 0.48 + curl, z];
    const ember = Math.sin(angle + radius * 1.21) < -0.32;
    const glow = Math.pow(random(), 6);
    const tint: Color = ember ? [0.90, 0.29, 0.093] : [0.19, 0.40, 0.80];
    const haze = i % 8 === 0;
    writePoint(layer, i, lane, tint, haze ? 0.008 + glow * 0.022 : 0.013 + glow * 0.14,
      haze ? 10 + glow * 26 : 0.65 + glow * 1.18);
  }

  for (const [index, point] of papers.entries()) {
    const [x, y, z] = point.position;
    const color = rgb(point.group.color);
    const density = point.visible ? 1 : 0.10;
    const diffuse = point.group.independent ? 0.56 : 1;
    const direction = index * goldenAngle + x * 2;
    const cosine = Math.cos(direction);
    const sine = Math.sin(direction);
    const spread = (centered ? 1.44 : 1) * (point.group.independent ? 0.77 : 1);

    for (let i = 0; i < dustPerPaper; i++) {
      const radius = Math.pow(random(), 1.35);
      const angle = random() * Math.PI * 2 + radius * 3;
      const strand = (random() - 0.5) * 0.056;
      const u = Math.cos(angle) * radius * 0.20;
      const v = Math.sin(angle) * radius * 0.068 + strand * radius;
      const position: Position = [x + (u * cosine - v * sine) * spread, y + (u * sine + v * cosine) * spread,
        z + (random() - 0.5) * (0.09 + radius * 0.31)];
      const spark = Math.pow(random(), 10);
      const mist = i % 12 === 0;
      const warm = !point.group.independent && i % 7 === 0;
      const tint: Color = warm ? [1, 0.26 + 0.21 * random(), 0.083] : color;
      const strength = density * diffuse * (mist ? 0.014 + spark * 0.02 : 0.032 + spark * 0.44);
      const size = mist ? 7 + radius * 26 : 0.72 + random() * 0.72 + spark * 2.05;
      writePoint(layer, skyCount + index * dustPerPaper + i, position, tint, strength, size);
    }
  }
  return layer;
}

function distanceSquared(a: Position, b: Position) {
  return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
}

// Short intra-group connections give the clouds structure without suggesting author or citation links.
function connectGroup(points: GalaxyPaperPoint[], indices: number[]) {
  const edges: GalaxyLayout['edges'] = [];
  const remaining = new Set(indices.slice(1));
  const connected = indices.slice(0, 1);
  while (remaining.size) {
    let closest = Infinity;
    let edge: [number, number] = [connected[0], connected[0]];
    for (const from of connected) {
      for (const to of remaining) {
        const distance = distanceSquared(points[from].position, points[to].position);
        if (distance < closest) {
          closest = distance;
          edge = [from, to];
        }
      }
    }
    edges.push(edge);
    remaining.delete(edge[1]);
    connected.push(edge[1]);
  }
  return edges;
}

export function createGalaxyLayout(mode: GalaxyMode, selected: string | null): GalaxyLayout {
  const groups = galaxyGroups[mode];
  const pointsByKey = new Map<string, GalaxyPaperPoint>();
  const clusters: GalaxyClusterPoint[] = [];
  const centers = mode === 'fields' ? fieldCenters : teamCenters;

  for (const [groupIndex, group] of groups.entries()) {
    const [cx, cy, cz] = centers[groupIndex] ?? [0.72 * Math.cos(groupIndex), 0.72 * Math.sin(groupIndex), 0];
    const expanded = group.id === selected;
    const scale = mode === 'fields' ? 0.225 : group.independent ? 0.18 : 0.138;
    clusters.push({ group, position: [cx, cy - (scale * 0.67 + 0.108), cz] });

    for (const [index, paper] of group.papers.entries()) {
      const angle = index * goldenAngle + groupIndex * 1.31;
      const radius = Math.sqrt((index + 0.6) / group.papers.length);
      const dx = Math.cos(angle) * radius;
      const dy = Math.sin(angle) * radius;
      const depth = Math.sin(angle * 1.27) * 0.16;
      const position: Position = expanded
        ? [dx * 0.78, dy * 0.70, depth * 1.8]
        : [cx + dx * scale, cy + dy * scale * 0.66, cz + depth];
      pointsByKey.set(paper.zoteroKey, { paper, group, position, visible: !selected || expanded });
    }
  }

  const papers = allPapers.map(({ zoteroKey }) => pointsByKey.get(zoteroKey)!);
  const indexByKey = new Map(papers.map(({ paper }, index) => [paper.zoteroKey, index]));
  const edges = groups.flatMap((group) => group.independent || (selected && group.id !== selected)
    ? []
    : connectGroup(papers, group.papers.map(({ zoteroKey }) => indexByKey.get(zoteroKey)!)));
  const stars = particles(papers.length);
  for (const [index, point] of papers.entries()) {
    const hot = point.paper.priority === 'P0';
    writePoint(stars, index, point.position, rgb(point.group.color), point.visible ? (point.group.independent ? 0.76 : 1) : 0,
      selected ? 14 : hot ? 14 : 11);
  }

  return { papers, clusters, edges, stars, dust: buildDust(papers, Boolean(selected)) };
}
