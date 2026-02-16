// Socket middleware placeholder for potential future use
// Currently socket handling is done via context + hooks pattern

const socketMiddleware = (store) => (next) => (action) => {
  return next(action);
};

export default socketMiddleware;