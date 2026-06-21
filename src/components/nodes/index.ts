import type { NodeTypes } from '@xyflow/react'
import { ShapeNode } from './ShapeNode'
import { TextNode } from './TextNode'
import { StickyNode } from './StickyNode'
import { ActorNode } from './ActorNode'
import { UseCaseNode } from './UseCaseNode'
import { BoundaryNode } from './BoundaryNode'
import { ClassNode } from './ClassNode'

export const nodeTypes: NodeTypes = {
  shape: ShapeNode,
  text: TextNode,
  sticky: StickyNode,
  actor: ActorNode,
  usecase: UseCaseNode,
  boundary: BoundaryNode,
  classNode: ClassNode,
}
