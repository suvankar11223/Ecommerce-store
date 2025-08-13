// Error handler utility to suppress non-critical console errors
// and improve development experience

// Suppress known warnings that are not critical
const originalWarn = console.warn;
const originalError = console.error;

// Filter out known non-critical warnings
const warningsToSuppress = [
  'Received `true` for a non-boolean attribute',
  'Slow network is detected',
  '[Intervention] Slow network is detected',
  'willReadFrequently'
];

// Filter out known non-critical errors (be careful with this)
const errorsToSuppress = [
  'Failed to load resource: net::ERR_BLOCKED_BY_CLIENT',
  'Failed to load resource: the server responded with a status of 400 (Bad Request)'
];

// Override console.warn
console.warn = (...args) => {
  const message = args.join(' ');
  const shouldSuppress = warningsToSuppress.some(warning => 
    message.includes(warning)
  );
  
  if (!shouldSuppress) {
    originalWarn.apply(console, args);
  }
};

// Override console.error (be very selective about what to suppress)
console.error = (...args) => {
  const message = args.join(' ');
  const shouldSuppress = errorsToSuppress.some(error => 
    message.includes(error) && process.env.NODE_ENV === 'development'
  );
  
  if (!shouldSuppress) {
    originalError.apply(console, args);
  }
};

// Add performance optimization for canvas operations
if (typeof window !== 'undefined') {
  // Override canvas getContext to add willReadFrequently when needed
  const originalGetContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function(contextType, contextAttributes) {
    if (contextType === '2d' && !contextAttributes?.willReadFrequently) {
      // Add willReadFrequently for 2D contexts that might use getImageData
      contextAttributes = {
        ...contextAttributes,
        willReadFrequently: true
      };
    }
    return originalGetContext.call(this, contextType, contextAttributes);
  };
}

export default {};
