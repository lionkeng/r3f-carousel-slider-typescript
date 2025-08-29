import { NodeMaterial } from "three/webgpu";

// Simplified material pool for WebGPU-only NodeMaterial
class MaterialPool {
  private pool: Map<string, NodeMaterial> = new Map();
  private static instance: MaterialPool;

  static getInstance(): MaterialPool {
    if (!MaterialPool.instance) {
      MaterialPool.instance = new MaterialPool();
    }
    return MaterialPool.instance;
  }

  getMaterial(key: string): NodeMaterial | null {
    return this.pool.get(key) || null;
  }

  setMaterial(key: string, material: NodeMaterial): void {
    this.pool.set(key, material);
  }

  clear(): void {
    // Dispose of all materials to prevent memory leaks
    this.pool.forEach((material) => {
      material.dispose();
    });
    this.pool.clear();
  }

  // Generate a unique key for material caching
  generateKey(
    textureId: string,
    cornerRadius: number,
    bendAmount: number,
    imageWidth: number
  ): string {
    return `webgpu-${textureId}-${cornerRadius}-${bendAmount}-${imageWidth}`;
  }
}


export default MaterialPool;