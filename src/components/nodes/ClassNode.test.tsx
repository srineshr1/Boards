import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ReactFlowProvider } from '@xyflow/react'
import { ClassNode } from './ClassNode'
import { useDiagramStore } from '../../store/diagramStore'
import { createNode } from '../../nodeFactory'
import type { ClassNodeData } from '../../types'

function renderClassNode() {
  const node = createNode('classNode', { x: 0, y: 0 })!
  useDiagramStore.getState().clear()
  useDiagramStore.getState().addNode(node)
  render(
    <ReactFlowProvider>
      <ClassNode
        id={node.id}
        type="classNode"
        data={node.data}
        selected={false}
        dragging={false}
        zIndex={0}
        isConnectable
        positionAbsoluteX={0}
        positionAbsoluteY={0}
        deletable
        selectable
        draggable
      />
    </ReactFlowProvider>,
  )
  return node.id
}

function classData(id: string): ClassNodeData {
  return useDiagramStore.getState().nodes.find((n) => n.id === id)!
    .data as ClassNodeData
}

describe('ClassNode', () => {
  beforeEach(() => useDiagramStore.getState().clear())

  it('renders the class name and compartments', () => {
    renderClassNode()
    expect(screen.getByText('ClassName')).toBeInTheDocument()
    expect(screen.getByText('+ add attribute')).toBeInTheDocument()
    expect(screen.getByText('+ add method')).toBeInTheDocument()
  })

  it('adds an attribute when the add button is clicked', async () => {
    const user = userEvent.setup()
    const id = renderClassNode()
    const before = classData(id).attributes.length

    await user.click(screen.getByText('+ add attribute'))
    expect(classData(id).attributes.length).toBe(before + 1)
  })

  it('cycles member visibility', async () => {
    const user = userEvent.setup()
    const id = renderClassNode()
    // first attribute visibility starts at '+'
    expect(classData(id).attributes[0].visibility).toBe('+')

    const visButtons = screen.getAllByTitle('Cycle visibility')
    await user.click(visButtons[0])
    expect(classData(id).attributes[0].visibility).toBe('-')
  })

  it('removes a member', async () => {
    const user = userEvent.setup()
    const id = renderClassNode()
    const before = classData(id).methods.length
    // methods compartment is after attributes; grab remove buttons
    const removeButtons = screen.getAllByTitle('Remove')
    await user.click(removeButtons[removeButtons.length - 1])
    expect(classData(id).methods.length).toBe(before - 1)
  })

  it('keeps within() helper usable for scoping', () => {
    renderClassNode()
    const name = screen.getByText('ClassName')
    expect(within(name.parentElement as HTMLElement).getByText('ClassName')).toBeTruthy()
  })
})
