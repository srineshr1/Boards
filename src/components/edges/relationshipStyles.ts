import type { RelationshipKind } from '../../types'
import { EX } from '../../lib/roughTheme'

export type MarkerShape =
  | 'arrow'
  | 'triangle'
  | 'diamond-hollow'
  | 'diamond-filled'

export interface RelationshipStyle {
  dashed: boolean
  markerStart?: MarkerShape
  markerEnd?: MarkerShape
  stereotype?: string
  defaultColor: string
}

export const RELATIONSHIP_STYLES: Record<RelationshipKind, RelationshipStyle> = {
  association: { dashed: false, markerEnd: 'arrow', defaultColor: EX.stroke },
  dependency: { dashed: true, markerEnd: 'arrow', defaultColor: EX.stroke },
  include: {
    dashed: true,
    markerEnd: 'arrow',
    stereotype: '«include»',
    defaultColor: EX.stroke,
  },
  extend: {
    dashed: true,
    markerEnd: 'arrow',
    stereotype: '«extend»',
    defaultColor: EX.stroke,
  },
  generalization: { dashed: false, markerEnd: 'triangle', defaultColor: EX.stroke },
  aggregation: { dashed: false, markerStart: 'diamond-hollow', defaultColor: EX.stroke },
  composition: { dashed: false, markerStart: 'diamond-filled', defaultColor: EX.stroke },
}

export const RELATIONSHIP_LABELS: Record<RelationshipKind, string> = {
  association: 'Association',
  dependency: 'Dependency',
  include: 'Include',
  extend: 'Extend',
  generalization: 'Generalization',
  aggregation: 'Aggregation',
  composition: 'Composition',
}
