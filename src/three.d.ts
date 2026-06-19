declare module 'three' {
  export class Color {
    constructor(value?: string | number);
  }

  export class Euler {
    x: number;
    y: number;
    z: number;
  }

  export class Vector3 {
    x: number;
    y: number;
    z: number;
    set(x: number, y: number, z: number): this;
  }

  export class Object3D {
    name: string;
    position: Vector3;
    rotation: Euler;
    add(...object: Object3D[]): this;
    traverse(callback: (child: Object3D) => void): void;
  }

  export class Group extends Object3D {}

  export class BufferGeometry {
    dispose(): void;
  }

  export class Material {
    dispose(): void;
  }

  export class BoxGeometry extends BufferGeometry {
    constructor(
      width?: number,
      height?: number,
      depth?: number,
      widthSegments?: number,
      heightSegments?: number,
      depthSegments?: number
    );
  }

  export class EdgesGeometry extends BufferGeometry {
    constructor(geometry?: BufferGeometry);
  }

  export class TorusGeometry extends BufferGeometry {
    constructor(radius?: number, tube?: number, radialSegments?: number, tubularSegments?: number);
  }

  export class MeshPhysicalMaterial extends Material {
    constructor(parameters?: Record<string, unknown>);
  }

  export class MeshBasicMaterial extends Material {
    constructor(parameters?: Record<string, unknown>);
  }

  export class LineBasicMaterial extends Material {
    constructor(parameters?: Record<string, unknown>);
  }

  export class Mesh<
    TGeometry extends BufferGeometry = BufferGeometry,
    TMaterial extends Material | Material[] = Material | Material[]
  > extends Object3D {
    constructor(geometry?: TGeometry, material?: TMaterial);
    geometry: TGeometry;
    material: TMaterial;
  }

  export class LineSegments<
    TGeometry extends BufferGeometry = BufferGeometry,
    TMaterial extends Material | Material[] = Material | Material[]
  > extends Object3D {
    constructor(geometry?: TGeometry, material?: TMaterial);
    geometry: TGeometry;
    material: TMaterial;
  }

  export class Fog {
    constructor(color: Color, near?: number, far?: number);
  }

  export class Scene extends Object3D {
    background: Color | null;
    fog: Fog | null;
  }

  export class PerspectiveCamera extends Object3D {
    aspect: number;
    constructor(fov?: number, aspect?: number, near?: number, far?: number);
    updateProjectionMatrix(): void;
  }

  export class PointLight extends Object3D {
    constructor(color?: Color, intensity?: number, distance?: number);
  }

  export class DirectionalLight extends Object3D {
    constructor(color?: Color, intensity?: number);
  }

  export class AmbientLight extends Object3D {
    constructor(color?: Color, intensity?: number);
  }

  export class WebGLRenderer {
    constructor(parameters?: Record<string, unknown>);
    setPixelRatio(value: number): void;
    setSize(width: number, height: number, updateStyle?: boolean): void;
    render(scene: Scene, camera: PerspectiveCamera): void;
    dispose(): void;
  }
}
