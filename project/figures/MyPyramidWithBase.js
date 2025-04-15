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
        // Desenha a pirâmide
        this.scene.pushMatrix();
        this.pyramid.display();
        this.scene.popMatrix();

        // Desenha a base (círculo) no plano XZ
        this.scene.pushMatrix();
        this.scene.rotate(-Math.PI / 2, 1, 0, 0); // Rodar o círculo para ficar deitado no chão
        this.scene.scale(2, 2, 1); // Se o círculo tiver raio 0.5 e a pirâmide raio 1
        this.base.display();
        this.scene.popMatrix();
    }
}
