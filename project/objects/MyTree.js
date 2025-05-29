import { CGFobject, CGFappearance, CGFtexture } from '../../lib/CGF.js';
import { MyPyramidWithBase } from '../figures/MyPyramidWithBase.js';
import { MyCone } from '../figures/MyCone.js';
import { MyFrustum } from '../figures/MyFrustum.js';

/**
 * MyTree - Creates a tree with trunk and foliage
 * @constructor
 * @param {CGFscene} scene - Reference to the scene
 * @param {Number} trunkRadius - Radius of the trunk
 * @param {Number} treeHeight - Total height of the tree
 * @param {Number} tiltAngle - Angle of tree tilt in degrees
 * @param {String} tiltAxis - Axis for tilting ('X' or 'Z')
 * @param {Object} foliageColor - Color of the foliage
 */
export class MyTree extends CGFobject {
    constructor(scene, trunkRadius, treeHeight, tiltAngle, tiltAxis, foliageColor) {
        super(scene);
        this.scene = scene;
        this.trunkRadius = trunkRadius;
        this.treeHeight = treeHeight;
        this.tiltAngle = tiltAngle * Math.PI / 180;  // Convert to radians
        this.tiltAxis = tiltAxis.toUpperCase();
        this.foliageColor = foliageColor;

        // Calculate tree proportions
        this.trunkHeight = treeHeight * 0.2;  // Trunk is 20% of total height
        this.foliageHeight = treeHeight * 0.8;  // Foliage is 80% of total height

        // Number of foliage levels depends on tree height
        this.numLevels = Math.max(4, Math.floor(this.treeHeight / 1.5));

        // Create geometric parts
        const topRadius = this.trunkRadius * 0.6;
        this.trunk = new MyCone(scene, 8, this.trunkRadius, topRadius, true, false);
        this.topPyramid = new MyPyramidWithBase(scene, 4, 1); 

        // Create frustums for foliage levels
        this.frustums = [];
        for (let i = 0; i < this.numLevels - 1; i++) {
            this.frustums.push(new MyFrustum(scene, 6, 1, 1, 0.6)); 
        }

        this.initTextures();
        this.initMaterials();
    }


    initTextures() {
        // Trunk texture
        this.trunkTexture = new CGFtexture(this.scene, "images/trunk1.jpg");

        // Randomly select a foliage texture
        const foliageTextures = [
            "images/foliage1.jpg",
            "images/foliage2.jpg",
            "images/foliage3.jpg"
        ];
        const textureIndex = Math.floor(Math.random() * foliageTextures.length);
        this.foliageTexture = new CGFtexture(this.scene, foliageTextures[textureIndex]);
    }

 
    initMaterials() {
        // Trunk appearance
        this.trunkAppearance = new CGFappearance(this.scene);
        this.trunkAppearance.setAmbient(0.3, 0.2, 0.1, 1);
        this.trunkAppearance.setDiffuse(0.6, 0.4, 0.2, 1);
        this.trunkAppearance.setSpecular(0.05, 0.05, 0.05, 1);
        this.trunkAppearance.setShininess(3);
        this.trunkAppearance.setTexture(this.trunkTexture);
        this.trunkAppearance.setTextureWrap('REPEAT', 'REPEAT');

        // Foliage appearance
        this.foliageAppearance = new CGFappearance(this.scene);
        this.foliageAppearance.setAmbient(0.1, 0.2, 0.1, 1);
        this.foliageAppearance.setDiffuse(0.8, 1, 0.8, 1);
        this.foliageAppearance.setSpecular(0.1, 0.1, 0.1, 1);
        this.foliageAppearance.setShininess(5);
        this.foliageAppearance.setTexture(this.foliageTexture);
        this.foliageAppearance.setTextureWrap('REPEAT', 'REPEAT');
    }

    /**
     * Initialize materials for burnt tree appearance
     */
    initBurntMaterials() {
        // Burnt trunk appearance
        this.trunkAppearance = new CGFappearance(this.scene);
        this.trunkAppearance.setAmbient(0.1, 0.05, 0.02, 1);
        this.trunkAppearance.setDiffuse(0.2, 0.1, 0.05, 1);
        this.trunkAppearance.setSpecular(0.1, 0.1, 0.1, 1);
        this.trunkAppearance.setShininess(2);
        this.trunkAppearance.setTexture(this.trunkTexture);
        this.trunkAppearance.setTextureWrap('REPEAT', 'REPEAT');

        // Burnt foliage appearance
        this.foliageAppearance = new CGFappearance(this.scene);
        this.foliageAppearance.setAmbient(0.05, 0.02, 0.01, 1);
        this.foliageAppearance.setDiffuse(0.15, 0.07, 0.03, 1);
        this.foliageAppearance.setSpecular(0.05, 0.05, 0.05, 1);
        this.foliageAppearance.setShininess(1);
        this.foliageAppearance.setTexture(this.foliageTexture);
        this.foliageAppearance.setTextureWrap('REPEAT', 'REPEAT');
    }

    /**
     * Updates tree properties
     */
    updateProperties(trunkRadius, height, tiltAngle, tiltAxis, foliageColor) {
        this.trunkRadius = trunkRadius;
        this.height = height;
        this.tiltAngle = tiltAngle;
        this.tiltAxis = tiltAxis;
        this.foliageColor = foliageColor;
    }

    /**
     * Renders the entire tree
     */
    display() {
        this.scene.pushMatrix();

        // Apply tilt if specified
        if (this.tiltAngle !== 0) {
            if (this.tiltAxis === 'X') {
                this.scene.rotate(this.tiltAngle, 1, 0, 0);
            } else if (this.tiltAxis === 'Z') {
                this.scene.rotate(this.tiltAngle, 0, 0, 1);
            }
        }

        // Render trunk
        this.trunkAppearance.apply();
        this.scene.pushMatrix();
        this.scene.translate(0, this.trunkHeight / 2, 0);
        this.scene.scale(1, this.trunkHeight, 1);
        this.trunk.display();
        this.scene.popMatrix();

        // Render foliage
        this.foliageAppearance.apply();

        // Calculate dimensions for foliage levels
        const levelSpacing = this.foliageHeight / this.numLevels;
        const trunkTopRadius = this.trunkRadius * 0.6;
        const baseRadius = Math.max(trunkTopRadius * 1.5, this.trunkRadius * 3);
        const radiusReduction = 0.15;

        let currentHeight = this.trunkHeight;

        // Render frustums for lower foliage levels
        for (let i = 0; i < this.numLevels - 1; i++) {
            const bottomRadius = baseRadius * (1 - i * radiusReduction);

            this.scene.pushMatrix();
            this.scene.translate(0, currentHeight + levelSpacing / 2, 0);
            this.scene.scale(bottomRadius, levelSpacing, bottomRadius);
            this.frustums[i].display();
            this.scene.popMatrix();

            currentHeight += levelSpacing;
        }

        // Render pyramidal top section
        const topPyramidRadius = baseRadius * (1 - (this.numLevels - 1) * radiusReduction);
        const topPyramidHeight = levelSpacing;

        this.scene.pushMatrix();
        this.scene.translate(0, currentHeight + topPyramidHeight / 2, 0);
        this.scene.scale(topPyramidRadius, topPyramidHeight, topPyramidRadius);
        this.topPyramid.display();
        this.scene.popMatrix();

        this.scene.popMatrix();
    }
}
