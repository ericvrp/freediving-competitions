import { VisualEffect } from "./visual-effect";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader, GLTF } from "three/addons/loaders/GLTFLoader.js";

export class ThreeJSModelViewerEffect extends VisualEffect {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private model: THREE.Object3D | null = null;
  private animationFrameId: number | null = null;

  constructor(canvas: HTMLCanvasElement, options: any) {
    super(canvas, options);

    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000); // Black background

    // Camera setup
    this.camera = new THREE.PerspectiveCamera(
      75,
      canvas.width / canvas.height,
      0.1,
      1000
    );
    this.camera.position.z = 5;

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
    });
    this.renderer.setSize(canvas.width, canvas.height);
    this.renderer.setPixelRatio(window.devicePixelRatio);

    // Controls setup
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true; // an animation loop is required when damping is enabled
    this.controls.dampingFactor = 0.05;
    this.controls.screenSpacePanning = false;
    this.controls.minDistance = 1;
    this.controls.maxDistance = 10;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 1, 1).normalize();
    this.scene.add(directionalLight);

    // Handle window resize
    window.addEventListener("resize", this.onWindowResize.bind(this));
  }

  public start() {
    this.loadModel();
    this.animateLoop();
  }

  public animate(deltaTime: number): void {
    // The animation loop is handled by animateLoop()
  }

  private animateLoop = () => {
    this.animationFrameId = requestAnimationFrame(this.animateLoop);
    this.controls.update(); // only required if controls.enableDamping is set to true
    this.renderer.render(this.scene, this.camera);
  };

  private loadModel() {
    const loader = new GLTFLoader();
    loader.load(
      "/models/whale_in_3d_with_anatomy.glb",
      (gltf: GLTF) => {
        this.model = gltf.scene;
        this.scene.add(this.model);

        // Adjust camera to fit the model
        if (this.model) {
          // Ensure model is not null before using it
          const box = new THREE.Box3().setFromObject(this.model!); // Assert non-null
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z);
          const fov = this.camera.fov * (Math.PI / 180);
          let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
          cameraZ *= 1.5; // Add some padding
          this.camera.position.set(center.x, center.y, center.z + cameraZ);
          this.camera.lookAt(center);
          this.controls.target.copy(center);
          this.controls.update();
        }
      },
      undefined,
      (err: unknown) => {
        if (err instanceof Error) {
          console.error(
            "An error occurred while loading the model:",
            err.message
          );
        } else {
          console.error(
            "An unknown error occurred while loading the model:",
            err
          );
        }
      }
    );
  }

  private onWindowResize() {
    this.camera.aspect = this.canvas.width / this.canvas.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.canvas.width, this.canvas.height);
  }

  public stop() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener("resize", this.onWindowResize.bind(this));
    this.controls.dispose();
    this.renderer.dispose();
    // Dispose of scene objects if necessary
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        if (object.material instanceof THREE.Material) {
          object.material.dispose();
        } else if (Array.isArray(object.material)) {
          object.material.forEach((material) => material.dispose());
        }
      }
    });
  }
}
