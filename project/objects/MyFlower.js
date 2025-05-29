import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyCylinder } from '../figures/MyCylinder.js';
import { MySphere } from '../figures/MySphere.js';

/**
 * MyFlower - Creates a simple flower with stem, center and petals
 * @constructor
 * @param {CGFscene} scene - Reference to the scene
 * @param {Number} stemHeight - Height of the flower stem
 * @param {Number} petalSize - Size of the flower petals
 */
export class MyFlower extends CGFobject {
    constructor(scene, stemHeight = 1.0, petalSize = 0.2) {
        super(scene);
        this.scene = scene;
        this.stemHeight = stemHeight;
        this.petalSize = petalSize;

        // Create geometry components
        this.stem = new MyCylinder(scene, 8, 0.02, 0.02, stemHeight, false);
        this.center = new MySphere(scene, { radius: petalSize*0.3, slices: 16, stacks: 16 });
        this.petal = new MySphere(scene, { radius: petalSize, slices: 16, stacks: 16 });

        this.initMaterials();
    }

    /**
     * Initializes materials for flower parts
     */
    initMaterials() {
        // Stem material (green)
        this.stemMaterial = new CGFappearance(this.scene);
        this.stemMaterial.setAmbient(0.1, 0.3, 0.1, 1);
        this.stemMaterial.setDiffuse(0.1, 0.7, 0.1, 1);
        this.stemMaterial.setSpecular(0.1, 0.2, 0.1, 1);
        this.stemMaterial.setShininess(10);

        // Center material (yellow)
        this.centerMaterial = new CGFappearance(this.scene);
        this.centerMaterial.setAmbient(0.8, 0.8, 0.1, 1);
        this.centerMaterial.setDiffuse(1, 1, 0.1, 1);
        this.centerMaterial.setSpecular(0.4, 0.4, 0.1, 1);
        this.centerMaterial.setShininess(10);

        // Petal material (default red, can be customized)
        this.petalMaterial = new CGFappearance(this.scene);
        this.petalMaterial.setAmbient(0.8, 0.2, 0.2, 1);
        this.petalMaterial.setDiffuse(1, 0.2, 0.2, 1);
        this.petalMaterial.setSpecular(0.4, 0.2, 0.2, 1);
        this.petalMaterial.setShininess(10);
    }

    /**
     * Updates flower properties
     * @param {Number} scale - Overall scale factor
     * @param {Number} stemRadius - Radius of the stem
     */
    updateProperties(scale, stemRadius) {
        this.scale = scale;
        this.stemRadius = stemRadius;
    }

    /**
     * Renders the flower
     */
    display() {
        // Draw stem
        this.scene.pushMatrix();
        this.stemMaterial.apply();
        this.stem.display();
        this.scene.popMatrix();

        // Move to top of stem
        this.scene.pushMatrix();
        this.scene.translate(0, this.stemHeight, 0);

        // Draw center
        this.centerMaterial.apply();
        this.center.display();

        // Draw petals in a circular arrangement
        this.petalMaterial.apply();
        for (let i = 0; i < 6; i++) {
            this.scene.pushMatrix();
            this.scene.rotate((i * Math.PI * 2) / 6, 0, 1, 0); // Rotate around center
            this.scene.translate(this.petalSize, 0, 0); 
            this.scene.scale(0.8, 0.8, 0.2);
            this.petal.display();
            this.scene.popMatrix();
        }

        this.scene.popMatrix();
    }

    /**
     * Sets the color of the flower petals
     * @param {Number} r - Red component 
     * @param {Number} g - Green component
     * @param {Number} b - Blue component 
     */
    setPetalColor(r, g, b) {
        this.petalMaterial.setAmbient(r*0.8, g*0.8, b*0.8, 1);
        this.petalMaterial.setDiffuse(r, g, b, 1);
        this.petalMaterial.setSpecular(r*0.4, g*0.4, b*0.4, 1);
    }
}