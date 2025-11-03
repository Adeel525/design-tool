export interface Operation {
  id: string
  type: "insert" | "delete" | "retain" | "update"
  position?: number
  length?: number
  content?: any
  elementId?: string
  property?: string
  value?: any
  userId: string
  timestamp: number
}

export class OperationalTransform {
  private operations: Operation[] = []
  private appliedOperations = new Set<string>()

  // Transform operation against another operation
  static transform(op1: Operation, op2: Operation): Operation[] {
    // Simple conflict resolution - last write wins for now
    // In production, you'd implement proper OT algorithms
    if (op1.elementId === op2.elementId && op1.property === op2.property) {
      return op1.timestamp > op2.timestamp ? [op1] : [op2]
    }
    return [op1, op2]
  }

  // Apply operation to the document state
  applyOperation(operation: Operation, elements: Map<string, any>): boolean {
    if (this.appliedOperations.has(operation.id)) {
      return false // Already applied
    }

    switch (operation.type) {
      case "update":
        if (operation.elementId && elements.has(operation.elementId)) {
          const element = elements.get(operation.elementId)
          if (operation.property && operation.value !== undefined) {
            element[operation.property] = operation.value
            elements.set(operation.elementId, element)
          }
        }
        break

      case "insert":
        if (operation.elementId && operation.content) {
          elements.set(operation.elementId, operation.content)
        }
        break

      case "delete":
        if (operation.elementId) {
          elements.delete(operation.elementId)
        }
        break
    }

    this.appliedOperations.add(operation.id)
    this.operations.push(operation)
    return true
  }

  // Get operations since a timestamp
  getOperationsSince(timestamp: number): Operation[] {
    return this.operations.filter((op) => op.timestamp > timestamp)
  }

  // Create operation for element update
  static createUpdateOperation(elementId: string, property: string, value: any, userId: string): Operation {
    return {
      id: `op-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: "update",
      elementId,
      property,
      value,
      userId,
      timestamp: Date.now(),
    }
  }
}
