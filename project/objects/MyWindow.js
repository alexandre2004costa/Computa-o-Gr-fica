import { CGFobject } from '../../lib/CGF.js';
import { MyQuad } from '../figures/MyQuad.js';

export class MyWindow extends CGFobject {
    constructor(scene, texture) {
        super(scene);
        this.quad = new MyQuad(scene);
        this.texture = texture;
    }

    display() {
        this.texture.bind();
        this.quad.display();
    }
}
