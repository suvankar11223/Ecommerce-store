const CACHE_NAME = 'mern-store-v1';
const CACHE_VERSION = '1.0.0';

// Assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/offline.html',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/static/js/main.js',
  '/static/css/main.css'
];

// API endpoints to cache
const API_CACHE_PATTERNS = [
  /^.*\/api\/products$/,
  /^.*\/api\/categories$/,
  /^.*\/api\/loyalty\/points$/,
  /^.*\/api\/social\/proof\/.*/
];

// Install event - cache essential files
self.addEventListener('install', (event) => {
  console.log('Service worker installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Caching static assets');
      return cache.addAll(STATIC_ASSETS.map(url => new Request(url, { mode: 'no-cors' })));
    }).catch((error) => {
      console.error('Cache installation failed:', error);
    })
  );
  
  // Skip waiting to activate immediately
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service worker activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  
  // Claim all clients immediately
  self.clients.claim();
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Only handle GET requests
  if (request.method !== 'GET') {
    return;
  }
  
  // Handle different request types with appropriate strategies
  if (request.destination === 'image') {
    // Images: Cache first, then network
    event.respondWith(cacheFirst(request));
  } else if (url.pathname.startsWith('/api/')) {
    // API requests: Network first, then cache
    event.respondWith(networkFirst(request));
  } else if (request.mode === 'navigate') {
    // Navigation: Network first with offline fallback
    event.respondWith(handleNavigation(request));
  } else {
    // Static assets: Cache first
    event.respondWith(cacheFirst(request));
  }
});

// Cache first strategy (good for images and static assets)
async function cacheFirst(request) {
  try {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    const networkResponse = await fetch(request);
    
    // Cache successful responses
    if (networkResponse.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.error('Cache first strategy failed:', error);
    throw error;
  }
}

// Network first strategy (good for API calls)
async function networkFirst(request) {
  try {
    const networkResponse = await fetch(request);
    
    // Cache successful API responses
    if (networkResponse.ok && shouldCacheAPI(request.url)) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('Network failed, trying cache:', error.message);
    
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    throw error;
  }
}

// Handle navigation requests with offline support
async function handleNavigation(request) {
  try {
    const networkResponse = await fetch(request);
    return networkResponse;
  } catch (error) {
    console.log('Navigation failed, serving offline page');
    
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Fallback to offline page
    return caches.match('/offline.html');
  }
}

// Check if API endpoint should be cached
function shouldCacheAPI(url) {
  return API_CACHE_PATTERNS.some(pattern => pattern.test(url));
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('Background sync:', event.tag);
  
  if (event.tag === 'cart-sync') {
    event.waitUntil(syncCart());
  } else if (event.tag === 'loyalty-sync') {
    event.waitUntil(syncLoyaltyData());
  }
});

// Sync cart data when coming back online
async function syncCart() {
  try {
    const cartData = await getStoredData('pendingCartItems');
    if (cartData && cartData.length > 0) {
      // Send cart items to server
      await fetch('/api/cart/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cartData })
      });
      
      // Clear pending items
      await clearStoredData('pendingCartItems');
      console.log('Cart synced successfully');
    }
  } catch (error) {
    console.error('Cart sync failed:', error);
  }
}

// Sync loyalty data
async function syncLoyaltyData() {
  try {
    // Sync any pending loyalty actions
    const pendingActions = await getStoredData('pendingLoyaltyActions');
    if (pendingActions && pendingActions.length > 0) {
      for (const action of pendingActions) {
        await fetch('/api/loyalty/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action)
        });
      }
      
      await clearStoredData('pendingLoyaltyActions');
      console.log('Loyalty data synced successfully');
    }
  } catch (error) {
    console.error('Loyalty sync failed:', error);
  }
}

// Push notifications
self.addEventListener('push', (event) => {
  if (!event.data) return;
  
  const data = event.data.json();
  const options = {
    body: data.body,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    image: data.image,
    tag: data.tag || 'general',
    requireInteraction: data.requireInteraction || false,
    actions: data.actions || [
      {
        action: 'view',
        title: 'View',
        icon: '/icons/view-icon.png'
      },
      {
        action: 'close',
        title: 'Dismiss',
        icon: '/icons/close-icon.png'
      }
    ],
    data: data.data || {}
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title || 'MERN Store', options)
  );
});

// Notification click handling
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  const action = event.action;
  const data = event.notification.data;
  
  if (action === 'close') {
    return;
  }
  
  // Default action or 'view' action
  let url = data.url || '/';
  
  if (data.type === 'order_update') {
    url = `/orders/${data.orderId}`;
  } else if (data.type === 'loyalty_reward') {
    url = '/loyalty';
  } else if (data.type === 'price_drop') {
    url = `/products/${data.productId}`;
  }
  
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      // Check if there's already a window open
      for (const client of clientList) {
        if (client.url === url && 'focus' in client) {
          return client.focus();
        }
      }
      
      // Open new window
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});

// Utility functions for IndexedDB operations
function getStoredData(key) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('MERNStoreDB', 1);
    
    request.onerror = () => reject(request.error);
    
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(['cache'], 'readonly');
      const store = transaction.objectStore('cache');
      const getRequest = store.get(key);
      
      getRequest.onsuccess = () => resolve(getRequest.result?.data);
      getRequest.onerror = () => reject(getRequest.error);
    };
    
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('cache')) {
        db.createObjectStore('cache', { keyPath: 'key' });
      }
    };
  });
}

function clearStoredData(key) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('MERNStoreDB', 1);
    
    request.onerror = () => reject(request.error);
    
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(['cache'], 'readwrite');
      const store = transaction.objectStore('cache');
      const deleteRequest = store.delete(key);
      
      deleteRequest.onsuccess = () => resolve();
      deleteRequest.onerror = () => reject(deleteRequest.error);
    };
  });
}

// Message handling from main thread
self.addEventListener('message', (event) => {
  const { type, data } = event.data;
  
  switch (type) {
    case 'SKIP_WAITING':
      self.skipWaiting();
      break;
    case 'CACHE_NEW_ROUTE':
      cacheRoute(data.url);
      break;
    case 'PREFETCH_ROUTES':
      prefetchRoutes(data.routes);
      break;
    default:
      console.log('Unknown message type:', type);
  }
});

// Cache a specific route
async function cacheRoute(url) {
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.add(url);
    console.log('Route cached:', url);
  } catch (error) {
    console.error('Failed to cache route:', error);
  }
}

// Prefetch multiple routes
async function prefetchRoutes(routes) {
  const cache = await caches.open(CACHE_NAME);
  
  for (const route of routes) {
    try {
      const response = await fetch(route, { mode: 'no-cors' });
      if (response.ok) {
        await cache.put(route, response);
      }
    } catch (error) {
      console.error('Failed to prefetch route:', route, error);
    }
  }
}

console.log('Service worker loaded');
