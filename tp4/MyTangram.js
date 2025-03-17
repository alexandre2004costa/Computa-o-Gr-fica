import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyParallelogram} from './MyParallelogram.js';
import { MyDiamond } from "./MyDiamond.js";
import { MyTriangleSmall } from './MyTriangleSmall.js';
import { MyTriangleBig } from './MyTriangleBig.js';


/**
 * MyTangram
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTangram extends CGFobject {
	constructor(scene) {
		super(scene);
        this.tanTriangle1 = new MyTriangleBig(this.scene, [
            1, 0,
            1, 1, 
            0.5, 0.5,
        ]);

        this.tanTriangle2 = new MyTriangleBig(this.scene, [
            0, 0,
            1, 0,
            0.5, 0.5,
            
        ]);
        this.tanTriangle3 = new MyTriangleSmall(this.scene, [
            0, 0.5,
            0, 1,
            0.5, 1,
        ]);
        this.tanTriangle4 = new MyTriangleSmall(this.scene, [
            0.25, 0.75,
            0.75, 0.75,
            0.5, 0.5,
        ]);

        this.tanTriangle5 = new MyTriangleSmall(this.scene, [
            0, 0,
            0, 0.5,
            0.25, 0.25,
        ]);

        this.tanDiamond = new MyDiamond(this.scene);
        this.tanParallelogram = new MyParallelogram(this.scene);
        this.initMaterials();
	}

    initMaterials() {
        this.orangeMaterial = new CGFappearance(this.scene);
        this.orangeMaterial.setAmbient(0.3, 0.15, 0.05, 1.0);
        this.orangeMaterial.setDiffuse(1.0, 0.5, 0.1, 1.0);
        this.orangeMaterial.setSpecular(1.0, 0.8, 0.5, 1.0);
        this.orangeMaterial.setShininess(50.0);

        this.blueMaterial = new CGFappearance(this.scene);
        this.blueMaterial.setAmbient(0.1, 0.1, 0.3, 1.0);
        this.blueMaterial.setDiffuse(0.2, 0.2, 1.0, 1.0);
        this.blueMaterial.setSpecular(0.5, 0.5, 1.0, 1.0);
        this.blueMaterial.setShininess(50.0);

        this.pinkMaterial = new CGFappearance(this.scene);
        this.pinkMaterial.setAmbient(0.3, 0.1, 0.2, 1.0);
        this.pinkMaterial.setDiffuse(1.0, 0.4, 0.6, 1.0);
        this.pinkMaterial.setSpecular(1.0, 0.7, 0.8, 1.0);
        this.pinkMaterial.setShininess(50.0);

        this.redMaterial = new CGFappearance(this.scene);
        this.redMaterial.setAmbient(0.3, 0.1, 0.1, 1.0);
        this.redMaterial.setDiffuse(1.0, 0.2, 0.2, 1.0);
        this.redMaterial.setSpecular(1.0, 0.5, 0.5, 1.0);
        this.redMaterial.setShininess(50.0);

        this.greenMaterial = new CGFappearance(this.scene);
        this.greenMaterial.setAmbient(0.1, 0.3, 0.1, 1.0);
        this.greenMaterial.setDiffuse(0.2, 1.0, 0.2, 1.0);
        this.greenMaterial.setSpecular(0.5, 1.0, 0.5, 1.0);
        this.greenMaterial.setShininess(50.0);

        this.yellowMaterial = new CGFappearance(this.scene);
        this.yellowMaterial.setAmbient(0.3, 0.3, 0.1, 1.0);
        this.yellowMaterial.setDiffuse(1.0, 1.0, 0.2, 1.0);
        this.yellowMaterial.setSpecular(1.0, 1.0, 0.5, 1.0);
        this.yellowMaterial.setShininess(50.0);

        this.purpleMaterial = new CGFappearance(this.scene);
        this.purpleMaterial.setAmbient(0.2, 0.1, 0.3, 1.0);
        this.purpleMaterial.setDiffuse(0.7, 0.3, 1.0, 1.0);
        this.purpleMaterial.setSpecular(1.0, 0.6, 1.0, 1.0);
        this.purpleMaterial.setShininess(50.0);

        this.textMaterial = new CGFappearance(this.scene);
        this.textMaterial.setAmbient(0.1, 0.1, 0.1, 1);
        this.textMaterial.setDiffuse(0.9, 0.9, 0.9, 1);
        this.textMaterial.setSpecular(0.1, 0.1, 0.1, 1);
        this.textMaterial.setShininess(10.0);
        this.textMaterial.loadTexture('images/tangram.png');


    }

    display(){

        // Triangle 2
        this.scene.pushMatrix();
        this.scene.translate(-1.4, - 1.4, 0);
        this.scene.rotate(this.scene.toRadians(-135), 0, 0, 1);
        this.textMaterial.apply();
        this.tanTriangle2.display();
        this.scene.popMatrix();

        // Triangle1

        this.scene.pushMatrix();
        this.scene.translate(-2, 0, 0);
        this.scene.rotate(this.scene.toRadians(180), 0, 0, 1);
        this.textMaterial.apply();
        this.tanTriangle1.display();
        this.scene.popMatrix();

        // Triangle 3

        this.scene.pushMatrix();
        this.scene.scale(1.4, 1.4, 1);
        this.scene.translate(0, -1., 0);
        this.scene.rotate(this.scene.toRadians(-90), 0, 0, 1);
        this.texCoords = [
			// front face
			0, 0.5,
            0, 1,
            0.5, 1,
            // back face
            0, 0.5,
            0, 1,
            0.5, 1,
		]
        this.textMaterial.apply();
        this.tanTriangle3.display();
        this.scene.popMatrix();

        // Triangle 4

        this.scene.pushMatrix();
        this.scene.translate(1.4, -0.4, 0);
        this.scene.rotate(this.scene.toRadians(90), 0, 0, 1);
        this.textMaterial.apply();
        this.tanTriangle4.display();
        this.scene.popMatrix();

        // Diamond

        this.scene.pushMatrix();
        this.textMaterial.apply();
        this.scene.translate(0.4, 0.6, 0);
        this.tanDiamond.display();
        this.scene.popMatrix();

        // Triangle 5

        this.scene.pushMatrix();
        this.scene.translate(1.1, 2.9, 0);
        this.scene.rotate(this.scene.toRadians(135), 0, 0, 1);
        this.textMaterial.apply();
        this.tanTriangle5.display();
        this.scene.popMatrix();
        

        // Parallelogram

        this.scene.pushMatrix();
        this.scene.translate(-0.6, 0.6, 0);
        this.scene.scale(-1, 1, 1);
        //this.scene.rotate(Math.PI, 0, 1, 0);
        this.scene.rotate(this.scene.toRadians(90), 0, 0, 1);
        this.textMaterial.apply();
        this.tanParallelogram.display();
        this.scene.popMatrix();

    }

    enableNormalViz(){
        this.tanTriangle1.enableNormalViz();
        this.tanTriangle1.enableNormalViz();
        this.tanTriangle2.enableNormalViz();
        this.tanTriangle3.enableNormalViz();
        this.tanTriangle4.enableNormalViz();
        this.tanTriangle5.enableNormalViz();
        this.tanParallelogram.enableNormalViz();
        this.tanDiamond.enableNormalViz();
    };

    disableNormalViz(){
        this.tanTriangle1.disableNormalViz();
        this.tanTriangle1.disableNormalViz();
        this.tanTriangle2.disableNormalViz();
        this.tanTriangle3.disableNormalViz();
        this.tanTriangle4.disableNormalViz();
        this.tanTriangle5.disableNormalViz();
        this.tanDiamond.disableNormalViz();
        this.tanParallelogram.disableNormalViz();
    };


}

