import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyCircle } from '../figures/MyCircle.js';

export class MyLake extends CGFobject {
    constructor(scene, radius, xPos, yPos, zPos, texturePath) {
        super(scene);
        this.radius = radius;
        this.xPos = xPos;
        this.yPos = yPos;
        this.zPos = zPos;

        this.lakeSurface = new MyCircle(scene, 50);

        this.lakeMaterial = new CGFappearance(scene);
        this.lakeMaterial.setAmbient(0.3, 0.3, 0.3, 1);
        this.lakeMaterial.setDiffuse(0.6, 0.6, 0.6, 1);
        this.lakeMaterial.setSpecular(0.1, 0.1, 0.1, 1);
        this.lakeMaterial.setShininess(10);
        this.lakeMaterial.loadTexture(texturePath);
        this.lakeMaterial.setTextureWrap('REPEAT', 'REPEAT');
    }

    display() {
        this.scene.pushMatrix();

        this.scene.translate(this.xPos, this.yPos, this.zPos);

        this.scene.rotate(-Math.PI / 2, 1, 0, 0);

        this.scene.scale(this.radius, this.radius, 1);

        this.lakeMaterial.apply();
        this.lakeSurface.display();

        this.scene.popMatrix();
    }
}
