import { CGFobject, CGFshader, CGFappearance } from '../../lib/CGF.js';
import { MyFireStrip } from '../figures/MyFireStrip.js';

export class MyFlame extends CGFobject {
    constructor(scene, x = 0, y = 0, z = 0, intensity = 1.0) {
        super(scene);
        this.position = { x, y, z };
        this.intensity = intensity;

        this.strip = new MyFireStrip(this.scene, 1.0, 2.0, 30);

        this.initMaterials();
        this.initShaders();
    }

    initMaterials() {
        this.fireMaterial = new CGFappearance(this.scene);
        this.fireMaterial.setAmbient(1.0, 1.0, 1.0, 1.0);
        this.fireMaterial.setDiffuse(0.0, 0.0, 0.0, 1.0);
        this.fireMaterial.setSpecular(0.0, 0.0, 0.0, 1.0);
        this.fireMaterial.setEmission(1.0, 1.0, 1.0, 1.0);
    }

    initShaders() {
        this.shader = new CGFshader(this.scene.gl, "shaders/fire.vert", "shaders/fire.frag");
        this.shader.setUniformsValues({
            timeFactor: 0,
            intensity: this.intensity
        });
    }

    update(t) {
        this.shader.setUniformsValues({
            timeFactor: t ,
        });
    }

    display() {
        this.scene.pushMatrix();
        this.scene.translate(this.position.x, this.position.y, this.position.z);
        this.scene.setActiveShader(this.shader);
        this.fireMaterial.apply();
        this.strip.display();
        this.scene.setActiveShader(this.scene.defaultShader);
        this.scene.popMatrix();
    }
}
