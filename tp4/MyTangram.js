import {CGFobject} from '../lib/CGF.js';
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
        this.tanTriangle1 = new MyTriangleBig(this.scene);
        this.tanTriangle2 = new MyTriangleBig(this.scene);
        this.tanTriangle3 = new MyTriangleSmall(this.scene);
        this.tanTriangle4 = new MyTriangleSmall(this.scene);
        this.tanTriangle5 = new MyTriangleSmall(this.scene);
        this.tanDiamond = new MyDiamond(this.scene);
        this.tanParallelogram = new MyParallelogram(this.scene);
	}

    display(){
        // Triangle 2
        this.scene.pushMatrix();
        this.scene.translate(-1.4, - 1.4, 0);
        this.scene.rotate(this.scene.toRadians(-135), 0, 0, 1);
        this.scene.setDiffuse(0 / 255, 169 / 255, 255 / 255, 0);
        this.tanTriangle2.display();
        this.scene.popMatrix();

        // Triangle1

        this.scene.pushMatrix();
        this.scene.translate(-2, 0, 0);
        this.scene.rotate(this.scene.toRadians(180), 0, 0, 1);
        this.scene.setDiffuse(255 / 255, 156 / 255, 0 / 255, 0);
        this.tanTriangle1.display();
        this.scene.popMatrix();

        // Triangle 3

        this.scene.pushMatrix();
        this.scene.scale(1.4, 1.4, 1);
        this.scene.translate(0, -1., 0);
        this.scene.rotate(this.scene.toRadians(-90), 0, 0, 1);
        this.scene.setDiffuse(255 / 255, 169 / 255, 210 / 255, 0);
        this.tanTriangle3.display();
        this.scene.popMatrix();

        // Triangle 4

        this.scene.pushMatrix();
        this.scene.translate(1.4, -0.4, 0);
        this.scene.rotate(this.scene.toRadians(90), 0, 0, 1);
        this.scene.setDiffuse(255 / 255, 20 / 255, 20 / 255, 0);
        this.tanTriangle4.display();
        this.scene.popMatrix();

        // Diamond

        this.scene.pushMatrix();
        this.scene.translate(0.4, 0.6, 0);
        this.scene.setDiffuse(0 / 255, 255 / 255, 0 / 255, 0);
        this.tanDiamond.display();
        this.scene.popMatrix();

        // Parallelogram

        this.scene.pushMatrix();
        this.scene.translate(-0.6, 0.6, 0);
        this.scene.scale(-1, 1, 0);
        this.scene.rotate(this.scene.toRadians(90), 0, 0, 1);
        this.scene.setDiffuse(255 / 255, 255 / 255, 0 / 255, 0);
        this.tanParallelogram.display();
        this.scene.popMatrix();

        // Triangle 5

        this.scene.pushMatrix();
        
        this.scene.translate(1.1, 2.9, 0);
        this.scene.rotate(this.scene.toRadians(135), 0, 0, 1);
        this.scene.setDiffuse(170 / 255, 79 / 255, 194 / 255, 0);
        this.tanTriangle5.display();
        this.scene.popMatrix();
        
    }
}

