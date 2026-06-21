import type { RelationshipKind } from '../../types'

export type MarkerShape =
  | 'arrow' // open V arrowhead
  | 'triangle' // hollow triangle (generalization/inheritance)
  | 'diamond-hollow' // aggregation
  | 'diamond-filled' // composition

export interface RelationshipStyle {
  dashed: boolean
  markerStart?: MarkerShape
  markerEnd?: MarkerShape
  stereotype?: string
  /** Default line color when the edge has no explicit color. */
  defaultColor: string
}

/**
 * UML relationship rendering rules. Centralised so both freeform connectors
 * and UML diagram edges share consistent notation.
 */
export const RELATIONSHIP_STYLES: Record<RelationshipKind, RelationshipStyle> = {
  association: { dashed: false, markerEnd: 'arrow', defaultColor: '#9a9aab' },
  dependency: { dashed: true, markerEnd: 'arrow', defaultColor: '#9a9aab' },
  include: {
    dashed: true,
    markerEnd: 'arrow',
    stereotype: '«include»',
    defaultColor: '#3b82f6',
  },
  extend: {
    dashed: true,
    markerEnd: 'arrow',
    stereotype: '«extend»',
    defaultColor: '#f97316',
  },
  generalization: { dashed: false, markerEnd: 'triangle', defaultColor: '#a855f7' },
  aggregation: { dashed: false, markerStart: 'diamond-hollow', defaultColor: '#22c55e' },
  composition: { dashed: false, markerStart: 'diamond-filled', defaultColor: '#ec4899' },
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
