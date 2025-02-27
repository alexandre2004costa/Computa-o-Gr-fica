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
        scene.tanTriangle1 = new MyTriangleBig(scene);
        scene.tanTriangle2 = new MyTriangleBig(scene);
        scene.tanTriangle3 = new MyTriangleSmall(scene);
        scene.tanTriangle4 = new MyTriangleSmall(scene);
        scene.tanTriangle5 = new MyTriangleSmall(scene);
        scene.tanDiamond = new MyDiamond(scene);
        scene.tanParallelogram = new MyParallelogram(scene);
	}

    display(scene){
        // Triangle 2
        scene.pushMatrix();
        scene.translate(-1.4, - 1.4, 0);
        scene.rotate(scene.toRadians(-135), 0, 0, 1);
        scene.setDiffuse(0 / 255, 169 / 255, 255 / 255, 0);
        scene.tanTriangle2.display();
        scene.popMatrix();

        // Triangle1

        scene.pushMatrix();
        scene.translate(-2, 0, 0);
        scene.rotate(scene.toRadians(180), 0, 0, 1);
        scene.setDiffuse(255 / 255, 156 / 255, 0 / 255, 0);
        scene.tanTriangle1.display();
        scene.popMatrix();

        // Triangle 3

        scene.pushMatrix();
        scene.scale(1.4, 1.4, 1);
        scene.translate(0, -1., 0);
        scene.rotate(scene.toRadians(-90), 0, 0, 1);
        scene.setDiffuse(255 / 255, 169 / 255, 210 / 255, 0);
        scene.tanTriangle3.display();
        scene.popMatrix();

        // Triangle 4

        scene.pushMatrix();
        scene.translate(1.4, -0.4, 0);
        scene.rotate(scene.toRadians(90), 0, 0, 1);
        scene.setDiffuse(255 / 255, 20 / 255, 20 / 255, 0);
        scene.tanTriangle4.display();
        scene.popMatrix();

        // Diamond

        scene.pushMatrix();
        scene.translate(0.4, 0.6, 0);
        scene.setDiffuse(0 / 255, 255 / 255, 0 / 255, 0);
        scene.tanDiamond.display();
        scene.popMatrix();

        // Parallelogram

        scene.pushMatrix();
        scene.translate(-0.6, 0.6, 0);
        scene.scale(-1, 1, 0);
        scene.rotate(scene.toRadians(90), 0, 0, 1);
        scene.setDiffuse(255 / 255, 255 / 255, 0 / 255, 0);
        scene.tanParallelogram.display();
        scene.popMatrix();

        // Triangle 5

        scene.pushMatrix();
        
        scene.translate(1.1, 2.9, 0);
        scene.rotate(scene.toRadians(135), 0, 0, 1);
        scene.setDiffuse(170 / 255, 79 / 255, 194 / 255, 0);
        scene.tanTriangle5.display();
        scene.popMatrix();
        
    }
}

