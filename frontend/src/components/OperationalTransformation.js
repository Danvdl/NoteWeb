// utils/OperationalTransformation.js

export function transformOperation(operations, newOperation, clientVersion, serverVersion) {
    if (clientVersion === serverVersion) {
      return newOperation;
    }
  
    // Transform the new operation based on the operations applied since the client's version
    const opsToTransform = operations.slice(clientVersion);
    let transformedOperation = newOperation;
  
    for (let op of opsToTransform) {
      transformedOperation = applyTransformation(op, transformedOperation);
    }
  
    return transformedOperation;
  }
  
  function applyTransformation(existingOp, newOp) {
    // Handle insert and delete operations based on the types of operations
    if (existingOp.type === 'insert' && newOp.type === 'insert') {
      if (existingOp.position <= newOp.position) {
        newOp.position += existingOp.value.length;
      }
    } else if (existingOp.type === 'delete' && newOp.type === 'insert') {
      if (existingOp.position < newOp.position) {
        newOp.position -= Math.min(newOp.position - existingOp.position, existingOp.length);
      }
    } else if (existingOp.type === 'insert' && newOp.type === 'delete') {
      if (existingOp.position <= newOp.position) {
        newOp.position += existingOp.value.length;
      }
    } else if (existingOp.type === 'delete' && newOp.type === 'delete') {
      if (existingOp.position < newOp.position) {
        newOp.position -= Math.min(newOp.position - existingOp.position, existingOp.length);
      }
    }
  
    return newOp;
  }
  