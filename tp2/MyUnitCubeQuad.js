import {CGFobject} from '../lib/CGF.js';
import {MyQuad} from './MyQuad.js';
/**
 * MyUnitCubeQuad
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyUnitCubeQuad extends CGFobject {
    constructor(scene) {
        super(scene);
        scene.quad1 = new MyQuad(scene);
        scene.quad2 = new MyQuad(scene);
        scene.quad3 = new MyQuad(scene);
        scene.quad4 = new MyQuad(scene);
        scene.quad5 = new MyQuad(scene);
        scene.quad6 = new MyQuad(scene);
    }

    display(scene){

        // Top/Down
        scene.pushMatrix();
        scene.translate(0, 0.5, 0);
        scene.quad1.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, -0.5, 0);
        scene.quad2.display();
        scene.popMatrix();

        // Sides
        scene.pushMatrix();
        scene.rotate(scene.toRadians(90), 0 ,0,1)
        scene.translate(0, 0.5, 0);
        scene.quad3.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.rotate(scene.toRadians(-90), 0 ,0,1)
        scene.translate(0, 0.5, 0);
        scene.quad3.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.rotate(scene.toRadians(-90), 0 ,0,1)
        scene.rotate(scene.toRadians(-90), 1 ,0,0)
        scene.translate(0, 0.5, 0);
        scene.quad4.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.rotate(scene.toRadians(-90), 0 ,0,1)
        scene.rotate(scene.toRadians(-90), 1 ,0,0)
        scene.translate(0, -0.5, 0);
        scene.quad4.display();
        scene.popMatrix();
    }
}

