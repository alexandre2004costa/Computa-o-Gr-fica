import { CGFobject, CGFshader } from '../../lib/CGF.js';
import { MyPlane } from '../figures/MyPlane.js';

export class MyFlame extends CGFobject {
    constructor(scene) {
        super(scene);

        this.plane = new MyPlane(scene, 10); // subdivisões suficientes para distorção

        this.shader = new CGFshader(scene.gl, "shaders/flame.vert", "shaders/flame.frag");
        this.shader.setUniformsValues({ timeFactor: 0.0 }); // Mudado de 'time' para 'timeFactor'
    }

    update(t) {
        this.shader.setUniformsValues({ timeFactor: t / 1000.0 }); // Mudado de 'time' para 'timeFactor'
    }

    display() {
        this.scene.setActiveShader(this.shader);
        
        this.scene.pushMatrix();
        this.scene.translate(0, 0.5, 0); // levantar a chama do chão
        this.scene.scale(1, 2, 1);       
        this.plane.display();
        this.scene.popMatrix();

        this.scene.setActiveShader(this.scene.defaultShader);
    }
}
