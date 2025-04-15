import { CGFobject } from '../../lib/CGF.js';
import { MyPyramid } from './MyPyramid.js';
import { MyCircle } from './MyCircle.js';

export class MyPyramidWithBase extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;

        this.pyramid = new MyPyramid(scene, slices, stacks);
        this.base = new MyCircle(scene, slices);
    }

    display() {
        this.scene.pushMatrix();
        this.pyramid.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.scene.scale(2, 2, 1); 
        this.base.display();
        this.scene.popMatrix();
    }
}
