import { CGFscene, CGFcamera, CGFaxis } from "../lib/CGF.js";
import { MyDiamond } from "./MyDiamond.js";
import { MyTriangle } from './MyTriangle.js';
import { MyTriangleSmall } from './MyTriangleSmall.js';
import { MyTriangleBig } from './MyTriangleBig.js';
import { MyParallelogram} from './MyParallelogram.js';

/**
 * MyScene
 * @constructor
 */
export class MyScene extends CGFscene {
  constructor() {
    super();
  }
  init(application) {
    super.init(application);
    
    this.initCameras();
    this.initLights();

    //Background color
    this.gl.clearColor(0.0, 0.0, 0.0, 1.0);

    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.depthFunc(this.gl.LEQUAL);

    //Initialize scene objects
    this.axis = new CGFaxis(this);
    this.diamond = new MyDiamond(this);
    this.triangle = new MyTriangle(this);
    this.triangleSmall = new MyTriangleSmall(this);
    this.triangleBig = new MyTriangleBig(this);
    this.parallelogram = new MyParallelogram(this);

    // New Objects

    this.tanTriangle1 = new MyTriangleBig(this);
    this.tanTriangle2 = new MyTriangleBig(this);
    this.tanTriangle3 = new MyTriangleSmall(this);
    this.tanTriangle4 = new MyTriangleSmall(this);
    this.tanTriangle5 = new MyTriangleSmall(this);
    this.tanDiamond = new MyDiamond(this);
    this.tanParallelogram = new MyParallelogram(this);

    //Objects connected to MyInterface
    this.displayAxis = true;
    this.showTriangle = false;
    this.showTriangleSmall = false;
    this.showTriangleBig = false;
    this.showDiamond = false;
    this.showParallelogram = false;

    this.showTanTriangle1= true;
    this.showTanTriangle2= true;
    this.showTanTriangle3= true;
    this.showTanTriangle4= true;
    this.showTanTriangle5= true;
    this.showTanDiamond= true;
    this.showTanParallelogram= true;

    this.scaleFactor = 1;
  }
  initLights() {
    this.lights[0].setPosition(15, 2, 5, 1);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.lights[0].enable();
    this.lights[0].update();
  }
  initCameras() {
    this.camera = new CGFcamera(
      0.4,
      0.1,
      500,
      vec3.fromValues(15, 15, 15),
      vec3.fromValues(0, 0, 0)
    );
  }
  setDefaultAppearance() {
    this.setAmbient(0.2, 0.4, 0.8, 1.0);
    this.setDiffuse(0.2, 0.4, 0.8, 1.0);
    this.setSpecular(0.2, 0.4, 0.8, 1.0);
    this.setShininess(10.0);
  }

  toRadians(ang){
    return ang * Math.PI / 180;
  }

  display() {
    // ---- BEGIN Background, camera and axis setup
    // Clear image and depth buffer everytime we update the scene
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    // Initialize Model-View matrix as identity (no transformation
    this.updateProjectionMatrix();
    this.loadIdentity();
    // Apply transformations corresponding to the camera position relative to the origin
    this.applyViewMatrix();

    // Draw axis
    if (this.displayAxis) this.axis.display();

    this.setDefaultAppearance();

    var sca = [
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      1.0,
    ];

    this.multMatrix(sca);

    // Triangle 2
    this.pushMatrix();
    this.translate(-1.4, - 1.4, 0);
    this.rotate(this.toRadians(-135), 0, 0, 1);
    this.setDiffuse(0 / 255, 169 / 255, 255 / 255, 0);
    if (this.showTanTriangle2) this.tanTriangle2.display();
    this.popMatrix();

    // Triangle1

    this.pushMatrix();
    this.translate(-2, 0, 0);
    this.rotate(this.toRadians(180), 0, 0, 1);
    this.setDiffuse(255 / 255, 156 / 255, 0 / 255, 0);
    if (this.showTanTriangle1) this.tanTriangle1.display();
    this.popMatrix();

    // Triangle 3

    this.pushMatrix();
    this.scale(1.4, 1.4, 1);
    this.translate(0, -1., 0);
    this.rotate(this.toRadians(-90), 0, 0, 1);
    this.setDiffuse(255 / 255, 169 / 255, 210 / 255, 0);
    if (this.showTanTriangle3) this.tanTriangle3.display();
    this.popMatrix();

    // Triangle 4

    this.pushMatrix();
    this.translate(1.4, -0.4, 0);
    this.rotate(this.toRadians(90), 0, 0, 1);
    this.setDiffuse(255 / 255, 20 / 255, 20 / 255, 0);
    if (this.showTanTriangle4) this.tanTriangle4.display();
    this.popMatrix();

    // Diamond

    this.pushMatrix();
    this.translate(0.4, 0.6, 0);
    this.setDiffuse(0 / 255, 255 / 255, 0 / 255, 0);
    if (this.showTanDiamond) this.tanDiamond.display();
    this.popMatrix();

    // Parallelogram

    this.pushMatrix();
    this.translate(-0.6, 0.6, 0);
    this.scale(-1, 1, 0);
    this.rotate(this.toRadians(90), 0, 0, 1);
    this.setDiffuse(255 / 255, 255 / 255, 0 / 255, 0);
    if (this.showTanParallelogram) this.tanParallelogram.display();
    this.popMatrix();

    // Triangle 5

    this.pushMatrix();
    
    this.translate(1.1, 2.9, 0);
    this.rotate(this.toRadians(135), 0, 0, 1);
    this.setDiffuse(170 / 255, 79 / 255, 194 / 255, 0);
    if (this.showTanTriangle5) this.tanTriangle5.display();
    this.popMatrix();


    // ---- BEGIN Primitive drawing section

    if (this.showTriangle) this.triangle.display();
    if (this.showDiamond) this.diamond.display();
    if (this.showParallelogram) this.parallelogram.display();
    if (this.showTriangleSmall) this.triangleSmall.display();
    if (this.showTriangleBig) this.triangleBig.display();

    // ---- END Primitive drawing section
  }
}
