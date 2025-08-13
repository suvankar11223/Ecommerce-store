import React, { useState, useRef, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, useGLTF, Environment, Text } from '@react-three/drei';
import * as THREE from 'three';
import { FiMaximize2, FiMinimize2, FiRotateCcw, FiShare2, FiDownload } from 'react-icons/fi';
import { FaVrCardboard, FaExpand, FaCompress } from 'react-icons/fa';
import html2canvas from 'html2canvas';

// 3D Model Component
function Model({ url, scale = 1, position = [0, 0, 0], rotation = [0, 0, 0] }) {
  const { scene } = useGLTF(url);
  const meshRef = useRef();
  
  // Auto-rotate the model
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
    }
  });
  
  useEffect(() => {
    if (scene) {
      scene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    }
  }, [scene]);
  
  return (
    <primitive
      ref={meshRef}
      object={scene}
      scale={scale}
      position={position}
      rotation={rotation}
    />
  );
}

// Fallback 3D Box for products without 3D models
function FallbackBox({ color = '#4F46E5', scale = 1 }) {
  const meshRef = useRef();
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime) * 0.3;
      meshRef.current.rotation.y += 0.01;
    }
  });
  
  return (
    <mesh ref={meshRef} scale={scale}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color={color} />
      <Text
        position={[0, 0, 1.1]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        AR Preview
      </Text>
    </mesh>
  );
}

// Main AR Viewer Component
const ARViewer = ({
  product,
  isOpen,
  onClose,
  className = ""
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRotating, setIsRotating] = useState(true);
  const [cameraPosition, setCameraPosition] = useState([0, 0, 5]);
  const canvasRef = useRef();
  const controlsRef = useRef();

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      canvasRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const resetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  const takeScreenshot = async () => {
    try {
      const canvas = await html2canvas(canvasRef.current);
      const link = document.createElement('a');
      link.download = `${product.name}_AR_view.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (error) {
      console.error('Failed to take screenshot:', error);
    }
  };

  const shareARView = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Check out ${product.name} in AR`,
          text: `View this amazing product in augmented reality!`,
          url: window.location.href
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(window.location.href);
      // Show toast notification
      alert('AR view link copied to clipboard!');
    }
  };

  const openInAR = () => {
    // This would integrate with AR.js or WebXR in a real implementation
    alert('AR view would open here with device camera overlay');
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 bg-black bg-opacity-75 flex items-center justify-center ${className}`}>
      <div className={`relative bg-white rounded-lg shadow-2xl ${isFullscreen ? 'w-full h-full' : 'w-11/12 h-5/6 max-w-4xl'}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h3 className="text-lg font-semibold">{product.name}</h3>
            <p className="text-sm text-gray-600">AR Preview</p>
          </div>
          
          {/* Controls */}
          <div className="flex items-center space-x-2">
            <button
              onClick={takeScreenshot}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Take Screenshot"
            >
              <FiDownload size={20} />
            </button>
            
            <button
              onClick={shareARView}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Share AR View"
            >
              <FiShare2 size={20} />
            </button>
            
            <button
              onClick={resetCamera}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Reset View"
            >
              <FiRotateCcw size={20} />
            </button>
            
            <button
              onClick={handleFullscreen}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <FiMinimize2 size={20} /> : <FiMaximize2 size={20} />}
            </button>
            
            <button
              onClick={onClose}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Close"
            >
              ✕
            </button>
          </div>
        </div>

        {/* 3D Canvas */}
        <div ref={canvasRef} className="flex-1 relative bg-gradient-to-b from-gray-50 to-gray-100">
          <Canvas
            camera={{ position: cameraPosition, fov: 50 }}
            shadows
            style={{ height: isFullscreen ? 'calc(100vh - 120px)' : '500px' }}
          >
            {/* Lighting */}
            <ambientLight intensity={0.4} />
            <directionalLight
              position={[10, 10, 5]}
              intensity={1}
              castShadow
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
            />
            <pointLight position={[-10, -10, -10]} intensity={0.3} />
            
            {/* Environment */}
            <Environment preset="studio" />
            
            {/* 3D Model or Fallback */}
            <Suspense fallback={<FallbackBox color="#4F46E5" />}>
              {product.arModelUrl ? (
                <Model
                  url={product.arModelUrl}
                  scale={product.arScale || 1}
                  position={[0, -1, 0]}
                />
              ) : (
                <FallbackBox color="#4F46E5" scale={1.5} />
              )}
            </Suspense>

            {/* Ground plane for shadows */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]} receiveShadow>
              <planeGeometry args={[20, 20]} />
              <shadowMaterial opacity={0.3} />
            </mesh>

            {/* Controls */}
            <OrbitControls
              ref={controlsRef}
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              autoRotate={isRotating}
              autoRotateSpeed={2}
              minDistance={2}
              maxDistance={10}
            />
          </Canvas>

          {/* Loading indicator */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span>Loading 3D model...</span>
              </div>
            </div>
          )}

          {/* AR Button */}
          <div className="absolute bottom-4 left-4">
            <button
              onClick={openInAR}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
            >
              <FaVrCardboard />
              <span>View in AR</span>
            </button>
          </div>

          {/* Controls Info */}
          <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white p-3 rounded-lg text-sm">
            <p>• Drag to rotate</p>
            <p>• Scroll to zoom</p>
            <p>• Right-click + drag to pan</p>
          </div>

          {/* Auto-rotate toggle */}
          <div className="absolute top-4 right-4">
            <label className="flex items-center space-x-2 bg-white bg-opacity-75 px-3 py-2 rounded-lg">
              <input
                type="checkbox"
                checked={isRotating}
                onChange={(e) => setIsRotating(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm">Auto-rotate</span>
            </label>
          </div>
        </div>

        {/* Footer with product info */}
        <div className="p-4 border-t bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">
                {product.arEnabled ? 'AR Ready' : 'Preview Mode'} • Price: ${product.price}
              </p>
              {product.dimensions && (
                <p className="text-xs text-gray-500">
                  Dimensions: {product.dimensions.length}×{product.dimensions.width}×{product.dimensions.height} {product.dimensions.unit}
                </p>
              )}
            </div>
            <div className="flex space-x-2">
              {product.arEnabled && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  AR Ready
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ARViewer;
