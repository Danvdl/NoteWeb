export function transformOperation(operations, newOperation, clientVersion, serverVersion) {
    if (clientVersion === serverVersion) {
      // Versions match, apply directly
      return newOperation;
    }
  
    // Transform the new operation based on the operations applied since client's version
    const opsToTransform = operations.slice(clientVersion);
    let transformedOperation = newOperation;
  
    for (let op of opsToTransform) {
      transformedOperation = applyTransformation(op, transformedOperation);
    }
  
    return transformedOperation;
  }
  
  function applyTransformation(existingOp, newOp) {
    // We will handle both insert and delete operations based on operation types
  
    // Example structure of operations:
    // { type: 'insert', position: 5, value: 'hello' }
    // { type: 'delete', position: 3, length: 2 }
  
    if (existingOp.type === 'insert' && newOp.type === 'insert') {
      if (existingOp.position <= newOp.position) {
        // Adjust the new operation position based on the length of the existing operation
        newOp.position += existingOp.value.length;
      }
    } else if (existingOp.type === 'delete' && newOp.type === 'insert') {
      if (existingOp.position < newOp.position) {
        // Adjust the position of the new insertion based on the deletion
        newOp.position -= Math.min(newOp.position - existingOp.position, existingOp.length);
      }
    } else if (existingOp.type === 'insert' && newOp.type === 'delete') {
      if (existingOp.position <= newOp.position) {
        // Adjust the position of the deletion if the existing insert was before the deletion
        newOp.position += existingOp.value.length;
      }
    } else if (existingOp.type === 'delete' && newOp.type === 'delete') {
      if (existingOp.position < newOp.position) {
        // Adjust deletion if earlier content has already been deleted
        newOp.position -= Math.min(newOp.position - existingOp.position, existingOp.length);
      }
    }
  
    return newOp;
  }
  